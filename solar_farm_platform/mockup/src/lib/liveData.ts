import type { Asset, AssetMetricValue, AssetType } from '../types'

/**
 * Metric mặc định dùng để mô phỏng khi 1 Asset vừa commissioning xong (vd. Bước 5 trong
 * luồng lắp đặt site) và chưa có metric nào trong mock data — cho phép panel "Dữ liệu trực
 * tiếp" hiển thị số liệu ngay sau khi Installer đẩy cấu hình xuống Gateway.
 */
const DEFAULT_METRICS_BY_TYPE: Partial<Record<AssetType, AssetMetricValue[]>> = {
  inverter: [
    { key: 'ac_power', label: 'AC Power', value: 42, unit: 'kW' },
    { key: 'temperature', label: 'Nhiệt độ', value: 41, unit: '°C' },
  ],
  weather_station: [
    { key: 'poa_irradiance', label: 'Bức xạ POA', value: 650, unit: 'W/m²' },
    { key: 'ambient_temp', label: 'Nhiệt độ môi trường', value: 32, unit: '°C' },
  ],
  meter: [{ key: 'total_energy', label: 'Sản lượng tích luỹ', value: 850, unit: 'kWh' }],
  bess: [{ key: 'soc', label: 'State of Charge', value: 58, unit: '%' }],
  string: [{ key: 'string_current', label: 'Dòng điện', value: 9.4, unit: 'A' }],
}

export function seedMetricsForAsset(asset: Asset): AssetMetricValue[] {
  if (asset.metrics.length > 0) return asset.metrics
  return (DEFAULT_METRICS_BY_TYPE[asset.type] ?? []).map((m) => ({ ...m }))
}

export type LiveConnectionState = 'live' | 'stale' | 'no_data'

/**
 * Mô phỏng chất lượng kết nối theo trạng thái Asset và số chu kỳ poll đã trôi qua kể từ khi
 * mở panel — giúp Installer thấy rõ sự khác biệt giữa "đang nhận dữ liệu tốt", "thỉnh thoảng
 * rớt gói tin" (asset ở trạng thái fault) và "không có dữ liệu" (asset offline/chưa đấu nối).
 */
export function connectionStateForPoll(assetStatus: Asset['status'], pollCount: number): LiveConnectionState {
  if (assetStatus === 'offline') return 'no_data'
  if (assetStatus === 'fault') return pollCount % 3 === 0 ? 'live' : 'stale'
  return 'live'
}

/** Chu kỳ poll gần nhất mà kết nối thực sự "live" — dùng để đóng băng giá trị hiển thị khi đang ở trạng thái stale. */
export function lastLivePollCount(pollCount: number, connection: LiveConnectionState): number {
  if (connection === 'live') return pollCount
  return pollCount - (pollCount % 3)
}

/**
 * Dao động nhẹ quanh giá trị gốc để số liệu trông "sống" qua mỗi chu kỳ đọc, dùng tổng 2 sóng
 * sin thay vì random thuần để giá trị biến thiên mượt thay vì nhảy giật cục giữa các lần tick.
 */
export function jitteredValue(baseValue: number, pollCount: number, seed: number): number {
  const wave = Math.sin(pollCount * 0.9 + seed) * 0.03 + Math.sin(pollCount * 0.33 + seed * 2.1) * 0.015
  return Math.round(baseValue * (1 + wave) * 100) / 100
}
