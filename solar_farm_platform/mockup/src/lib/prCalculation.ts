import type { Asset } from '../types'

/** Tìm giá trị 1 metric theo key trên 1 Asset cụ thể (vd. 'active_energy' trên 1 Meter). */
export function getMetricValue(asset: Asset | undefined, key: string): number | undefined {
  return asset?.metrics.find((m) => m.key === key)?.value
}

/** Tổng năng lượng hôm nay (kWh) cộng dồn từ TẤT CẢ Power Meter của site, bất kể đã gán Zone hay chưa. */
export function siteTotalEnergyKwh(assets: Asset[]): number {
  return assets.filter((a) => a.type === 'meter').reduce((sum, m) => sum + (getMetricValue(m, 'active_energy') ?? 0), 0)
}

export interface ZonePrResult {
  zone: Asset
  configured: boolean
  meterNames: string[]
  weatherStationName: string | null
  actualEnergyKwh: number
  referenceYieldHours: number
  theoreticalEnergyKwh: number
  prPercent: number | null
}

/**
 * Tính PR (Performance Ratio) cho 1 Zone (Asset type 'inverter_group') theo phương pháp
 * Reference Yield: PR = Năng lượng thực tế (kWh) / [Công suất lắp đặt (kWp) × Reference Yield (giờ)].
 * Reference Yield (giờ nắng quy đổi) = daily_irradiation (kWh/m²) của Weather Station được gán cho zone.
 */
export function computeZonePr(zone: Asset, allAssets: Asset[]): ZonePrResult {
  const cfg = zone.zoneConfig
  const meters = cfg?.meterIds.map((id) => allAssets.find((a) => a.id === id)).filter((a): a is Asset => !!a) ?? []
  const weatherStation = cfg?.weatherStationId ? allAssets.find((a) => a.id === cfg.weatherStationId) : undefined

  const actualEnergyKwh = meters.reduce((sum, m) => sum + (getMetricValue(m, 'active_energy') ?? 0), 0)
  const referenceYieldHours = getMetricValue(weatherStation, 'daily_irradiation') ?? 0
  const theoreticalEnergyKwh = (cfg?.ratedCapacityKw ?? 0) * referenceYieldHours

  const configured = !!cfg && cfg.meterIds.length > 0 && !!cfg.weatherStationId && cfg.ratedCapacityKw > 0
  const prPercent = configured && theoreticalEnergyKwh > 0 ? Math.round((actualEnergyKwh / theoreticalEnergyKwh) * 1000) / 10 : null

  return {
    zone,
    configured,
    meterNames: meters.map((m) => m.name),
    weatherStationName: weatherStation?.name ?? null,
    actualEnergyKwh,
    referenceYieldHours,
    theoreticalEnergyKwh,
    prPercent,
  }
}

/** PR toàn site: weighted theo năng lượng (SUM actual / SUM theoretical của các zone đã cấu hình) — không phải trung bình cộng PR từng zone. */
export function computeSitePr(zoneResults: ZonePrResult[]): number | null {
  const configured = zoneResults.filter((r) => r.configured && r.theoreticalEnergyKwh > 0)
  if (configured.length === 0) return null
  const actual = configured.reduce((sum, r) => sum + r.actualEnergyKwh, 0)
  const theoretical = configured.reduce((sum, r) => sum + r.theoreticalEnergyKwh, 0)
  return theoretical > 0 ? Math.round((actual / theoretical) * 1000) / 10 : null
}
