import type { Asset, AssetModel, Driver, Gateway, ModbusBinding, Site } from '../types'

const TENANT_SLUG = 'greenvolt'

/**
 * Sinh JSON cấu hình gửi xuống Gateway: mô tả từng Modbus interface, thiết bị nào
 * (unitId) gắn trên interface đó, và Asset Model/Driver tương ứng để Gateway biết
 * cách đọc thanh ghi (register map) và metric nào cần gửi lên cloud.
 *
 * Đây là "single source of truth" cho topology — được sinh lại mỗi khi Installer/Admin
 * thay đổi cấu hình gán thiết bị, rồi đẩy xuống Gateway qua kênh MQTT config topic.
 */
export function buildGatewayConfig(
  gateway: Gateway,
  bindings: ModbusBinding[],
  assets: Asset[],
  assetModels: AssetModel[],
  drivers: Driver[],
  site: Site,
) {
  const gatewayBindings = bindings.filter((b) => b.gatewayId === gateway.id)

  const modbusInterfaces = gateway.interfaces.map((iface) => {
    const devices = gatewayBindings
      .filter((b) => b.interfaceId === iface.id)
      .map((binding) => {
        const asset = assets.find((a) => a.id === binding.assetId)
        const model = asset ? assetModels.find((m) => m.id === asset.assetModelId) : undefined
        const driver = model ? drivers.find((d) => d.id === model.driverId) : undefined
        return {
          assetId: binding.assetId,
          name: asset?.name ?? binding.assetId,
          unitId: binding.unitId,
          pollIntervalSec: binding.pollIntervalSec,
          assetModelId: model?.id ?? null,
          driver: driver ? { id: driver.id, protocol: driver.protocol, version: driver.version } : null,
          metrics: model?.metrics.map((m) => m.key) ?? [],
        }
      })
      .sort((a, b) => a.unitId - b.unitId)

    return {
      id: iface.id,
      name: iface.name,
      type: iface.type,
      serial: iface.type === 'modbus_rtu' ? iface.rtu : undefined,
      tcp: iface.type === 'modbus_tcp' ? iface.tcp : undefined,
      devices,
    }
  })

  return {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    tenant: TENANT_SLUG,
    site: { id: site.id, name: site.name },
    gateway: { id: gateway.id, name: gateway.name, configVersion: gateway.configVersion + 1 },
    cloud: {
      mqttHost: 'mqtts://ingest.solarfarm.cloud:8883',
      topicPrefix: `tenants/${TENANT_SLUG}/sites/${site.id}/gateways/${gateway.id}`,
    },
    modbusInterfaces,
  }
}

/** Số thiết bị (Asset vật lý) của site chưa được gán vào bất kỳ Gateway/Interface nào. */
export function unboundAssetsForSite(assets: Asset[], bindings: ModbusBinding[], siteId: string): Asset[] {
  const boundAssetIds = new Set(bindings.map((b) => b.assetId))
  const bindableTypes = new Set(['inverter', 'weather_station', 'meter', 'bess'])
  return assets.filter((a) => a.siteId === siteId && bindableTypes.has(a.type) && !boundAssetIds.has(a.id))
}
