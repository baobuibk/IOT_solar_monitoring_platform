import type { Asset, BudgetType, Site } from '../types'
import type { ChartColorKey } from './chartColors'

/**
 * Các hàm sinh dữ liệu "thực tế" (Actual) có seed cố định theo site/ngày/loại số liệu — dùng cho
 * mọi biểu đồ/bảng cần time-series mà mock data tĩnh (SITES/ASSETS) không có sẵn (Budget vs Actual,
 * General Report, Operation Report, Topology string diagnostics, Availability breakdown...).
 * Seed cố định (không dùng Math.random()) để số liệu ổn định giữa các lần re-render/điều hướng.
 */

export function seededUnit(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const x = Math.sin(h >>> 0) * 10000
  return x - Math.floor(x) // [0, 1)
}

/** Hệ số mùa vụ theo tháng (1-12) cho miền Nam/Nam Trung Bộ — mùa khô (Th2-Th7) bức xạ tốt hơn mùa mưa. */
function seasonFactor(month: number): number {
  return 0.82 + 0.28 * Math.sin(((month - 3) / 12) * Math.PI * 2 + Math.PI / 2) * -1 + 0.28
}

/** Hệ số hiệu suất theo trạng thái site — site đang có sự cố thì sản lượng thực tế thấp hơn thiết kế. */
function statusFactor(site: Site): number {
  switch (site.status) {
    case 'healthy':
      return 0.95 + seededUnit(`${site.id}-health`) * 0.08
    case 'warning':
      return 0.78 + seededUnit(`${site.id}-health`) * 0.08
    case 'critical':
      return 0.5 + seededUnit(`${site.id}-health`) * 0.1
    case 'commissioning':
      return 0
  }
}

/** Sản lượng thực tế ước tính 1 tháng (kWh) — dùng làm "Actual" đối chiếu Budget Production. */
export function monthlyActualKwh(site: Site, year: number, month: number, type: BudgetType): number {
  if (site.status === 'commissioning') return 0
  const specificYieldPerMonth = 130 // kWh/kWp/tháng, trung bình năm
  const base = site.capacityKwp * specificYieldPerMonth * seasonFactor(month) * statusFactor(site)
  const noise = 0.94 + seededUnit(`${site.id}-${year}-${month}-${type}`) * 0.12
  const value = base * noise

  if (type === 'production') return Math.round(value)
  if (type === 'grid_inject') return Math.round(value * 0.9) // phần còn lại coi như tự dùng (C&I self-consumption)
  // insolation: bức xạ lý thuyết (kWh/m²), không phụ thuộc công suất site — dùng hằng số theo mùa + nhiễu nhỏ theo site
  const theoreticalIrradiationPerMonth = 150
  return Math.round(theoreticalIrradiationPerMonth * seasonFactor(month) * (0.97 + seededUnit(`${site.id}-${year}-${month}-irr`) * 0.06) * 10) / 10
}

/** Danh sách ngày (ISO yyyy-mm-dd) từ `fromISO` đến `toISO`, tối đa 60 điểm để biểu đồ không quá dày. */
export function dateRange(fromISO: string, toISO: string, maxPoints = 60): string[] {
  const from = new Date(fromISO)
  const to = new Date(toISO)
  const days: string[] = []
  for (let d = new Date(from); d <= to && days.length < maxPoints; d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

export function monthlyActualSeries(site: Site, year: number, type: BudgetType): number[] {
  return Array.from({ length: 12 }, (_, i) => monthlyActualKwh(site, year, i + 1, type))
}

/** Sản lượng thực tế 1 ngày cụ thể (kWh) — dùng cho General Report (Production/Site Report) theo ngày. */
export function dailyProductionKwh(site: Site, dateISO: string): number {
  if (site.status === 'commissioning') return 0
  const d = new Date(dateISO)
  const month = d.getMonth() + 1
  const dailySpecificYield = 4.3 // kWh/kWp/ngày trung bình
  const base = site.capacityKwp * dailySpecificYield * seasonFactor(month) * statusFactor(site)
  const noise = 0.85 + seededUnit(`${site.id}-${dateISO}`) * 0.3
  return Math.round(base * noise)
}

/** Bức xạ tích luỹ trong ngày (Wh/m²) — cho cột "Irradiation Today" ở General Report. */
export function dailyIrradiationWhm2(site: Site, dateISO: string): number {
  const d = new Date(dateISO)
  const month = d.getMonth() + 1
  const base = 5200 * seasonFactor(month)
  const noise = 0.85 + seededUnit(`${site.id}-${dateISO}-irr`) * 0.3
  return Math.round(base * noise)
}

export interface HourlyPoint {
  hour: number
  productionKwh: number
  irradianceWm2: number
}

/** Đường cong công suất/bức xạ theo giờ trong 1 ngày — hình chuông 06h-18h, dùng cho Operation Report. */
export function hourlyPowerCurve(site: Site, dateISO: string): HourlyPoint[] {
  const dayQuality = 0.75 + seededUnit(`${site.id}-${dateISO}-quality`) * 0.3
  const points: HourlyPoint[] = []
  for (let hour = 0; hour < 24; hour++) {
    if (hour < 5 || hour > 18) {
      points.push({ hour, productionKwh: 0, irradianceWm2: 0 })
      continue
    }
    const angle = ((hour - 5) / 13) * Math.PI // 0..π across daylight hours
    const shape = Math.max(0, Math.sin(angle))
    const noise = 0.9 + seededUnit(`${site.id}-${dateISO}-${hour}`) * 0.2
    const irradianceWm2 = Math.round(1000 * shape * dayQuality * noise)
    const productionKwh = Math.round(site.capacityKwp * shape * dayQuality * noise * statusFactor(site) * 0.9)
    points.push({ hour, productionKwh, irradianceWm2 })
  }
  return points
}

/** Chia sản lượng tổng của site cho từng inverter theo tỉ trọng seed cố định — dùng cho Inverter Ranking / Device Report. */
export function inverterProductionShares(inverterIds: string[], totalKwh: number): number[] {
  const shares = inverterIds.map((id) => 0.7 + seededUnit(`${id}-share`) * 0.6)
  const sum = shares.reduce((a, b) => a + b, 0)
  return shares.map((s) => (sum > 0 ? Math.round((s / sum) * totalKwh) : 0))
}

export interface StringReading {
  label: string
  currentA: number
  isAnomaly: boolean
}

/**
 * Dòng điện từng string thuộc 1 Inverter — dùng cho tab "Chẩn đoán String" (Topology Analysis).
 * Sinh ra `count` string với dòng điện quanh 1 baseline chung; 1 string bị đánh dấu anomaly (bám
 * bụi/che bóng) để có gì đó đáng chú ý khi demo — vị trí anomaly cố định theo seed của asset.
 */
export function stringCurrents(asset: Asset, count = 12): StringReading[] {
  const baseline = 8 + seededUnit(`${asset.id}-baseline`) * 2
  const anomalyIndex = Math.floor(seededUnit(`${asset.id}-anomaly`) * count)
  return Array.from({ length: count }, (_, i) => {
    const noise = 0.95 + seededUnit(`${asset.id}-string-${i}`) * 0.1
    const isAnomaly = i === anomalyIndex && asset.status !== 'offline'
    const currentA = asset.status === 'offline' ? 0 : Math.round(baseline * (isAnomaly ? 0.55 : noise) * 10) / 10
    return { label: `String ${i + 1}`, currentA, isAnomaly: isAnomaly && asset.status !== 'offline' }
  })
}

export interface AvailabilityBreakdownItem {
  label: string
  percent: number
  colorKey: ChartColorKey
}

/** Phân rã lý do downtime cho donut chart Availability — tổng luôn = 100%. */
export function availabilityBreakdown(site: Site): AvailabilityBreakdownItem[] {
  if (site.status === 'commissioning') {
    return [{ label: 'Chưa vận hành', percent: 100, colorKey: 'gray' }]
  }
  const faultShare = site.status === 'critical' ? 6 : site.status === 'warning' ? 2.5 : 0.6
  const partialShare = 6 + seededUnit(`${site.id}-partial`) * 6
  const lowIrradianceShare = 3 + seededUnit(`${site.id}-lowirr`) * 3
  const requestedShutdownShare = 0.5 + seededUnit(`${site.id}-shutdown`) * 1
  const nightShare = 45 // Night State chiếm phần lớn thời gian trong ngày, cố định để tổng dễ kiểm soát
  const fullShare = Math.max(0, 100 - faultShare - partialShare - lowIrradianceShare - requestedShutdownShare - nightShare)
  return [
    { label: 'Full Capability', percent: Math.round(fullShare * 10) / 10, colorKey: 'blue' },
    { label: 'Night State', percent: nightShare, colorKey: 'slate' },
    { label: 'Partial Capability', percent: Math.round(partialShare * 10) / 10, colorKey: 'green' },
    { label: 'Low Irradiance', percent: Math.round(lowIrradianceShare * 10) / 10, colorKey: 'amber' },
    { label: 'Requested Shutdown', percent: Math.round(requestedShutdownShare * 10) / 10, colorKey: 'purple' },
    { label: 'Equipment/Power System Failure', percent: Math.round(faultShare * 10) / 10, colorKey: 'red' },
  ]
}

export interface AvailabilityRings {
  operational: number
  technical: number
  customized: number
}

export function availabilityRings(site: Site): AvailabilityRings {
  const base = site.kpis.availability || (site.status === 'commissioning' ? 0 : 90)
  return {
    operational: Math.round(base * 10) / 10,
    technical: Math.round(Math.min(100, base + 1.5 + seededUnit(`${site.id}-tech`) * 1) * 10) / 10,
    customized: Math.round(Math.min(100, base + 3 + seededUnit(`${site.id}-cust`) * 1.5) * 10) / 10,
  }
}

/** Chuỗi % availability 30 ngày gần nhất — cho line chart xu hướng, hầu hết ở gần 100% với vài điểm sụt seed cố định. */
export function availabilityTrend(site: Site, days = 30): number[] {
  return Array.from({ length: days }, (_, i) => {
    const dip = seededUnit(`${site.id}-dip-${i}`) > 0.88 ? seededUnit(`${site.id}-dipdepth-${i}`) * 60 : 0
    return Math.round(Math.max(20, 100 - dip) * 10) / 10
  })
}
