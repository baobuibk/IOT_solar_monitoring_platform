import assert from 'node:assert/strict'
import test from 'node:test'
import { createPlatformStore, STORAGE_KEY } from '../src/state/platformStore.ts'

function memoryStorage() {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}

test('sites, published models and alarm transitions persist across store recreation', () => {
  const storage = memoryStorage()
  const store = createPlatformStore(storage)
  const original = store.getSnapshot()
  const site = { ...original.sites[0], id: 'new-site', name: 'Persistent solar site', installerId: 'installer' }
  store.update('sites', (sites) => [...sites, site])
  const draft = { ...original.assetModels[0], id: 'new-model', status: 'draft' }
  store.update('assetModels', (models) => [...models, draft])
  store.update('assetModels', (models) => models.map((model) => model.id === draft.id ? { ...model, status: 'published' } : model))
  const alarmId = original.alarms[0].id
  store.update('alarms', (alarms) => alarms.map((alarm) => alarm.id === alarmId ? { ...alarm, status: 'acknowledged' } : alarm))
  const reloaded = createPlatformStore(storage).getSnapshot()
  assert.equal(reloaded.sites.find((entry) => entry.id === site.id).name, site.name)
  assert.equal(reloaded.assetModels.find((entry) => entry.id === draft.id).status, 'published')
  assert.equal(reloaded.alarms.find((entry) => entry.id === alarmId).status, 'acknowledged')
  assert.equal(original.sites.some((entry) => entry.id === site.id), false)
})

test('subscriber snapshots change and unsubscribe stops notifications', () => {
  const store = createPlatformStore(memoryStorage())
  const before = store.getSnapshot()
  let notifications = 0
  const unsubscribe = store.subscribe(() => { notifications++ })
  store.update('alarms', [])
  assert.equal(notifications, 1)
  assert.notEqual(before, store.getSnapshot())
  unsubscribe()
  store.update('alarms', before.alarms)
  assert.equal(notifications, 1)
})

test('corrupted, incomplete and incompatible saved data fall back to fixtures', () => {
  for (const saved of ['invalid json', '{"version":1,"data":{}}', '{"version":99,"data":{}}']) {
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, saved)
    const store = createPlatformStore(storage)
    assert.ok(store.getSnapshot().sites.length > 0)
    assert.ok(store.getPersistenceError())
  }
})

test('storage failure keeps in-memory changes and reports persistence failure', () => {
  const store = createPlatformStore({ getItem: () => null, setItem: () => { throw new Error('quota') } })
  store.update('alarms', [])
  assert.deepEqual(store.getSnapshot().alarms, [])
  assert.ok(store.getPersistenceError())
})
