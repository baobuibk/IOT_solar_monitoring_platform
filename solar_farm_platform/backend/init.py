"""Create a local development site and private credentials; refuses overwrite."""
import argparse
import hashlib
import json
import os
import secrets
from pathlib import Path
from server import Platform


def initialize(runtime, source='simulated'):
    runtime = Path(runtime)
    runtime.mkdir(parents=True, exist_ok=True)
    if any(runtime.iterdir()):
        raise SystemExit('Runtime directory must be empty; existing data was not changed.')
    os.chmod(runtime, 0o700)
    accounts = []
    credentials = {}
    for name, role, scope in [('admin', 'admin', '*'), ('installer', 'installer', ['site-1']),
                              ('technician', 'site_technician', ['site-1']),
                              ('owner', 'site_owner', ['site-1']), ('gateway', 'gateway', ['site-1'])]:
        token = secrets.token_urlsafe(32)
        account = {'id': name, 'role': role, 'tenant': 'local-demo', 'sites': scope,
                   'tokenHash': hashlib.sha256(token.encode()).hexdigest()}
        if role == 'gateway':
            account.update(gatewayId='gateway-1', source=source)
        accounts.append(account)
        credentials[name] = {'token': token, 'source': source}
    for name, content in [('accounts.json', accounts), ('credentials.json', credentials)]:
        path = runtime / name
        with path.open('x') as output:
            os.chmod(path, 0o600)
            json.dump(content, output, indent=2)
    platform = Platform(runtime / 'platform.sqlite', accounts)
    platform.save_site(accounts[0], {
        'id': 'site-1', 'name': 'Local monitoring site', 'timezone': 'UTC',
        'assets': [{'id': 'inverter-1', 'name': 'Inverter 1', 'type': 'inverter'}],
        'gateways': [{'id': 'gateway-1', 'version': 1, 'assetIds': ['inverter-1']}],
    })
    os.chmod(runtime / 'platform.sqlite', 0o600)
    return runtime


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--runtime-dir', default='runtime')
    parser.add_argument('--source', choices=['simulated', 'device'], default='simulated')
    args = parser.parse_args()
    runtime = initialize(args.runtime_dir, args.source)
    print(f'Created local site and private credentials in {runtime}. No tokens were printed.')
