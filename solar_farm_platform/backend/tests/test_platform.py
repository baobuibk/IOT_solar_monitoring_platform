import copy
import hashlib
import json
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import ApiError, Platform, make_server
from gateway import read_modbus_power
from init import initialize


def account(name, role, tenant='tenant-a', sites='*', **extra):
    return dict(id=name, tokenHash=hashlib.sha256(name.encode()).hexdigest(),
                role=role, tenant=tenant, sites=sites, **extra)


class PlatformTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = Path(self.temp.name) / 'test.sqlite'
        self.accounts = [account('admin', 'admin'), account('owner', 'site_owner', sites=['site-1']),
                         account('outsider', 'admin', tenant='tenant-b'),
                         account('limited', 'site_owner', sites=[]),
                         account('edge', 'gateway', sites=['site-1'], gatewayId='gateway-1', source='simulated')]
        self.platform = Platform(self.path, self.accounts)
        self.config = {'id': 'site-1', 'name': 'Solar site',
                       'assets': [{'id': 'inverter-1', 'type': 'inverter'}],
                       'gateways': [{'id': 'gateway-1', 'version': 1, 'assetIds': ['inverter-1']}]}
        self.call('POST', '/api/v1/sites', 'admin', self.config)
        self.call('POST', '/api/v1/gateways/gateway-1/ack', 'edge', {'version': 1})
        self.message = {'gatewayId': 'gateway-1', 'assetId': 'inverter-1', 'messageId': 'm-1',
                        'metric': 'ac_power', 'value': 42.5, 'unit': 'kW', 'quality': 'good',
                        'source': 'simulated', 'measuredAt': datetime.now(timezone.utc).isoformat()}

    def tearDown(self):
        self.temp.cleanup()

    def call(self, method, path, token='admin', payload=None):
        return self.platform.handle(method, path, token, payload or {})

    def expect_error(self, status, method, path, token, payload=None):
        with self.assertRaises(ApiError) as caught:
            self.call(method, path, token, payload)
        self.assertEqual(caught.exception.status, status)

    def test_authentication_and_gateway_read_isolation(self):
        self.expect_error(401, 'GET', '/api/v1/sites', 'wrong')
        self.expect_error(403, 'GET', '/api/v1/sites', 'edge')
        self.expect_error(403, 'GET', '/api/v1/sites/site-1/telemetry', 'edge')

    def test_tenant_and_site_scope(self):
        self.assertEqual(self.call('GET', '/api/v1/sites', 'outsider'), [])
        self.expect_error(404, 'GET', '/api/v1/sites/site-1/telemetry', 'outsider')
        self.expect_error(403, 'GET', '/api/v1/sites/site-1/telemetry', 'limited')
        self.assertEqual(len(self.call('GET', '/api/v1/sites', 'owner')), 1)
        self.expect_error(403, 'POST', '/api/v1/sites', 'owner', self.config)
        self.expect_error(409, 'POST', '/api/v1/sites', 'outsider', self.config)

    def test_telemetry_replay_is_idempotent_and_conflicts_rejected(self):
        self.assertFalse(self.call('POST', '/api/v1/telemetry', 'edge', self.message)['duplicate'])
        self.assertTrue(self.call('POST', '/api/v1/telemetry', 'edge', self.message)['duplicate'])
        self.expect_error(409, 'POST', '/api/v1/telemetry', 'edge', dict(self.message, value=999))
        self.assertEqual(len(self.call('GET', '/api/v1/sites/site-1/telemetry', 'owner')), 1)

    def test_invalid_values_units_timestamps_sources_and_bindings(self):
        for patch in [{'value': float('nan')}, {'value': -1}, {'value': True}, {'unit': 'W'},
                      {'quality': 'unknown'}, {'measuredAt': '2026-01-01'}, {'source': 'device'},
                      {'measuredAt': (datetime.now(timezone.utc)+timedelta(hours=1)).isoformat()}]:
            self.expect_error(400, 'POST', '/api/v1/telemetry', 'edge', dict(self.message, **patch))
        self.expect_error(403, 'POST', '/api/v1/telemetry', 'edge', dict(self.message, assetId='other'))
        self.expect_error(403, 'POST', '/api/v1/telemetry', 'admin', self.message)

    def test_stale_and_invalid_quality_remain_visible(self):
        message = dict(self.message, measuredAt=(datetime.now(timezone.utc)-timedelta(minutes=2)).isoformat(), quality='invalid')
        self.call('POST', '/api/v1/telemetry', 'edge', message)
        rows = self.call('GET', '/api/v1/sites/site-1/telemetry', 'owner')
        self.assertTrue(rows[0]['stale'])
        self.assertEqual(rows[0]['quality'], 'invalid')

    def test_new_configuration_requires_ack(self):
        config = copy.deepcopy(self.config)
        config['gateways'][0]['version'] = 2
        self.call('POST', '/api/v1/sites', 'admin', config)
        self.expect_error(409, 'POST', '/api/v1/telemetry', 'edge', self.message)
        self.expect_error(409, 'POST', '/api/v1/gateways/gateway-1/ack', 'edge', {'version': 1})
        self.expect_error(403, 'POST', '/api/v1/gateways/gateway-1/ack', 'owner', {'version': 2})
        self.call('POST', '/api/v1/gateways/gateway-1/ack', 'edge', {'version': 2})
        self.call('POST', '/api/v1/telemetry', 'edge', self.message)
        self.expect_error(409, 'POST', '/api/v1/sites', 'admin', self.config)

    def test_configuration_and_readings_survive_restart(self):
        self.call('POST', '/api/v1/telemetry', 'edge', self.message)
        self.platform = Platform(self.path, self.accounts)
        self.assertEqual(self.call('GET', '/api/v1/sites', 'owner')[0]['name'], 'Solar site')
        self.assertEqual(self.call('GET', '/api/v1/sites/site-1/telemetry', 'owner')[0]['value'], 42.5)

    def test_gateway_credentials_cannot_ack_another_gateway(self):
        config = copy.deepcopy(self.config)
        config['gateways'].append({'id': 'gateway-2', 'version': 1, 'assetIds': ['inverter-1']})
        self.call('POST', '/api/v1/sites', 'admin', config)
        self.expect_error(403, 'POST', '/api/v1/gateways/gateway-2/ack', 'edge', {'version': 1})


class IntegrationTests(unittest.TestCase):
    def test_gateway_http_sqlite_and_buffer_replay(self):
        with tempfile.TemporaryDirectory() as directory:
            runtime = initialize(directory)
            accounts = json.loads((runtime/'accounts.json').read_text())
            platform = Platform(runtime/'platform.sqlite', accounts)
            server = make_server(platform, port=0)
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                url = f'http://127.0.0.1:{server.server_port}'
                script = Path(__file__).resolve().parents[1]/'gateway.py'
                with socket.socket() as reserved:
                    reserved.bind(('127.0.0.1', 0))
                    unavailable = f'http://127.0.0.1:{reserved.getsockname()[1]}'
                    subprocess.run([sys.executable, str(script), '--runtime-dir', directory, '--url', unavailable, '--samples', '1'], check=True, capture_output=True)
                subprocess.run([sys.executable, str(script), '--runtime-dir', directory, '--url', url, '--samples', '2', '--interval', '0.01'], check=True, capture_output=True)
                tokens = json.loads((runtime/'credentials.json').read_text())
                request = Request(url+'/api/v1/sites/site-1/telemetry', headers={'Authorization': 'Bearer '+tokens['owner']['token']})
                with urlopen(request) as response:
                    readings = json.load(response)
                self.assertEqual(len(readings), 3)
                self.assertTrue(all(row['source'] == 'simulated' for row in readings))
                with self.assertRaises(HTTPError) as caught:
                    urlopen(url+'/api/v1/sites')
                self.assertEqual(caught.exception.code, 401)
            finally:
                server.shutdown()
                server.server_close()
                thread.join()

    def test_modbus_tcp_frame_and_register_decode(self):
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            listener.listen()
            frames = []
            def reply():
                connection, _ = listener.accept()
                with connection:
                    frame = b''
                    while len(frame) < 12:
                        frame += connection.recv(12-len(frame))
                    frames.append(frame)
                    tid, _, _, unit, _, _, _ = struct.unpack('>HHHBBHH', frame)
                    connection.sendall(struct.pack('>HHHBB', tid, 0, 7, unit, 3)+bytes([4])+struct.pack('>f', 42500))
            thread = threading.Thread(target=reply)
            thread.start()
            value = read_modbus_power('127.0.0.1', listener.getsockname()[1], 1, 123, 'float32', .001)
            thread.join()
            self.assertAlmostEqual(value, 42.5)
            self.assertEqual(struct.unpack('>HHHBBHH', frames[0])[-2:], (123, 2))


if __name__ == '__main__':
    unittest.main()
