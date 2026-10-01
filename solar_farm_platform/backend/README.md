# Local Solar Monitoring API

A development path for **edge client → HTTP ingestion → SQLite → web dashboard**. Python 3.11+; standard library only. The existing prototype remains a separate browser-local demo. This API does not implement production IAM, MQTT, automatic SunSpec discovery, PR ingestion, notifications or report workers.

Run from `solar_farm_platform/backend/` in separate terminals:

```bash
python3 init.py
python3 server.py
python3 gateway.py --mode simulated
```

Initialization refuses to overwrite a nonempty runtime directory. It creates a site, inverter, gateway, and separate scoped credentials for admin, installer, technician, owner and gateway. Private files live under ignored `runtime/`; tokens are never printed by these commands. The API binds to `127.0.0.1:8081`.

Run `npm run dev` from `../mockup/`. Login with a demo persona, open **Giám sát kết nối** (`/connected-monitoring`), and enter your operator token from `runtime/credentials.json` (for example the owner's token). The token stays in React memory, not localStorage. Vite proxies `/api` to the local API. The API's tenant/site permissions apply independently of the selected demo persona.

## Endpoints

All requests use `Authorization: Bearer <token>`; POST bodies use `application/json`.

| Method / path | Access / behavior |
|---|---|
| `GET /api/v1/sites` | Operator: list sites within tenant and scope |
| `POST /api/v1/sites` | Admin/installer: persist site, assets and gateway configurations |
| `GET /api/v1/sites/{id}/telemetry` | Operator: latest 120 measurements, timestamp/quality/source/stale |
| `GET /api/v1/gateways/{id}/config` | Scoped operator or that gateway: desired/applied version |
| `POST /api/v1/gateways/{id}/ack` | That gateway: acknowledge current config version |
| `POST /api/v1/telemetry` | That gateway: ingest bound asset's `ac_power` in `kW` |

Configuration must have `id`, `name`, `assets: [{id, type, name}]`, and `gateways: [{id, version, assetIds}]`. Changes to a gateway require an increased version and fresh ACK. Gateway removal requires a future decommission workflow. Site creation and token scope management are API/local setup operations; browser-local site creation is not sent to this API.

Ingestion validates timestamps, units, numeric values, source and bindings. Duplicate `(gatewayId, messageId)` messages with identical contents are accepted without another row; conflicting contents return 409. Failed delivery retains readings in `edge-buffer.sqlite` for replay. The buffer currently has no retention/size limit or dead-letter queue; monitor disk use in extended trials.

## Modbus TCP device trial

Obtain the vendor's AC power register address, unit ID, data representation and scale first. The reader supports function 03, zero-based register addresses, big-endian `float32`, `uint32`, `uint16`, and `int16`. It does not support swapped words, RTU, automatic SunSpec discovery, or gateway OTA.

Create a separate device runtime and run its API:

```bash
python3 init.py --runtime-dir runtime/device --source device
python3 server.py --runtime-dir runtime/device
```

Then, replacing the example mapping with the device's actual mapping:

```bash
python3 gateway.py --runtime-dir runtime/device --mode modbus-tcp \
  --host 192.168.1.50 --unit-id 1 --register 123 \
  --encoding float32 --scale 0.001
```

The example address/register is illustrative. A failed device read produces no substitute value. Device credentials cannot be used in simulator mode. This path has been checked against a local Modbus test server, not physical hardware.

## Tests

```bash
python3 -m unittest discover -s tests -v
```

Tests cover server-side scopes, gateway ownership, schema validation, ACK/versioning, restart persistence, replay deduplication, real HTTP ingestion and Modbus frame/number decoding. Integration tests require local sockets.
