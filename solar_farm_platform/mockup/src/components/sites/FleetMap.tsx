import type { Site } from '../../types'

const STATUS_DOT: Record<Site['status'], string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
  commissioning: 'bg-blue-500',
}

/**
 * Bản đồ fleet dạng trừu tượng (không dùng thư viện GIS/tile server thật — xem lý do ở
 * docs/mockup.md § Tham khảo EnOS): đặt pin theo toạ độ lat/lng thật của site, chuẩn hoá vào 1
 * khung hình chữ nhật có lưới nền mô phỏng bản đồ. Đủ để minh hoạ hành vi drill-down/click-để-xem
 * chi tiết mà không cần mạng/API key.
 */
export function FleetMap({
  sites,
  selectedId,
  onSelect,
}: {
  sites: Site[]
  selectedId?: string
  onSelect: (site: Site) => void
}) {
  if (sites.length === 0) {
    return <p className="py-16 text-center text-sm text-gray-400 dark:text-ink-500">Không có site nào để hiển thị trên bản đồ.</p>
  }

  const lats = sites.map((s) => s.coordinates.lat)
  const lngs = sites.map((s) => s.coordinates.lng)
  const latPad = Math.max(0.4, (Math.max(...lats) - Math.min(...lats)) * 0.25)
  const lngPad = Math.max(0.4, (Math.max(...lngs) - Math.min(...lngs)) * 0.25)
  const minLat = Math.min(...lats) - latPad
  const maxLat = Math.max(...lats) + latPad
  const minLng = Math.min(...lngs) - lngPad
  const maxLng = Math.max(...lngs) + lngPad

  function positionOf(site: Site) {
    const left = ((site.coordinates.lng - minLng) / (maxLng - minLng || 1)) * 100
    const top = (1 - (site.coordinates.lat - minLat) / (maxLat - minLat || 1)) * 100
    return { left: `${left}%`, top: `${top}%` }
  }

  return (
    <div
      className="relative h-[420px] w-full overflow-hidden rounded-lg border border-emerald-900/20"
      style={{
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(135deg, #0f2f26, #123a2f 60%, #0d2620)',
        backgroundSize: '32px 32px, 32px 32px, 100% 100%',
      }}
    >
      {sites.map((site) => {
        const pos = positionOf(site)
        const isSelected = site.id === selectedId
        return (
          <button
            key={site.id}
            onClick={() => onSelect(site)}
            style={pos}
            className="group absolute -translate-x-1/2 -translate-y-full"
          >
            <span
              className={`block h-3.5 w-3.5 rounded-full border-2 border-white shadow ${STATUS_DOT[site.status]} ${
                isSelected ? 'ring-4 ring-white/40' : ''
              }`}
            />
            <span
              className={`pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-2 py-0.5 text-[11px] text-white transition ${
                isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {site.name}
            </span>
          </button>
        )
      })}

      <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-lg bg-black/40 px-3 py-1.5 text-[11px] text-white/90 backdrop-blur-sm">
        <LegendDot colorClass="bg-emerald-500" label="Bình thường" />
        <LegendDot colorClass="bg-amber-500" label="Có cảnh báo" />
        <LegendDot colorClass="bg-red-500" label="Nghiêm trọng" />
        <LegendDot colorClass="bg-blue-500" label="Commissioning" />
      </div>
    </div>
  )
}

function LegendDot({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${colorClass}`} />
      {label}
    </span>
  )
}
