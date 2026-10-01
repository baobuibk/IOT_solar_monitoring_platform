import * as fixtures from '../data/mockData.ts'

export const STORAGE_KEY = 'solarfarm-platform-v1'
const initialData = {
  sites: fixtures.SITES, assets: fixtures.ASSETS, assetModels: fixtures.ASSET_MODELS,
  gateways: fixtures.GATEWAYS, bindings: fixtures.MODBUS_BINDINGS, diagrams: fixtures.SITE_DIAGRAMS,
  alarms: fixtures.ALARMS, users: fixtures.USERS, workOrders: fixtures.WORK_ORDERS,
  reports: fixtures.REPORTS, budgets: fixtures.BUDGET_ENTRIES, alarmRules: fixtures.ALARM_RULES,
  snoozeRules: fixtures.ALARM_SNOOZE_RULES, subscriptions: fixtures.ALARM_SUBSCRIPTIONS,
  alarmConfig: fixtures.ALARM_CONFIG_CELLS, exportTasks: fixtures.EXPORT_TASKS,
}
export type PlatformData = typeof initialData
export type Collection = keyof PlatformData
export type Update<K extends Collection> = PlatformData[K] | ((previous: PlatformData[K]) => PlatformData[K])
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>

export function createPlatformStore(storage?: Storage) {
  let data: PlatformData = structuredClone(initialData)
  let persistenceError = ''
  try {
    const saved = storage?.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed.version !== 1 || !parsed.data || !Object.keys(initialData).every((key) =>
        Array.isArray(parsed.data[key]) && parsed.data[key].every((entry: unknown) => entry !== null && typeof entry === 'object'),
      )) throw new Error('Invalid saved data')
      data = parsed.data
    }
  } catch {
    persistenceError = 'Không đọc được dữ liệu đã lưu. Đang dùng dữ liệu mẫu.'
  }
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())
  return {
    getSnapshot: () => data,
    getPersistenceError: () => persistenceError,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } },
    update<K extends Collection>(key: K, value: Update<K>) {
      const next = typeof value === 'function' ? value(data[key]) : value
      data = { ...data, [key]: next }
      try {
        storage?.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data }))
        persistenceError = storage ? '' : 'Không có bộ nhớ trình duyệt; thay đổi chỉ lưu trong phiên này.'
      } catch {
        persistenceError = 'Không lưu được dữ liệu vào trình duyệt; thay đổi sẽ mất khi tải lại.'
      }
      notify()
    },
  }
}

let storage: Storage | undefined
try { storage = typeof localStorage === 'undefined' ? undefined : localStorage } catch { /* Private mode */ }
export const platformStore = createPlatformStore(storage)
export const getPlatformData = platformStore.getSnapshot
export const siteById = (id: string) => getPlatformData().sites.find((site) => site.id === id)
export const userById = (id: string) => getPlatformData().users.find((user) => user.id === id)
