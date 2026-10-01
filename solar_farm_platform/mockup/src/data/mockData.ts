import type {
  Alarm,
  AlarmCategory,
  AlarmConfigCell,
  AlarmRule,
  AlarmSeverity,
  AlarmSnoozeRule,
  AlarmSubscription,
  Asset,
  AssetModel,
  BudgetEntry,
  BudgetType,
  Driver,
  ExportTask,
  Gateway,
  ModbusBinding,
  Persona,
  PlatformUser,
  ReportItem,
  Site,
  SiteDiagram,
  WorkOrder,
} from '../types'
import { runSandboxTest } from '../lib/modelRegistry.ts'
import { monthlyActualSeries, seededUnit } from '../lib/mockSeries.ts'

/**
 * Mốc thời gian "hiện tại" cố định của bộ dữ liệu mẫu — dùng thay cho `new Date()` ở bất kỳ đâu cần
 * so sánh quá khứ/tương lai (vd. Alarm Snooze valid/invalid), để demo luôn đúng bất kể chạy vào ngày
 * thực tế nào. Khớp với các mốc thời gian khác trong ALARMS/WORK_ORDERS bên dưới (đều quanh 2026-09-12..15).
 */
export const MOCK_NOW = '2026-09-15T12:00:00+07:00'

// ---------------------------------------------------------------------------
// Demo personas — dùng để "đăng nhập" mô phỏng 4 vai trò trong Role Switcher.
// ---------------------------------------------------------------------------
export const PERSONAS: Persona[] = [
  { id: 'u-admin-1', name: 'Đỗ Anh Khoa', role: 'admin', title: 'Tenant Admin', avatarInitials: 'AK' },
  { id: 'u-installer-1', name: 'Trần Văn Long', role: 'installer', title: 'Installer', avatarInitials: 'VL' },
  { id: 'u-tech-1', name: 'Nguyễn Thị Hoa', role: 'site_technician', title: 'Site Technician', avatarInitials: 'TH' },
  { id: 'u-owner-1', name: 'Phạm Minh Tuấn', role: 'site_owner', title: 'Site Owner', avatarInitials: 'MT' },
]

// ---------------------------------------------------------------------------
// Users (toàn bộ tài khoản trong tenant — chỉ 4 người ở trên có thể "đăng nhập")
// ---------------------------------------------------------------------------
export const USERS: PlatformUser[] = [
  { id: 'u-admin-1', name: 'Đỗ Anh Khoa', email: 'khoa.da@greenvolt.vn', role: 'admin', scopeSiteIds: 'all', status: 'active' },
  { id: 'u-installer-1', name: 'Trần Văn Long', email: 'long.tv@greenvolt.vn', role: 'installer', scopeSiteIds: ['s3', 's5'], status: 'active' },
  { id: 'u-installer-2', name: 'Lê Văn Bình', email: 'binh.lv@greenvolt.vn', role: 'installer', scopeSiteIds: ['s1', 's2', 's4'], status: 'active', note: 'Read-only sau bàn giao (đã hết bảo hành lắp đặt)' },
  { id: 'u-tech-1', name: 'Nguyễn Thị Hoa', email: 'hoa.nt@greenvolt.vn', role: 'site_technician', scopeSiteIds: ['s1', 's2', 's3'], status: 'active' },
  { id: 'u-tech-2', name: 'Hoàng Văn Đức', email: 'duc.hv@greenvolt.vn', role: 'site_technician', scopeSiteIds: ['s4', 's5'], status: 'active' },
  { id: 'u-owner-1', name: 'Phạm Minh Tuấn', email: 'tuan.pm@investco.vn', role: 'site_owner', scopeSiteIds: ['s1', 's4'], status: 'active' },
  { id: 'u-owner-2', name: 'Lê Thị Mai', email: 'mai.lt@investco.vn', role: 'site_owner', scopeSiteIds: ['s2'], status: 'invited', note: 'Đang chờ nhận lời mời qua email' },
  { id: 'u-owner-3', name: 'Trần Bảo Ngọc', email: 'ngoc.tb@investco.vn', role: 'site_owner', scopeSiteIds: ['s3'], status: 'active' },
]

// ---------------------------------------------------------------------------
// Sites
// ---------------------------------------------------------------------------
export const SITES: Site[] = [
  {
    id: 's1',
    name: 'Đông Nam 1 Solar Farm',
    region: 'Ninh Thuận',
    address: 'Xã Phước Hữu, huyện Ninh Phước, tỉnh Ninh Thuận',
    coordinates: { lat: 11.5675, lng: 108.9925 },
    capacityKwp: 50000,
    status: 'healthy',
    installDate: '2023-02-15',
    commissionedAt: '2023-04-12',
    installerId: 'u-installer-2',
    technicianIds: ['u-tech-1'],
    ownerIds: ['u-owner-1'],
    kpis: { prToday: 82.4, specificYield: 4.6, availability: 99.2, currentPowerKw: 31200, todayEnergyKwh: 182400 },
  },
  {
    id: 's2',
    name: 'Đông Nam 2 Solar Farm',
    region: 'Bình Thuận',
    address: 'Xã Hồng Phong, huyện Bắc Bình, tỉnh Bình Thuận',
    coordinates: { lat: 11.2725, lng: 108.3833 },
    capacityKwp: 35000,
    status: 'warning',
    installDate: '2023-07-10',
    commissionedAt: '2023-09-01',
    installerId: 'u-installer-2',
    technicianIds: ['u-tech-1'],
    ownerIds: ['u-owner-2'],
    kpis: { prToday: 71.8, specificYield: 3.9, availability: 96.5, currentPowerKw: 19800, todayEnergyKwh: 98700 },
  },
  {
    id: 's3',
    name: 'Tây Nguyên Solar Park',
    region: 'Đắk Lắk',
    address: 'Xã Ea Wer, huyện Buôn Đôn, tỉnh Đắk Lắk',
    coordinates: { lat: 12.9375, lng: 107.8756 },
    capacityKwp: 20000,
    status: 'critical',
    installDate: '2023-11-25',
    commissionedAt: '2024-01-20',
    installerId: 'u-installer-1',
    technicianIds: ['u-tech-1'],
    ownerIds: ['u-owner-3'],
    kpis: { prToday: 54.1, specificYield: 2.8, availability: 88.0, currentPowerKw: 8100, todayEnergyKwh: 41200 },
  },
  {
    id: 's4',
    name: 'Mekong Solar Site',
    region: 'An Giang',
    address: 'Xã Vĩnh Gia, huyện Tri Tôn, tỉnh An Giang',
    coordinates: { lat: 10.6725, lng: 104.9931 },
    capacityKwp: 15000,
    status: 'healthy',
    installDate: '2022-09-01',
    commissionedAt: '2022-11-08',
    installerId: 'u-installer-2',
    technicianIds: ['u-tech-2'],
    ownerIds: ['u-owner-1'],
    kpis: { prToday: 85.0, specificYield: 4.9, availability: 99.6, currentPowerKw: 10650, todayEnergyKwh: 61300 },
  },
  {
    id: 's5',
    name: 'Rooftop Long An C&I',
    region: 'Long An',
    address: 'Lô C12, KCN Đức Hoà 1, huyện Đức Hoà, tỉnh Long An',
    coordinates: { lat: 10.8506, lng: 106.4842 },
    capacityKwp: 2000,
    status: 'commissioning',
    installDate: '2026-09-08',
    commissionedAt: '—',
    installerId: 'u-installer-1',
    technicianIds: ['u-tech-2'],
    ownerIds: [],
    kpis: { prToday: 0, specificYield: 0, availability: 0, currentPowerKw: 0, todayEnergyKwh: 0 },
  },
]

// ---------------------------------------------------------------------------
// Asset Models — "bản thiết kế" cho từng loại thiết bị (config, không phải code)
// ---------------------------------------------------------------------------
export const ASSET_MODELS: AssetModel[] = [
  {
    id: 'am-inv-huawei',
    name: 'Inverter — Huawei SUN2000-100KTL',
    type: 'inverter',
    vendor: 'Huawei',
    driverId: 'dr-sunspec',
    status: 'published',
    metrics: [
      { key: 'ac_power', label: 'Công suất AC', unit: 'kW' },
      { key: 'dc_voltage', label: 'Điện áp DC', unit: 'V' },
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C' },
      { key: 'daily_energy', label: 'Sản lượng trong ngày', unit: 'kWh' },
    ],
    defaultAlarmRules: ['r1'],
  },
  {
    id: 'am-inv-sungrow',
    name: 'Inverter — Sungrow SG110CX',
    type: 'inverter',
    vendor: 'Sungrow',
    driverId: 'dr-sunspec',
    status: 'published',
    metrics: [
      { key: 'ac_power', label: 'Công suất AC', unit: 'kW' },
      { key: 'dc_voltage', label: 'Điện áp DC', unit: 'V' },
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C' },
      { key: 'daily_energy', label: 'Sản lượng trong ngày', unit: 'kWh' },
    ],
    defaultAlarmRules: ['r1'],
  },
  {
    id: 'am-ws-vaisala',
    name: 'Weather Station — Vaisala WXT536',
    type: 'weather_station',
    vendor: 'Vaisala',
    driverId: 'dr-vaisala-rest',
    status: 'published',
    metrics: [
      { key: 'poa_irradiance', label: 'Bức xạ mặt phẳng nghiêng', unit: 'W/m²' },
      { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', unit: 'kWh/m²' },
      { key: 'ambient_temp', label: 'Nhiệt độ môi trường', unit: '°C' },
      { key: 'wind_speed', label: 'Tốc độ gió', unit: 'm/s' },
    ],
    defaultAlarmRules: [],
  },
  {
    id: 'am-meter-schneider',
    name: 'Meter — Schneider iEM3350',
    type: 'meter',
    vendor: 'Schneider Electric',
    driverId: 'dr-opcua',
    status: 'published',
    metrics: [
      { key: 'active_energy', label: 'Điện năng tác dụng', unit: 'kWh' },
      { key: 'active_power', label: 'Công suất tác dụng', unit: 'kW' },
    ],
    defaultAlarmRules: [],
  },
  {
    id: 'am-bess-catl',
    name: 'BESS — CATL EnerC 3.44',
    type: 'bess',
    vendor: 'CATL',
    driverId: 'dr-opcua',
    status: 'draft',
    metrics: [
      { key: 'soc', label: 'Trạng thái sạc (SoC)', unit: '%' },
      { key: 'charge_power', label: 'Công suất sạc/xả', unit: 'kW' },
    ],
    defaultAlarmRules: [],
  },
  {
    id: 'am-inv-goodwe',
    name: 'Inverter — GoodWe GW100K-MT (đề xuất)',
    type: 'inverter',
    vendor: 'GoodWe',
    // Cố tình gán nhầm driver (Vaisala REST chỉ hỗ trợ weather_station) để minh hoạ
    // Sandbox Test bắt lỗi trước khi model này có thể publish sang production.
    driverId: 'dr-vaisala-rest',
    status: 'draft',
    metrics: [
      { key: 'ac_power', label: 'Công suất AC', unit: 'kW' },
      { key: 'dc_voltage', label: 'Điện áp DC', unit: 'V' },
    ],
    defaultAlarmRules: [],
  },
]

// ---------------------------------------------------------------------------
// Drivers — protocol adapter dạng plugin, đăng ký vào Driver Registry
// ---------------------------------------------------------------------------
export const DRIVERS: Driver[] = [
  { id: 'dr-sunspec', name: 'SunSpec Modbus', protocol: 'Modbus (RTU/TCP)', version: '1.3.0', scope: 'public', status: 'published', supportedAssetTypes: ['inverter'] },
  { id: 'dr-opcua', name: 'OPC UA Generic', protocol: 'OPC UA', version: '1.0.2', scope: 'public', status: 'published', supportedAssetTypes: ['meter', 'bess'] },
  { id: 'dr-vaisala-rest', name: 'Vaisala REST Adapter', protocol: 'REST/HTTPS', version: '1.0.0', scope: 'private', status: 'published', supportedAssetTypes: ['weather_station'] },
  { id: 'dr-dnp3', name: 'DNP3 Substation Adapter', protocol: 'DNP3', version: '0.9.0-beta', scope: 'public', status: 'beta', supportedAssetTypes: ['meter'] },
]

// Các Asset Model đã "published" trong seed data coi như đã qua Sandbox Test và được Admin
// publish từ trước — backfill testReport tương ứng để Model Registry hiển thị đúng lịch sử.
for (const model of ASSET_MODELS) {
  if (model.status === 'published') {
    model.testReport = runSandboxTest(model, DRIVERS)
  }
}

// ---------------------------------------------------------------------------
// Assets — cây phân cấp cho từng site (rút gọn, đủ minh hoạ)
// ---------------------------------------------------------------------------
export const ASSETS: Asset[] = [
  // Site 1 — Đông Nam 1 (2 zone: Block A có 2 power meter, Block A2 có weather station riêng)
  { id: 's1-ws', siteId: 's1', parentId: null, assetModelId: 'am-ws-vaisala', type: 'weather_station', name: 'Trạm khí tượng Khu A', status: 'online', metrics: [
    { key: 'poa_irradiance', label: 'Bức xạ', value: 812, unit: 'W/m²' },
    { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', value: 5.6, unit: 'kWh/m²' },
    { key: 'ambient_temp', label: 'Nhiệt độ', value: 33.4, unit: '°C' },
  ] },
  { id: 's1-ws2', siteId: 's1', parentId: null, assetModelId: 'am-ws-vaisala', type: 'weather_station', name: 'Trạm khí tượng Khu A2', status: 'online', metrics: [
    { key: 'poa_irradiance', label: 'Bức xạ', value: 790, unit: 'W/m²' },
    { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', value: 5.4, unit: 'kWh/m²' },
    { key: 'ambient_temp', label: 'Nhiệt độ', value: 33.0, unit: '°C' },
  ] },
  { id: 's1-meter', siteId: 's1', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ Block A - Feeder 1', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 9400, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 55000, unit: 'kWh' },
  ] },
  { id: 's1-meter-a2', siteId: 's1', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ Block A - Feeder 2', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 9300, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 54400, unit: 'kWh' },
  ] },
  { id: 's1-meter2', siteId: 's1', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ Block A2', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 12500, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 98000, unit: 'kWh' },
  ] },
  {
    id: 's1-ig1', siteId: 's1', parentId: null, assetModelId: 'am-inv-huawei', type: 'inverter_group', name: 'Block A', status: 'online', metrics: [],
    zoneConfig: { meterIds: ['s1-meter', 's1-meter-a2'], weatherStationId: 's1-ws', ratedCapacityKw: 25000 },
  },
  { id: 's1-inv1', siteId: 's1', parentId: 's1-ig1', assetModelId: 'am-inv-huawei', type: 'inverter', name: 'Inverter A-01', status: 'online', metrics: [{ key: 'ac_power', label: 'AC Power', value: 98.2, unit: 'kW' }, { key: 'temperature', label: 'Nhiệt độ', value: 46, unit: '°C' }] },
  { id: 's1-cb1', siteId: 's1', parentId: 's1-inv1', assetModelId: 'am-inv-huawei', type: 'combiner_box', name: 'Combiner Box A-01-1', status: 'online', metrics: [] },
  { id: 's1-str1', siteId: 's1', parentId: 's1-cb1', assetModelId: 'am-inv-huawei', type: 'string', name: 'String A-01-1-01', status: 'online', metrics: [{ key: 'string_current', label: 'Dòng điện', value: 9.8, unit: 'A' }] },
  { id: 's1-str2', siteId: 's1', parentId: 's1-cb1', assetModelId: 'am-inv-huawei', type: 'string', name: 'String A-01-1-02', status: 'online', metrics: [{ key: 'string_current', label: 'Dòng điện', value: 9.6, unit: 'A' }] },
  { id: 's1-inv2', siteId: 's1', parentId: 's1-ig1', assetModelId: 'am-inv-huawei', type: 'inverter', name: 'Inverter A-02', status: 'online', metrics: [{ key: 'ac_power', label: 'AC Power', value: 97.5, unit: 'kW' }, { key: 'temperature', label: 'Nhiệt độ', value: 47, unit: '°C' }] },
  {
    id: 's1-ig2', siteId: 's1', parentId: null, assetModelId: 'am-inv-huawei', type: 'inverter_group', name: 'Block A2', status: 'online', metrics: [],
    zoneConfig: { meterIds: ['s1-meter2'], weatherStationId: 's1-ws2', ratedCapacityKw: 25000 },
  },
  { id: 's1-inv3', siteId: 's1', parentId: 's1-ig2', assetModelId: 'am-inv-huawei', type: 'inverter', name: 'Inverter A2-01', status: 'online', metrics: [{ key: 'ac_power', label: 'AC Power', value: 99.1, unit: 'kW' }, { key: 'temperature', label: 'Nhiệt độ', value: 45, unit: '°C' }] },

  // Site 2 — Đông Nam 2 (đã có Meter + Weather Station nhưng CHƯA gán vào Zone — minh hoạ trạng thái cần cấu hình)
  { id: 's2-ws', siteId: 's2', parentId: null, assetModelId: 'am-ws-vaisala', type: 'weather_station', name: 'Trạm khí tượng', status: 'online', metrics: [
    { key: 'poa_irradiance', label: 'Bức xạ', value: 690, unit: 'W/m²' },
    { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', value: 4.8, unit: 'kWh/m²' },
  ] },
  { id: 's2-meter', siteId: 's2', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ đo đếm chính', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 19800, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 98700, unit: 'kWh' },
  ] },
  { id: 's2-ig1', siteId: 's2', parentId: null, assetModelId: 'am-inv-sungrow', type: 'inverter_group', name: 'Block B', status: 'online', metrics: [] },
  { id: 's2-inv1', siteId: 's2', parentId: 's2-ig1', assetModelId: 'am-inv-sungrow', type: 'inverter', name: 'Inverter B-01', status: 'online', metrics: [{ key: 'ac_power', label: 'AC Power', value: 62.1, unit: 'kW' }, { key: 'temperature', label: 'Nhiệt độ', value: 51, unit: '°C' }] },
  { id: 's2-cb1', siteId: 's2', parentId: 's2-inv1', assetModelId: 'am-inv-sungrow', type: 'combiner_box', name: 'Combiner Box B-01-1', status: 'fault', metrics: [] },
  { id: 's2-str1', siteId: 's2', parentId: 's2-cb1', assetModelId: 'am-inv-sungrow', type: 'string', name: 'String B-01-1-03', status: 'fault', metrics: [{ key: 'string_current', label: 'Dòng điện', value: 2.1, unit: 'A' }] },

  // Site 3 — Tây Nguyên (tương tự — có sẵn thiết bị, chưa cấu hình Zone)
  { id: 's3-ws', siteId: 's3', parentId: null, assetModelId: 'am-ws-vaisala', type: 'weather_station', name: 'Trạm khí tượng', status: 'online', metrics: [
    { key: 'poa_irradiance', label: 'Bức xạ', value: 745, unit: 'W/m²' },
    { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', value: 5.1, unit: 'kWh/m²' },
  ] },
  { id: 's3-meter', siteId: 's3', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ đo đếm chính', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 8100, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 41200, unit: 'kWh' },
  ] },
  { id: 's3-ig1', siteId: 's3', parentId: null, assetModelId: 'am-inv-huawei', type: 'inverter_group', name: 'Block C', status: 'fault', metrics: [] },
  { id: 's3-inv1', siteId: 's3', parentId: 's3-ig1', assetModelId: 'am-inv-huawei', type: 'inverter', name: 'Inverter C-01', status: 'fault', metrics: [{ key: 'ac_power', label: 'AC Power', value: 12.4, unit: 'kW' }, { key: 'temperature', label: 'Nhiệt độ', value: 68, unit: '°C' }] },

  // Site 4 — Mekong (1 zone, đã cấu hình đầy đủ — ví dụ đơn giản nhất: 1 meter + 1 weather station)
  { id: 's4-ws', siteId: 's4', parentId: null, assetModelId: 'am-ws-vaisala', type: 'weather_station', name: 'Trạm khí tượng', status: 'online', metrics: [
    { key: 'poa_irradiance', label: 'Bức xạ', value: 830, unit: 'W/m²' },
    { key: 'daily_irradiation', label: 'Bức xạ tích luỹ hôm nay', value: 5.8, unit: 'kWh/m²' },
  ] },
  { id: 's4-meter', siteId: 's4', parentId: null, assetModelId: 'am-meter-schneider', type: 'meter', name: 'Công tơ đo đếm chính', status: 'online', metrics: [
    { key: 'active_power', label: 'Công suất', value: 10600, unit: 'kW' },
    { key: 'active_energy', label: 'Sản lượng hôm nay', value: 61300, unit: 'kWh' },
  ] },
  {
    id: 's4-ig1', siteId: 's4', parentId: null, assetModelId: 'am-inv-huawei', type: 'inverter_group', name: 'Block D', status: 'online', metrics: [],
    zoneConfig: { meterIds: ['s4-meter'], weatherStationId: 's4-ws', ratedCapacityKw: 15000 },
  },
  { id: 's4-inv1', siteId: 's4', parentId: 's4-ig1', assetModelId: 'am-inv-huawei', type: 'inverter', name: 'Inverter D-01', status: 'online', metrics: [{ key: 'ac_power', label: 'AC Power', value: 88.0, unit: 'kW' }] },

  // Site 5 — Rooftop Long An (đang commissioning)
  { id: 's5-inv1', siteId: 's5', parentId: null, assetModelId: 'am-inv-sungrow', type: 'inverter', name: 'Inverter R-01', status: 'offline', metrics: [] },
]

// ---------------------------------------------------------------------------
// Gateways — mỗi site có thể có nhiều Gateway, mỗi Gateway có 1+ Modbus interface
// (RS485/RTU hoặc TCP) để kết nối tới các thiết bị vật lý (topology cấu hình trên cloud).
// ---------------------------------------------------------------------------
export const GATEWAYS: Gateway[] = [
  {
    id: 'gw-s1-1',
    siteId: 's1',
    name: 'Gateway Block A',
    model: 'Advantech ECU-1251',
    serialNumber: 'ECU-2023-00147',
    status: 'online',
    configVersion: 3,
    configStatus: 'in_sync',
    lastSeenAt: '2026-09-12T09:58:00+07:00',
    interfaces: [
      {
        id: 's1-gw1-rs485-1',
        name: 'RS485 Bus 1 (Inverter)',
        type: 'modbus_rtu',
        rtu: { port: '/dev/ttyUSB0', baudRate: 9600, parity: 'N', dataBits: 8, stopBits: 1 },
      },
    ],
  },
  {
    id: 'gw-s1-2',
    siteId: 's1',
    name: 'Gateway Trạm khí tượng & Đo đếm',
    model: 'Moxa NPort 5110A',
    serialNumber: 'NP5110-2023-00982',
    status: 'online',
    configVersion: 2,
    configStatus: 'in_sync',
    lastSeenAt: '2026-09-12T09:59:10+07:00',
    interfaces: [
      { id: 's1-gw2-tcp-1', name: 'Modbus TCP LAN', type: 'modbus_tcp', tcp: { host: '10.10.1.20', port: 502 } },
    ],
  },
  {
    id: 'gw-s2-1',
    siteId: 's2',
    name: 'Gateway Block B',
    model: 'Advantech ECU-1251',
    serialNumber: 'ECU-2023-00212',
    status: 'online',
    configVersion: 2,
    configStatus: 'in_sync',
    lastSeenAt: '2026-09-12T09:57:40+07:00',
    interfaces: [
      {
        id: 's2-gw1-rs485-1',
        name: 'RS485 Bus 1',
        type: 'modbus_rtu',
        rtu: { port: '/dev/ttyUSB0', baudRate: 9600, parity: 'N', dataBits: 8, stopBits: 1 },
      },
    ],
  },
  {
    id: 'gw-s3-1',
    siteId: 's3',
    name: 'Gateway Block C',
    model: 'Advantech ECU-1251',
    serialNumber: 'ECU-2024-00033',
    status: 'online',
    configVersion: 1,
    configStatus: 'in_sync',
    lastSeenAt: '2026-09-12T06:10:00+07:00',
    interfaces: [
      {
        id: 's3-gw1-rs485-1',
        name: 'RS485 Bus 1',
        type: 'modbus_rtu',
        rtu: { port: '/dev/ttyUSB0', baudRate: 9600, parity: 'N', dataBits: 8, stopBits: 1 },
      },
    ],
  },
  {
    id: 'gw-s4-1',
    siteId: 's4',
    name: 'Gateway Block D',
    model: 'Advantech ECU-1251',
    serialNumber: 'ECU-2022-00081',
    status: 'online',
    configVersion: 2,
    configStatus: 'in_sync',
    lastSeenAt: '2026-09-12T09:55:00+07:00',
    interfaces: [
      { id: 's4-gw1-rs485-1', name: 'RS485 Bus 1', type: 'modbus_rtu', rtu: { port: '/dev/ttyUSB0', baudRate: 9600, parity: 'N', dataBits: 8, stopBits: 1 } },
      { id: 's4-gw1-tcp-1', name: 'Modbus TCP LAN', type: 'modbus_tcp', tcp: { host: '10.10.4.20', port: 502 } },
    ],
  },
  {
    id: 'gw-s5-1',
    siteId: 's5',
    name: 'Gateway Mái nhà',
    model: 'Advantech ECU-1251',
    serialNumber: 'ECU-2026-00509',
    status: 'pending',
    configVersion: 0,
    configStatus: 'pending_push',
    lastSeenAt: '—',
    interfaces: [
      {
        id: 's5-gw1-rs485-1',
        name: 'RS485 Bus 1',
        type: 'modbus_rtu',
        rtu: { port: '/dev/ttyUSB0', baudRate: 9600, parity: 'N', dataBits: 8, stopBits: 1 },
      },
    ],
  },
]

// ---------------------------------------------------------------------------
// Modbus bindings — topology thực tế: Asset nào gắn vào Interface nào của Gateway nào,
// với unitId (Modbus slave address) nào. Đây là dữ liệu dùng để sinh JSON cấu hình gateway.
// ---------------------------------------------------------------------------
export const MODBUS_BINDINGS: ModbusBinding[] = [
  { id: 'mb-1', gatewayId: 'gw-s1-1', interfaceId: 's1-gw1-rs485-1', assetId: 's1-inv1', unitId: 1, pollIntervalSec: 10 },
  { id: 'mb-2', gatewayId: 'gw-s1-1', interfaceId: 's1-gw1-rs485-1', assetId: 's1-inv2', unitId: 2, pollIntervalSec: 10 },
  { id: 'mb-3', gatewayId: 'gw-s1-2', interfaceId: 's1-gw2-tcp-1', assetId: 's1-ws', unitId: 1, pollIntervalSec: 30 },
  { id: 'mb-4', gatewayId: 'gw-s1-2', interfaceId: 's1-gw2-tcp-1', assetId: 's1-meter', unitId: 2, pollIntervalSec: 15 },

  { id: 'mb-5', gatewayId: 'gw-s2-1', interfaceId: 's2-gw1-rs485-1', assetId: 's2-inv1', unitId: 1, pollIntervalSec: 10 },
  { id: 'mb-6', gatewayId: 'gw-s2-1', interfaceId: 's2-gw1-rs485-1', assetId: 's2-ws', unitId: 2, pollIntervalSec: 30 },

  { id: 'mb-7', gatewayId: 'gw-s3-1', interfaceId: 's3-gw1-rs485-1', assetId: 's3-inv1', unitId: 1, pollIntervalSec: 10 },
  { id: 'mb-8', gatewayId: 'gw-s3-1', interfaceId: 's3-gw1-rs485-1', assetId: 's3-ws', unitId: 2, pollIntervalSec: 30 },

  { id: 'mb-9', gatewayId: 'gw-s4-1', interfaceId: 's4-gw1-rs485-1', assetId: 's4-inv1', unitId: 1, pollIntervalSec: 10 },
  { id: 'mb-10', gatewayId: 'gw-s4-1', interfaceId: 's4-gw1-tcp-1', assetId: 's4-meter', unitId: 1, pollIntervalSec: 15 },

  // Site 5 (Rooftop Long An) đang commissioning — Inverter R-01 CHƯA được gán vào Gateway/Interface nào.
  // Đây chính là bước Installer cần thực hiện tiếp theo (xem user story chi tiết "Lắp đặt & commissioning site").
]

// ---------------------------------------------------------------------------
// Sơ đồ đơn tuyến (Single-line diagram) — thuần trình bày trực quan, Installer tự kéo-thả
// khối thiết bị + vẽ đường nối cho khớp cách lắp đặt thực tế của từng site (không suy ra tự
// động từ cây Asset hay topology Modbus). Site 1 có sẵn sơ đồ mẫu; các site khác để trống —
// Installer tự dựng từ đầu (xem `/sites/:id` → tab "Sơ đồ đơn tuyến").
// ---------------------------------------------------------------------------
export const SITE_DIAGRAMS: SiteDiagram[] = [
  {
    siteId: 's1',
    nodes: [
      { id: 'n-s1-str1', assetId: 's1-str1', label: 'String A-01-1-01', x: 20, y: 30 },
      { id: 'n-s1-str2', assetId: 's1-str2', label: 'String A-01-1-02', x: 20, y: 110 },
      { id: 'n-s1-cb1', assetId: 's1-cb1', label: 'Combiner Box A-01-1', x: 210, y: 70 },
      { id: 'n-s1-inv1', assetId: 's1-inv1', label: 'Inverter A-01', x: 400, y: 70 },
      { id: 'n-s1-inv2', assetId: 's1-inv2', label: 'Inverter A-02', x: 400, y: 195 },
      { id: 'n-s1-inv3', assetId: 's1-inv3', label: 'Inverter A2-01', x: 400, y: 320 },
      { id: 'n-s1-meter', assetId: 's1-meter', label: 'Công tơ Feeder 1', x: 590, y: 70 },
      { id: 'n-s1-meter-a2', assetId: 's1-meter-a2', label: 'Công tơ Feeder 2', x: 590, y: 195 },
      { id: 'n-s1-meter2', assetId: 's1-meter2', label: 'Công tơ Block A2', x: 590, y: 320 },
      { id: 'n-s1-grid', assetId: null, label: 'Điểm đấu nối lưới', icon: '🔗', x: 780, y: 195 },
      { id: 'n-s1-ws', assetId: 's1-ws', label: 'Trạm khí tượng Khu A', x: 210, y: 400 },
      { id: 'n-s1-ws2', assetId: 's1-ws2', label: 'Trạm khí tượng Khu A2', x: 400, y: 400 },
    ],
    edges: [
      { id: 'e-1', fromNodeId: 'n-s1-str1', toNodeId: 'n-s1-cb1' },
      { id: 'e-2', fromNodeId: 'n-s1-str2', toNodeId: 'n-s1-cb1' },
      { id: 'e-3', fromNodeId: 'n-s1-cb1', toNodeId: 'n-s1-inv1' },
      { id: 'e-4', fromNodeId: 'n-s1-inv1', toNodeId: 'n-s1-meter' },
      { id: 'e-5', fromNodeId: 'n-s1-inv2', toNodeId: 'n-s1-meter-a2' },
      { id: 'e-6', fromNodeId: 'n-s1-inv3', toNodeId: 'n-s1-meter2' },
      { id: 'e-7', fromNodeId: 'n-s1-meter', toNodeId: 'n-s1-grid' },
      { id: 'e-8', fromNodeId: 'n-s1-meter-a2', toNodeId: 'n-s1-grid' },
      { id: 'e-9', fromNodeId: 'n-s1-meter2', toNodeId: 'n-s1-grid' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Alarm rules
// ---------------------------------------------------------------------------
export const ALARM_RULES: AlarmRule[] = [
  {
    id: 'r1',
    name: 'Inverter underperformance vs irradiance',
    scope: 'tenant_default',
    appliesTo: 'Asset Model: Inverter (mọi hãng)',
    condition: 'ac_power < 0.3 × rated_power AND poa_irradiance > 400 W/m² trong 15 phút',
    severity: 'major',
    channels: ['email', 'push'],
  },
  {
    id: 'r2',
    name: 'String output below group average',
    scope: 'tenant_default',
    appliesTo: 'Asset Model: String',
    condition: 'string_current < 60% trung bình các string cùng combiner box trong 30 phút',
    severity: 'minor',
    channels: ['email'],
  },
  {
    id: 'r3',
    name: 'Ngưỡng nhiệt độ inverter nghiêm ngặt — Tây Nguyên',
    scope: 'site_override',
    siteId: 's3',
    appliesTo: 'Site: Tây Nguyên Solar Park',
    condition: 'temperature > 65°C trong 10 phút (site có lịch sử quá nhiệt)',
    severity: 'critical',
    channels: ['email', 'push', 'sms'],
  },
]

// ---------------------------------------------------------------------------
// Alarms
// ---------------------------------------------------------------------------
export const ALARMS: Alarm[] = [
  { id: 'al-1', siteId: 's3', assetName: 'Inverter C-01', title: 'Nhiệt độ inverter vượt ngưỡng nghiêm trọng', severity: 'critical', status: 'active', raisedAt: '2026-09-12T06:15:00+07:00', ruleDescription: 'r3 — Ngưỡng nhiệt độ inverter nghiêm ngặt', workOrderId: 'wo-1', category: 'device' },
  { id: 'al-2', siteId: 's3', assetName: 'Block C', title: 'Sản lượng Block C thấp bất thường so với bức xạ', severity: 'major', status: 'active', raisedAt: '2026-09-12T06:20:00+07:00', ruleDescription: 'r1 — Inverter underperformance vs irradiance', category: 'performance' },
  { id: 'al-3', siteId: 's2', assetName: 'String B-01-1-03', title: 'String thấp hơn nhóm trung bình', severity: 'minor', status: 'active', raisedAt: '2026-09-11T14:02:00+07:00', ruleDescription: 'r2 — String output below group average', workOrderId: 'wo-2', category: 'performance' },
  { id: 'al-4', siteId: 's2', assetName: 'Combiner Box B-01-1', status: 'acknowledged', title: 'Mất kết nối tạm thời', severity: 'warning', raisedAt: '2026-09-11T09:40:00+07:00', ruleDescription: 'Device heartbeat timeout > 5 phút', category: 'device' },
  { id: 'al-5', siteId: 's1', assetName: 'Inverter A-02', status: 'resolved', title: 'Cảnh báo nhiệt độ tạm thời (đã tự phục hồi)', severity: 'warning', raisedAt: '2026-09-10T13:12:00+07:00', ruleDescription: 'r1 — Inverter underperformance vs irradiance', category: 'device' },
  { id: 'al-6', siteId: 's4', assetName: 'Công tơ đo đếm chính', status: 'resolved', title: 'Sai lệch số liệu đo đếm đã hiệu chỉnh', severity: 'minor', raisedAt: '2026-09-09T08:00:00+07:00', ruleDescription: 'Data quality check', category: 'facility' },
  { id: 'al-7', siteId: 's5', assetName: 'Inverter R-01', status: 'active', title: 'Thiết bị chưa kết nối (đang commissioning)', severity: 'warning', raisedAt: '2026-09-12T07:00:00+07:00', ruleDescription: 'Device chưa hoàn tất commissioning', category: 'device' },
]

// ---------------------------------------------------------------------------
// Work orders
// ---------------------------------------------------------------------------
export const WORK_ORDERS: WorkOrder[] = [
  { id: 'wo-1', alarmId: 'al-1', siteId: 's3', title: 'Kiểm tra & làm mát Inverter C-01', assignee: 'Nguyễn Thị Hoa', status: 'in_progress', createdAt: '2026-09-12T06:25:00+07:00' },
  { id: 'wo-2', alarmId: 'al-3', siteId: 's2', title: 'Kiểm tra String B-01-1-03', assignee: 'Nguyễn Thị Hoa', status: 'open', createdAt: '2026-09-11T14:10:00+07:00' },
  { id: 'wo-3', siteId: 's1', title: 'Vệ sinh tấm pin định kỳ Quý 3', assignee: 'Nguyễn Thị Hoa', status: 'closed', createdAt: '2026-08-20T08:00:00+07:00' },
  { id: 'wo-4', siteId: 's5', title: 'Hoàn tất commissioning Inverter R-01', assignee: 'Hoàng Văn Đức', status: 'open', createdAt: '2026-09-12T07:05:00+07:00' },
]

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------
export const REPORTS: ReportItem[] = [
  { id: 'rp-1', siteId: 's1', name: 'Báo cáo hiệu suất hàng tháng — Đông Nam 1', period: 'monthly', lastRun: '2026-09-01', scheduled: true, recipients: ['tuan.pm@investco.vn'] },
  { id: 'rp-2', siteId: 's4', name: 'Báo cáo hiệu suất hàng tháng — Mekong', period: 'monthly', lastRun: '2026-09-01', scheduled: true, recipients: ['tuan.pm@investco.vn'] },
  { id: 'rp-3', siteId: 'all', name: 'Benchmark toàn danh mục — Quý 3/2026', period: 'monthly', lastRun: '2026-09-05', scheduled: false, recipients: ['khoa.da@greenvolt.vn'] },
  { id: 'rp-4', siteId: 's3', name: 'Báo cáo bảo trì — Tây Nguyên Solar Park', period: 'weekly', lastRun: '2026-09-08', scheduled: true, recipients: ['hoa.nt@greenvolt.vn'] },
]

// ---------------------------------------------------------------------------
// Budget (Sản lượng / Phát lên lưới / Bức xạ) — nhập tay theo tháng/năm, so sánh với "thực tế" sinh
// từ lib/mockSeries.ts. targetRatio lệch khỏi 1.0 để tỉ lệ hoàn thành đa dạng như bảng Leaderboard.
// ---------------------------------------------------------------------------
function makeBudgetEntries(): BudgetEntry[] {
  const types: BudgetType[] = ['production', 'grid_inject', 'insolation']
  const years = [2025, 2026]
  const entries: BudgetEntry[] = []
  for (const site of SITES) {
    for (const year of years) {
      for (const type of types) {
        const targetRatio = 0.85 + seededUnit(`${site.id}-${year}-${type}-target`) * 0.4
        const monthlyValues = monthlyActualSeries(site, year, type).map((v) => (targetRatio > 0 ? Math.round(v / targetRatio) : 0))
        entries.push({
          id: `budget-${site.id}-${type}-${year}`,
          siteId: site.id,
          type,
          year,
          monthlyValues,
          updatedBy: 'Đỗ Anh Khoa',
          updatedAt: `${year}-01-15`,
        })
      }
    }
  }
  return entries
}
export const BUDGET_ENTRIES: BudgetEntry[] = makeBudgetEntries()

// ---------------------------------------------------------------------------
// Alarm Snooze — tạm ẩn alarm có kiểm soát trong thời gian bảo trì (valid/invalid suy ra từ `to`).
// ---------------------------------------------------------------------------
export const ALARM_SNOOZE_RULES: AlarmSnoozeRule[] = [
  {
    id: 'snz-1',
    siteId: 's3',
    assetName: 'Inverter C-01',
    reason: 'Đang thay quạt tản nhiệt theo kế hoạch bảo trì',
    from: '2026-09-14T08:00:00+07:00',
    to: '2026-09-16T18:00:00+07:00',
    createdBy: 'Nguyễn Thị Hoa',
  },
  {
    id: 'snz-2',
    siteId: 's2',
    assetName: 'Combiner Box B-01-1',
    reason: 'Cắt điện tạm thời để đấu nối lại String B-01-1-03',
    from: '2026-09-01T07:00:00+07:00',
    to: '2026-09-02T17:00:00+07:00',
    createdBy: 'Nguyễn Thị Hoa',
  },
  {
    id: 'snz-3',
    siteId: 's5',
    reason: 'Site đang commissioning, tạm ẩn cảnh báo "thiết bị chưa kết nối" trong lúc thi công tiếp',
    from: '2026-09-08T00:00:00+07:00',
    to: '2026-09-20T23:59:59+07:00',
    createdBy: 'Trần Văn Long',
  },
]

// ---------------------------------------------------------------------------
// Alarm Subscription — đăng ký nhận tin riêng theo nhu cầu (khác cấu hình kênh mặc định toàn tenant).
// ---------------------------------------------------------------------------
export const ALARM_SUBSCRIPTIONS: AlarmSubscription[] = [
  {
    id: 'sub-1',
    name: 'Cảnh báo nghiêm trọng toàn danh mục',
    siteIds: 'all',
    alarmCategories: ['device', 'performance', 'facility'],
    severities: ['critical', 'major'],
    channels: ['sms', 'email_summary'],
    recipients: ['khoa.da@greenvolt.vn'],
    createdAt: '2026-01-10',
  },
  {
    id: 'sub-2',
    name: 'Cảnh báo site Tây Nguyên',
    siteIds: ['s3'],
    alarmCategories: ['device', 'performance'],
    severities: ['critical', 'major', 'minor'],
    channels: ['sms', 'email_detail'],
    recipients: ['hoa.nt@greenvolt.vn', 'ngoc.tb@investco.vn'],
    createdAt: '2026-02-01',
  },
  {
    id: 'sub-3',
    name: 'Báo cáo tóm tắt cho chủ đầu tư Đông Nam 1',
    siteIds: ['s1'],
    alarmCategories: ['performance'],
    severities: ['major', 'minor', 'warning'],
    channels: ['email_summary'],
    recipients: ['tuan.pm@investco.vn'],
    createdAt: '2026-03-05',
  },
  {
    id: 'sub-4',
    name: 'Cảnh báo thiết bị site Mekong',
    siteIds: ['s4'],
    alarmCategories: ['device', 'facility'],
    severities: ['critical', 'major', 'minor', 'warning'],
    channels: ['email_detail'],
    recipients: ['duc.hv@greenvolt.vn'],
    createdAt: '2026-04-20',
  },
]

// ---------------------------------------------------------------------------
// Alarm Config — ma trận Severity × Category (bật popup, bắt buộc acknowledgment, mã màu riêng).
// ---------------------------------------------------------------------------
const ALARM_CONFIG_SEVERITIES: AlarmSeverity[] = ['critical', 'major', 'minor', 'warning']
const ALARM_CONFIG_CATEGORIES: AlarmCategory[] = ['device', 'performance', 'facility']
const ALARM_CONFIG_COLOR: Record<AlarmSeverity, string> = {
  critical: '#dc2626',
  major: '#f59e0b',
  minor: '#3b82f6',
  warning: '#9ca3af',
}
export const ALARM_CONFIG_CELLS: AlarmConfigCell[] = ALARM_CONFIG_SEVERITIES.flatMap((severity) =>
  ALARM_CONFIG_CATEGORIES.map((category) => ({
    severity,
    category,
    popup: severity === 'critical' || severity === 'major',
    requireAck: severity !== 'warning',
    color: ALARM_CONFIG_COLOR[severity],
  })),
)

// ---------------------------------------------------------------------------
// Data Export — trung tâm tác vụ xuất dữ liệu (mockup: mỗi tác vụ mới tạo xong ngay, status luôn 'success').
// ---------------------------------------------------------------------------
export const EXPORT_TASKS: ExportTask[] = [
  {
    id: 'exp-1',
    siteId: 's1',
    siteName: 'Đông Nam 1 Solar Farm',
    scope: 'inverter',
    deviceNames: ['Inverter A-01'],
    tags: ['DC Input Power'],
    dateFrom: '2026-01-30',
    dateTo: '2026-08-01',
    createdAt: '2026-08-01T14:20:00+07:00',
    mode: 'merged',
    status: 'success',
    downloadCount: 8,
    expired: true,
  },
  {
    id: 'exp-2',
    siteId: 's1',
    siteName: 'Đông Nam 1 Solar Farm',
    scope: 'weather_station',
    deviceNames: ['Trạm khí tượng Khu A'],
    tags: ['Bức xạ', 'Nhiệt độ môi trường'],
    dateFrom: '2026-02-01',
    dateTo: '2026-03-22',
    createdAt: '2026-03-22T14:11:00+07:00',
    mode: 'separate',
    status: 'success',
    downloadCount: 1,
    expired: true,
  },
  {
    id: 'exp-3',
    siteId: 's4',
    siteName: 'Mekong Solar Site',
    scope: 'meter',
    deviceNames: ['Công tơ đo đếm chính'],
    tags: ['Sản lượng hôm nay', 'Công suất'],
    dateFrom: '2026-08-01',
    dateTo: '2026-09-01',
    createdAt: '2026-09-01T09:00:00+07:00',
    mode: 'merged',
    status: 'success',
    downloadCount: 3,
    expired: false,
  },
  {
    id: 'exp-4',
    siteId: 's3',
    siteName: 'Tây Nguyên Solar Park',
    scope: 'site',
    deviceNames: ['Toàn bộ thiết bị site'],
    tags: ['Tất cả metric'],
    dateFrom: '2026-09-01',
    dateTo: '2026-09-14',
    createdAt: '2026-09-14T10:00:00+07:00',
    mode: 'separate',
    status: 'success',
    downloadCount: 0,
    expired: false,
  },
]

export function userById(id: string): PlatformUser | undefined {
  return USERS.find((u) => u.id === id)
}

export function siteById(id: string): Site | undefined {
  return SITES.find((s) => s.id === id)
}
