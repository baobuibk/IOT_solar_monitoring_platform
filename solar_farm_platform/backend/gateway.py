"""Read simulated or mapped Modbus TCP AC power and buffer until API accepts it."""
import argparse
import json
import math
import socket
import sqlite3
import struct
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen


def request(url, token, payload=None):
    body = json.dumps(payload).encode() if payload is not None else None
    req = Request(url, data=body, headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'})
    with urlopen(req, timeout=5) as response:
        return json.load(response)


def read_exact(connection, length):
    result = b''
    while len(result) < length:
        chunk = connection.recv(length - len(result))
        if not chunk:
            raise ValueError('Incomplete Modbus response')
        result += chunk
    return result


def read_modbus_power(host, port, unit, register, encoding, scale):
    count = 2 if encoding in ('float32', 'uint32') else 1
    transaction = uuid.uuid4().int & 0xffff
    frame = struct.pack('>HHHBBHH', transaction, 0, 6, unit, 3, register, count)
    with socket.create_connection((host, port), timeout=5) as connection:
        connection.sendall(frame)
        tid, protocol, length, response_unit = struct.unpack('>HHHB', read_exact(connection, 7))
        if tid != transaction or protocol != 0 or response_unit != unit or length != 3 + count * 2:
            raise ValueError('Invalid Modbus header or exception response')
        response = read_exact(connection, length - 1)
    if response[0] != 3 or response[1] != count * 2:
        raise ValueError('Invalid Modbus function or byte count')
    formats = {'float32': '>f', 'uint32': '>I', 'uint16': '>H', 'int16': '>h'}
    value = struct.unpack(formats[encoding], response[2:])[0] * scale
    if not math.isfinite(value) or value < 0:
        raise ValueError('Invalid AC power')
    return value


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--runtime-dir', default='runtime')
    parser.add_argument('--url', default='http://127.0.0.1:8081')
    parser.add_argument('--gateway-id', default='gateway-1')
    parser.add_argument('--asset-id', default='inverter-1')
    parser.add_argument('--mode', choices=['simulated', 'modbus-tcp'], default='simulated')
    parser.add_argument('--host')
    parser.add_argument('--port', type=int, default=502)
    parser.add_argument('--unit-id', type=int, default=1)
    parser.add_argument('--register', type=int)
    parser.add_argument('--encoding', choices=['float32', 'uint32', 'uint16', 'int16'], default='float32')
    parser.add_argument('--scale', type=float, default=1, help='Multiplier converting register value to kW')
    parser.add_argument('--interval', type=float, default=5)
    parser.add_argument('--samples', type=int, default=0, help='0 runs until interrupted')
    args = parser.parse_args()
    if args.interval <= 0 or args.samples < 0:
        parser.error('Interval must be positive; samples must be nonnegative')
    if not math.isfinite(args.scale) or args.scale <= 0 or not 0 <= args.unit_id <= 255:
        parser.error('Invalid scale or unit ID')
    if args.mode == 'modbus-tcp' and (not args.host or args.register is None or not 0 <= args.register <= 65534):
        parser.error('Modbus TCP requires host and zero-based AC power register address')
    runtime = Path(args.runtime_dir)
    credential = json.loads((runtime / 'credentials.json').read_text())['gateway']
    expected_source = 'simulated' if args.mode == 'simulated' else 'device'
    if credential['source'] != expected_source:
        parser.error('Credential source must match mode; initialize a separate runtime with --source device')
    token = credential['token']
    base = args.url.rstrip('/')
    with sqlite3.connect(runtime / 'edge-buffer.sqlite') as buffer:
        buffer.execute('CREATE TABLE IF NOT EXISTS pending (id TEXT PRIMARY KEY, payload TEXT NOT NULL)')
        tick = 0
        try:
            while args.samples == 0 or tick < args.samples:
                tick += 1
                try:
                    value = 42 + math.sin(tick / 3) * 2 if args.mode == 'simulated' else read_modbus_power(
                        args.host, args.port, args.unit_id, args.register, args.encoding, args.scale)
                    payload = {'gatewayId': args.gateway_id, 'assetId': args.asset_id,
                               'messageId': str(uuid.uuid4()), 'metric': 'ac_power', 'unit': 'kW',
                               'value': round(value, 4), 'quality': 'good', 'source': expected_source,
                               'measuredAt': datetime.now(timezone.utc).isoformat()}
                    buffer.execute('INSERT INTO pending VALUES(?,?)', (payload['messageId'], json.dumps(payload)))
                    buffer.commit()
                except (OSError, ValueError):
                    print('Device read failed; no substitute reading generated.', flush=True)
                try:
                    config = request(f'{base}/api/v1/gateways/{args.gateway_id}/config', token)
                    if args.asset_id not in config['assetIds']:
                        raise ValueError('Asset is not bound to gateway')
                    request(f'{base}/api/v1/gateways/{args.gateway_id}/ack', token, {'version': config['version']})
                    for message_id, encoded in buffer.execute('SELECT id,payload FROM pending ORDER BY rowid').fetchall():
                        request(f'{base}/api/v1/telemetry', token, json.loads(encoded))
                        buffer.execute('DELETE FROM pending WHERE id=?', (message_id,))
                        buffer.commit()
                    print(f'Gateway synchronized; source={expected_source}', flush=True)
                except (URLError, ValueError, KeyError):
                    print('Gateway sync failed; queued readings retained for retry.', flush=True)
                if args.samples == 0 or tick < args.samples:
                    time.sleep(args.interval)
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
