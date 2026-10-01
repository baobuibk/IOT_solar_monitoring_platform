import { usePlatformData } from '../../state/usePlatformData'
import type { Asset } from '../../types'

export const TYPE_ICON: Record<Asset['type'], string> = {
  inverter_group: '🗂️',
  inverter: '🔌',
  combiner_box: '📦',
  string: '➰',
  weather_station: '🌤️',
  meter: '⏱️',
  bess: '🔋',
}

const STATUS_DOT: Record<Asset['status'], string> = {
  online: 'bg-emerald-500',
  offline: 'bg-gray-300',
  fault: 'bg-red-500',
}

function AssetNode({ asset, allAssets }: { asset: Asset; allAssets: Asset[] }) {
  const data = usePlatformData()
  const model = data.assetModels.find((m) => m.id === asset.assetModelId)
  const children = allAssets.filter((a) => a.parentId === asset.id)

  const row = (
    <div className="flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-ink-800">
      <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[asset.status]}`} title={asset.status} />
      <span>{TYPE_ICON[asset.type]}</span>
      <span className="text-sm font-medium text-gray-800 dark:text-ink-100">{asset.name}</span>
      {model && <span className="text-xs text-gray-400 dark:text-ink-500">· {model.name}</span>}
      {asset.metrics.map((m) => (
        <span key={m.label} className="rounded bg-gray-100 dark:bg-ink-800 px-1.5 py-0.5 text-xs text-gray-500 dark:text-ink-400">
          {m.label}: {m.value}
          {m.unit}
        </span>
      ))}
    </div>
  )

  if (children.length === 0) {
    return <div className="pl-5">{row}</div>
  }

  return (
    <details open>
      <summary className="cursor-pointer">{row}</summary>
      <div className="ml-4 space-y-0.5 border-l border-gray-200 dark:border-ink-700 pl-3">
        {children.map((child) => (
          <AssetNode key={child.id} asset={child} allAssets={allAssets} />
        ))}
      </div>
    </details>
  )
}

export function AssetTree({ assets }: { assets: Asset[] }) {
  usePlatformData()
  const roots = assets.filter((a) => a.parentId === null)

  if (roots.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-gray-400 dark:text-ink-500">
        Chưa có thiết bị nào được commissioning tại site này.
      </p>
    )
  }

  return (
    <div className="space-y-1">
      {roots.map((root) => (
        <AssetNode key={root.id} asset={root} allAssets={assets} />
      ))}
    </div>
  )
}
