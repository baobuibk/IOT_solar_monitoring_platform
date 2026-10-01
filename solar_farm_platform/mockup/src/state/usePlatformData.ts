import { useCallback, useSyncExternalStore } from 'react'
import { platformStore, type Collection, type Update } from './platformStore'

export function usePlatformData() {
  return useSyncExternalStore(platformStore.subscribe, platformStore.getSnapshot, platformStore.getSnapshot)
}

export function useCollection<K extends Collection>(key: K) {
  const data = usePlatformData()
  const update = useCallback((value: Update<K>) => platformStore.update(key, value), [key])
  return [data[key], update] as const
}
