export type Role = 'admin' | 'installer' | 'site_technician' | 'site_owner'

export interface Persona {
  id: string
  name: string
  role: Role
  title: string
  avatarInitials: string
}

export type SiteStatus = 'healthy' | 'warning' | 'critical' | 'commissioning'

export interface SiteKpis {
  prToday: number
  specificYield: number
  availability: number
  currentPowerKw: number
  todayEnergyKwh: number
}

export interface GeoCoordinates {
  lat: number
  lng: number
}

export interface Site {
  id: string
  name: string
  region: string
  address: string
  coordinates: GeoCoordinates
  capacityKwp: number
  status: SiteStatus
  installDate: string
  commissionedAt: string
  installerId: string | null
  technicianIds: string[]
  ownerIds: string[]
  kpis: SiteKpis
}

export type AssetType =
  | 'inverter_group'
  | 'inverter'
  | 'combiner_box'
  | 'string'
  | 'weather_station'
  | 'meter'
  | 'bess'

export interface AssetMetricValue {
  /** Khớp với AssetModelMetric.key — dùng để tra cứu metric theo tên khi tổng hợp/tính PR. */
  key: string
  label: string
  value: number
  unit: string
}

/**
 * Cấu hình tổng hợp năng lượng & tính PR cho 1 Zone (Asset type 'inverter_group').
 * Cho phép gán nhiều Power Meter (cộng dồn thành sản lượng thực tế của zone) và
 * 1 Weather Station làm nguồn bức xạ tham chiếu — cần thiết khi site có nhiều
 * phân khu, mỗi phân khu có power meter/weather station riêng.
 */
export interface ZoneConfig {
  meterIds: string[]
  weatherStationId: string | null
  ratedCapacityKw: number
}

/**
 * 1 khối trên sơ đồ đơn tuyến (single-line diagram) của 1 Site — thuần tuý trình bày trực quan,
 * KHÔNG phải nguồn dữ liệu cho topology Modbus hay cây phân cấp Asset (parentId). `assetId` liên
 * kết tới 1 Asset thật đã tồn tại ở site (để hiển thị tên/trạng thái sống); `assetId: null` là
 * ký hiệu tự do (thanh cái, điểm đấu nối lưới, ghi chú...) Installer thêm để sơ đồ khớp hiện trường.
 */
export interface DiagramNode {
  id: string
  assetId: string | null
  label: string
  /** Chỉ dùng khi assetId = null (ký hiệu tự do) — node liên kết Asset thật lấy icon theo AssetType. */
  icon?: string
  x: number
  y: number
}

/** 1 đường nối giữa 2 khối trên sơ đồ đơn tuyến — do Installer tự vẽ, không suy ra tự động từ dữ liệu khác. */
export interface DiagramEdge {
  id: string
  fromNodeId: string
  toNodeId: string
}

/** Sơ đồ đơn tuyến của 1 Site — mỗi site tự do tuỳ biến vì cách lắp đặt thực tế khác nhau. */
export interface SiteDiagram {
  siteId: string
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

export interface Asset {
  id: string
  siteId: string
  parentId: string | null
  assetModelId: string
  type: AssetType
  name: string
  status: 'online' | 'offline' | 'fault'
  metrics: AssetMetricValue[]
  /** Chỉ áp dụng cho type 'inverter_group' (Zone/Block) */
  zoneConfig?: ZoneConfig
}

export interface AssetModelMetric {
  key: string
  label: string
  unit: string
}

export type AssetModelStatus = 'draft' | 'published' | 'deprecated'

export interface AssetModelTestResult {
  metricKey: string
  status: 'pass' | 'fail'
  detail: string
}

export interface AssetModelTestReport {
  ranAt: string
  driverCompatible: boolean
  overallPass: boolean
  results: AssetModelTestResult[]
}

export interface AssetModel {
  id: string
  name: string
  type: AssetType
  vendor: string
  driverId: string
  metrics: AssetModelMetric[]
  defaultAlarmRules: string[]
  /** draft: chỉ tồn tại trong Model Registry, chưa dùng được cho Asset thật.
   *  published: đã qua Sandbox Test và được Admin publish, Core Platform mới thấy được.
   *  deprecated: publish trước đó nhưng đã ngừng dùng cho Asset mới (Asset cũ vẫn chạy bình thường). */
  status: AssetModelStatus
  testReport?: AssetModelTestReport
}

export interface Driver {
  id: string
  name: string
  protocol: string
  version: string
  scope: 'public' | 'private'
  status: 'published' | 'beta'
  supportedAssetTypes: AssetType[]
}

export type ModbusInterfaceType = 'modbus_rtu' | 'modbus_tcp'

export interface ModbusRtuSettings {
  port: string
  baudRate: number
  parity: 'N' | 'E' | 'O'
  dataBits: number
  stopBits: number
}

export interface ModbusTcpSettings {
  host: string
  port: number
}

export interface ModbusInterface {
  id: string
  name: string
  type: ModbusInterfaceType
  rtu?: ModbusRtuSettings
  tcp?: ModbusTcpSettings
}

export type GatewayStatus = 'online' | 'offline' | 'pending'
export type GatewayConfigStatus = 'in_sync' | 'pending_push' | 'applying' | 'failed'

export interface Gateway {
  id: string
  siteId: string
  name: string
  model: string
  serialNumber: string
  status: GatewayStatus
  configVersion: number
  configStatus: GatewayConfigStatus
  lastSeenAt: string
  interfaces: ModbusInterface[]
}

/** Ánh xạ 1 Asset (thiết bị vật lý) vào 1 Modbus interface của 1 Gateway cụ thể — đây chính là "topology". */
export interface ModbusBinding {
  id: string
  gatewayId: string
  interfaceId: string
  assetId: string
  unitId: number
  pollIntervalSec: number
}

export type AlarmSeverity = 'critical' | 'major' | 'minor' | 'warning'
export type AlarmStatus = 'active' | 'acknowledged' | 'resolved'

/** Trục phân loại thứ 2 cho Alarm Config (song song với AlarmSeverity) — theo nguồn phát sinh cảnh báo. */
export type AlarmCategory = 'device' | 'performance' | 'facility'

export interface Alarm {
  id: string
  siteId: string
  assetName: string
  title: string
  severity: AlarmSeverity
  status: AlarmStatus
  raisedAt: string
  ruleDescription: string
  workOrderId?: string
  category?: AlarmCategory
}

/** 1 rule tạm ẩn (snooze) alarm trong thời gian bảo trì đã biết trước — "valid/invalid" suy ra từ `to` so với hiện tại. */
export interface AlarmSnoozeRule {
  id: string
  siteId: string
  assetName?: string
  reason: string
  from: string
  to: string
  createdBy: string
}

export type NotifyChannel = 'sms' | 'email_summary' | 'email_detail'

/** Đăng ký nhận alarm riêng theo nhu cầu — khác cấu hình kênh mặc định toàn tenant, nhiều "hồ sơ nhận tin" có thể cùng tồn tại. */
export interface AlarmSubscription {
  id: string
  name: string
  siteIds: string[] | 'all'
  alarmCategories: AlarmCategory[]
  severities: AlarmSeverity[]
  channels: NotifyChannel[]
  recipients: string[]
  createdAt: string
}

/** 1 ô trong ma trận cấu hình Alarm Config = Severity × Category. */
export interface AlarmConfigCell {
  severity: AlarmSeverity
  category: AlarmCategory
  popup: boolean
  requireAck: boolean
  color: string
}

export interface WorkOrder {
  id: string
  alarmId?: string
  siteId: string
  title: string
  assignee: string
  status: 'open' | 'in_progress' | 'closed'
  createdAt: string
}

export interface AlarmRule {
  id: string
  name: string
  scope: 'tenant_default' | 'site_override'
  siteId?: string
  appliesTo: string
  condition: string
  severity: AlarmSeverity
  channels: string[]
}

export interface ReportItem {
  id: string
  siteId: string | 'all'
  name: string
  period: 'daily' | 'weekly' | 'monthly'
  lastRun: string
  scheduled: boolean
  recipients: string[]
}

export interface PlatformUser {
  id: string
  name: string
  email: string
  role: Role
  scopeSiteIds: string[] | 'all'
  status: 'active' | 'invited' | 'disabled'
  note?: string
}

/** 3 loại ngân sách độc lập theo dõi ở Site Management — nhập tay theo tháng/năm, so sánh với thực tế. */
export type BudgetType = 'production' | 'grid_inject' | 'insolation'

export interface BudgetEntry {
  id: string
  siteId: string
  type: BudgetType
  year: number
  /** 12 giá trị theo tháng, index 0 = Tháng 1 */
  monthlyValues: number[]
  updatedBy: string
  updatedAt: string
}

export type ExportScope = 'site' | 'inverter' | 'weather_station' | 'meter'

/** 1 tác vụ xuất dữ liệu thô — chạy "bất đồng bộ" trong sản phẩm thật; ở mockup này được tạo xong ngay (status luôn 'success'). */
export interface ExportTask {
  id: string
  siteId: string
  siteName: string
  scope: ExportScope
  deviceNames: string[]
  tags: string[]
  dateFrom: string
  dateTo: string
  createdAt: string
  mode: 'merged' | 'separate'
  status: 'success'
  downloadCount: number
  expired: boolean
}
