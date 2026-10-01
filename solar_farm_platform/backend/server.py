"""Local monitoring API: scoped tokens, persistent configuration and telemetry."""
import argparse
from contextlib import contextmanager
import hashlib
import hmac
import json
import math
import re
import sqlite3
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class ApiError(Exception):
    def __init__(self, status, code):
        self.status, self.code = status, code


def utc_now():
    return datetime.now(timezone.utc).isoformat()


class Platform:
    def __init__(self, database, accounts):
        self.database, self.accounts = str(database), accounts
        with self.connect() as db:
            db.executescript('''
                CREATE TABLE IF NOT EXISTS sites (
                    id TEXT PRIMARY KEY, tenant TEXT NOT NULL, config TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS gateways (
                    id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id),
                    config TEXT NOT NULL, applied_version INTEGER, last_ack TEXT);
                CREATE TABLE IF NOT EXISTS telemetry (
                    gateway_id TEXT NOT NULL, message_id TEXT NOT NULL,
                    asset_id TEXT NOT NULL, metric TEXT NOT NULL,
                    measured_at TEXT NOT NULL, received_at TEXT NOT NULL,
                    value REAL NOT NULL, unit TEXT NOT NULL, quality TEXT NOT NULL,
                    source TEXT NOT NULL,
                    PRIMARY KEY(gateway_id, message_id));
                CREATE INDEX IF NOT EXISTS telemetry_lookup
                    ON telemetry(gateway_id, asset_id, measured_at);
            ''')

    @contextmanager
    def connect(self):
        db = sqlite3.connect(self.database, timeout=10)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        try:
            with db:
                yield db
        finally:
            db.close()

    def authenticate(self, token):
        for account in self.accounts:
            if hmac.compare_digest(hashlib.sha256(token.encode()).hexdigest(), account['tokenHash']):
                return account
        raise ApiError(401, 'unauthorized')

    def site(self, account, site_id, write=False):
        with self.connect() as db:
            row = db.execute('SELECT * FROM sites WHERE id=?', (site_id,)).fetchone()
        if not row or row['tenant'] != account['tenant']:
            raise ApiError(404, 'site_not_found')
        if account['sites'] != '*' and site_id not in account['sites']:
            raise ApiError(403, 'site_forbidden')
        if write and account['role'] not in ('admin', 'installer'):
            raise ApiError(403, 'write_forbidden')
        return json.loads(row['config'])

    def gateway(self, account, gateway_id):
        with self.connect() as db:
            row = db.execute('SELECT * FROM gateways WHERE id=?', (gateway_id,)).fetchone()
        if not row:
            raise ApiError(404, 'gateway_not_found')
        self.site(account, row['site_id'])
        if account['role'] == 'gateway' and gateway_id != account.get('gatewayId'):
            raise ApiError(403, 'gateway_forbidden')
        return row

    def save_site(self, account, config):
        if account['role'] not in ('admin', 'installer'):
            raise ApiError(403, 'write_forbidden')
        site_id = identifier(config.get('id'))
        if account['sites'] != '*' and site_id not in account['sites']:
            raise ApiError(403, 'site_forbidden')
        name = config.get('name')
        assets, gateways = config.get('assets'), config.get('gateways')
        if not isinstance(name, str) or not name.strip() or not isinstance(assets, list) or not isinstance(gateways, list):
            raise ApiError(400, 'invalid_site')
        asset_ids = [identifier(asset.get('id')) for asset in assets if isinstance(asset, dict)]
        if len(asset_ids) != len(assets) or len(set(asset_ids)) != len(asset_ids):
            raise ApiError(400, 'invalid_assets')
        gateway_ids = [identifier(gateway.get('id')) for gateway in gateways if isinstance(gateway, dict)]
        if len(gateway_ids) != len(gateways) or len(set(gateway_ids)) != len(gateway_ids):
            raise ApiError(400, 'invalid_gateways')
        for gateway in gateways:
            version = gateway.get('version')
            bindings = gateway.get('assetIds')
            if type(version) is not int or version < 1 or not isinstance(bindings, list) or not bindings or any(a not in asset_ids for a in bindings):
                raise ApiError(400, 'invalid_gateway_config')
        with self.connect() as db:
            old = db.execute('SELECT tenant FROM sites WHERE id=?', (site_id,)).fetchone()
            if old and old['tenant'] != account['tenant']:
                raise ApiError(409, 'site_id_conflict')
            # MVP config is additive: removal/reassignment needs a lifecycle policy.
            prior = db.execute('SELECT * FROM gateways WHERE site_id=?', (site_id,)).fetchall()
            if any(row['id'] not in gateway_ids for row in prior):
                raise ApiError(409, 'gateway_removal_requires_decommission')
            for gateway in gateways:
                row = db.execute('SELECT * FROM gateways WHERE id=?', (gateway['id'],)).fetchone()
                if row:
                    previous = json.loads(row['config'])
                    if row['site_id'] != site_id:
                        raise ApiError(409, 'gateway_id_conflict')
                    if gateway != previous and gateway['version'] <= previous['version']:
                        raise ApiError(409, 'config_version_must_increase')
            db.execute('INSERT INTO sites VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET config=excluded.config',
                       (site_id, account['tenant'], json.dumps(config)))
            for gateway in gateways:
                db.execute('INSERT INTO gateways(id,site_id,config) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET config=excluded.config',
                           (gateway['id'], site_id, json.dumps(gateway)))
        return config

    def ingest(self, account, payload):
        if account['role'] != 'gateway':
            raise ApiError(403, 'gateway_credentials_required')
        gateway_id = identifier(payload.get('gatewayId'))
        gateway = self.gateway(account, gateway_id)
        config = json.loads(gateway['config'])
        if gateway['applied_version'] != config['version']:
            raise ApiError(409, 'configuration_not_acknowledged')
        asset_id = identifier(payload.get('assetId'))
        if asset_id not in config['assetIds']:
            raise ApiError(403, 'asset_not_bound')
        if payload.get('source') != account.get('source', 'device'):
            raise ApiError(400, 'source_mismatch')
        message_id = identifier(payload.get('messageId'))
        # The first path measures AC power only; new metrics need an explicit contract.
        if payload.get('metric') != 'ac_power' or payload.get('unit') != 'kW':
            raise ApiError(400, 'unsupported_metric_or_unit')
        value = payload.get('value')
        if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
            raise ApiError(400, 'invalid_value')
        quality = payload.get('quality')
        if quality not in ('good', 'invalid'):
            raise ApiError(400, 'invalid_quality')
        try:
            measured = datetime.fromisoformat(payload['measuredAt'].replace('Z', '+00:00'))
            if measured.tzinfo is None or (measured - datetime.now(timezone.utc)).total_seconds() > 60:
                raise ValueError()
            measured_at = measured.astimezone(timezone.utc).isoformat()
        except (KeyError, AttributeError, TypeError, ValueError):
            raise ApiError(400, 'invalid_timestamp') from None
        values = (gateway_id, message_id, asset_id, 'ac_power', measured_at, utc_now(), value,
                  'kW', quality, account.get('source', 'device'))
        with self.connect() as db:
            prior = db.execute('SELECT * FROM telemetry WHERE gateway_id=? AND message_id=?',
                               (gateway_id, message_id)).fetchone()
            if prior:
                if any(prior[key] != values[i] for i, key in enumerate(
                    ('gateway_id', 'message_id', 'asset_id', 'metric', 'measured_at', 'received_at', 'value', 'unit', 'quality', 'source')) if key != 'received_at'):
                    raise ApiError(409, 'message_id_conflict')
                return {'accepted': True, 'duplicate': True}
            db.execute('INSERT INTO telemetry VALUES(?,?,?,?,?,?,?,?,?,?)', values)
        return {'accepted': True, 'duplicate': False}

    def handle(self, method, path, token, payload):
        account = self.authenticate(token)
        if path == '/api/v1/sites':
            if account['role'] == 'gateway':
                raise ApiError(403, 'operator_credentials_required')
            if method == 'POST':
                return self.save_site(account, payload)
            if method == 'GET':
                with self.connect() as db:
                    rows = db.execute('SELECT * FROM sites WHERE tenant=?', (account['tenant'],)).fetchall()
                return [json.loads(row['config']) for row in rows if account['sites'] == '*' or row['id'] in account['sites']]
        match = re.fullmatch(r'/api/v1/sites/([^/]+)/telemetry', path)
        if match and method == 'GET':
            if account['role'] == 'gateway':
                raise ApiError(403, 'operator_credentials_required')
            self.site(account, match[1])
            with self.connect() as db:
                rows = db.execute('''SELECT t.* FROM telemetry t JOIN gateways g ON g.id=t.gateway_id
                    WHERE g.site_id=? ORDER BY t.measured_at DESC, t.received_at DESC LIMIT 120''', (match[1],)).fetchall()
            now = datetime.now(timezone.utc)
            return [dict(row, stale=(now-datetime.fromisoformat(row['measured_at'])).total_seconds() > 30) for row in rows]
        match = re.fullmatch(r'/api/v1/gateways/([^/]+)/(config|ack)', path)
        if match:
            gateway = self.gateway(account, match[1])
            config = json.loads(gateway['config'])
            if match[2] == 'config' and method == 'GET':
                return dict(config, appliedVersion=gateway['applied_version'], lastAck=gateway['last_ack'])
            if match[2] == 'ack' and method == 'POST':
                if account['role'] != 'gateway':
                    raise ApiError(403, 'gateway_credentials_required')
                if type(payload.get('version')) is not int or payload['version'] != config['version']:
                    raise ApiError(409, 'config_version_mismatch')
                with self.connect() as db:
                    db.execute('UPDATE gateways SET applied_version=?,last_ack=? WHERE id=?', (config['version'], utc_now(), match[1]))
                return {'acknowledged': True, 'version': config['version']}
        if path == '/api/v1/telemetry' and method == 'POST':
            return self.ingest(account, payload)
        raise ApiError(404, 'route_not_found')


def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9_.:-]{1,128}', value):
        raise ApiError(400, 'invalid_identifier')
    return value


def make_server(platform, host='127.0.0.1', port=8081):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass  # Avoid logging credentials or request content.

        def do_GET(self):
            self.dispatch('GET')

        def do_POST(self):
            self.dispatch('POST')

        def dispatch(self, method):
            status = 200
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if size < 0 or size > 65536:
                    raise ApiError(413, 'request_too_large')
                if self.headers.get('Transfer-Encoding'):
                    raise ApiError(400, 'unsupported_transfer_encoding')
                if method == 'POST' and self.headers.get_content_type() != 'application/json':
                    raise ApiError(415, 'json_required')
                payload = json.loads(self.rfile.read(size)) if size else {}
                if not isinstance(payload, dict):
                    raise ApiError(400, 'object_required')
                auth = self.headers.get('Authorization', '')
                token = auth[7:] if auth.startswith('Bearer ') else ''
                response = platform.handle(method, self.path, token, payload)
            except ApiError as error:
                status, response = error.status, {'error': error.code}
            except (ValueError, UnicodeDecodeError):
                status, response = 400, {'error': 'invalid_json_or_length'}
            except Exception:
                status, response = 500, {'error': 'internal_error'}
            body = json.dumps(response, allow_nan=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(body)
    server = ThreadingHTTPServer((host, port), Handler)
    server.timeout = 15
    return server


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--runtime-dir', default='runtime')
    parser.add_argument('--port', type=int, default=8081)
    args = parser.parse_args()
    runtime = Path(args.runtime_dir)
    accounts = json.loads((runtime / 'accounts.json').read_text())
    platform = Platform(runtime / 'platform.sqlite', accounts)
    print(f'Local monitoring API on http://127.0.0.1:{args.port}', flush=True)
    make_server(platform, port=args.port).serve_forever()


if __name__ == '__main__':
    main()
