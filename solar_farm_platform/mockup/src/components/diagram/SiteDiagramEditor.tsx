import { useMemo, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { isAllowed } from '../../data/permissions'
import { TYPE_ICON } from '../assets/AssetTree'
import type { Asset, DiagramEdge, DiagramNode, SiteDiagram } from '../../types'

const NODE_W = 168
const NODE_H = 56

const GENERIC_SYMBOLS: { label: string; icon: string }[] = [
  { label: 'Thanh cái (Busbar)', icon: '➖' },
  { label: 'Điểm đấu nối lưới', icon: '🔗' },
  { label: 'Ghi chú', icon: '📝' },
]

type DragPayload = { type: 'move-node'; nodeId: string } | { type: 'new-node'; assetId: string | null; label: string; icon: string }

function iconFor(node: DiagramNode, assets: Asset[]): string {
  if (!node.assetId) return node.icon ?? '📝'
  const asset = assets.find((a) => a.id === node.assetId)
  return asset ? TYPE_ICON[asset.type] : '❓'
}

export function SiteDiagramEditor({
  assets,
  diagram,
  onChange,
}: {
  assets: Asset[]
  diagram: SiteDiagram
  onChange: (next: SiteDiagram) => void
}) {
  const { role } = useAuth()
  const canEdit = isAllowed(role, 'device.provision')

  const canvasRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const [connectMode, setConnectMode] = useState(false)
  const [pendingFrom, setPendingFrom] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)

  const placedAssetIds = useMemo(() => new Set(diagram.nodes.map((n) => n.assetId).filter(Boolean)), [diagram.nodes])
  const unplacedAssets = assets.filter((a) => !placedAssetIds.has(a.id))

  function patchDiagram(patch: Partial<SiteDiagram>) {
    onChange({ ...diagram, ...patch })
  }

  function addNode(assetId: string | null, label: string, icon: string, x: number, y: number) {
    const node: DiagramNode = { id: `n-${Date.now()}-${Math.round(Math.random() * 1000)}`, assetId, label, icon, x, y }
    patchDiagram({ nodes: [...diagram.nodes, node] })
  }

  function moveNode(nodeId: string, x: number, y: number) {
    patchDiagram({ nodes: diagram.nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n)) })
  }

  function removeNode(nodeId: string) {
    patchDiagram({
      nodes: diagram.nodes.filter((n) => n.id !== nodeId),
      edges: diagram.edges.filter((e) => e.fromNodeId !== nodeId && e.toNodeId !== nodeId),
    })
    if (pendingFrom === nodeId) setPendingFrom(null)
  }

  function removeEdge(edgeId: string) {
    patchDiagram({ edges: diagram.edges.filter((e) => e.id !== edgeId) })
    setSelectedEdgeId(null)
  }

  function handleNodeClick(nodeId: string) {
    if (!connectMode) return
    if (!pendingFrom) {
      setPendingFrom(nodeId)
      return
    }
    if (pendingFrom === nodeId) {
      setPendingFrom(null)
      return
    }
    const edge: DiagramEdge = { id: `e-${Date.now()}`, fromNodeId: pendingFrom, toNodeId: nodeId }
    patchDiagram({ edges: [...diagram.edges, edge] })
    setPendingFrom(null)
  }

  function handleCanvasDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    if (!canEdit) return
    const raw = e.dataTransfer.getData('application/json')
    if (!raw || !canvasRef.current) return
    const payload = JSON.parse(raw) as DragPayload
    const rect = canvasRef.current.getBoundingClientRect()
    const x = Math.max(0, e.clientX - rect.left - dragOffset.current.x)
    const y = Math.max(0, e.clientY - rect.top - dragOffset.current.y)
    if (payload.type === 'move-node') moveNode(payload.nodeId, x, y)
    else addNode(payload.assetId, payload.label, payload.icon, x, y)
  }

  function nodeDragStart(e: React.DragEvent<HTMLDivElement>, node: DiagramNode) {
    const rect = e.currentTarget.getBoundingClientRect()
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    const payload: DragPayload = { type: 'move-node', nodeId: node.id }
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
  }

  function paletteDragStart(e: React.DragEvent<HTMLDivElement>, assetId: string | null, label: string, icon: string) {
    dragOffset.current = { x: NODE_W / 2, y: NODE_H / 2 }
    const payload: DragPayload = { type: 'new-node', assetId, label, icon }
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
  }

  function center(node: DiagramNode) {
    return { cx: node.x + NODE_W / 2, cy: node.y + NODE_H / 2 }
  }

  const canvasHeight = Math.max(480, ...diagram.nodes.map((n) => n.y + 140))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-400 dark:text-ink-500">
          Sơ đồ đơn tuyến tuỳ biến theo cách lắp đặt thực tế — không suy ra tự động từ cây thiết bị hay topology Modbus.
          {canEdit ? ' Kéo-thả khối từ danh sách bên phải vào sơ đồ, kéo để di chuyển, và dùng "Vẽ đường nối" để nối 2 khối.' : ' Bạn chỉ có quyền xem sơ đồ này.'}
        </p>
        {canEdit && (
          <button
            onClick={() => {
              setConnectMode((v) => !v)
              setPendingFrom(null)
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              connectMode ? 'bg-brand-600 text-white hover:bg-brand-700' : 'border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800'
            }`}
          >
            🔗 {connectMode ? 'Đang vẽ đường nối — chọn 2 khối' : 'Vẽ đường nối'}
          </button>
        )}
      </div>

      <div className={`grid gap-3 ${canEdit ? 'md:grid-cols-[1fr_220px]' : ''}`}>
        <div
          ref={canvasRef}
          onDragOver={(e) => canEdit && e.preventDefault()}
          onDrop={handleCanvasDrop}
          className="relative overflow-auto rounded-xl border border-gray-200 dark:border-ink-700 bg-[linear-gradient(to_right,#f3f4f6_1px,transparent_1px),linear-gradient(to_bottom,#f3f4f6_1px,transparent_1px)] bg-[size:24px_24px] dark:bg-[linear-gradient(to_right,#1f3b34_1px,transparent_1px),linear-gradient(to_bottom,#1f3b34_1px,transparent_1px)]"
          style={{ height: canvasHeight }}
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {diagram.edges.map((edge) => {
              const from = diagram.nodes.find((n) => n.id === edge.fromNodeId)
              const to = diagram.nodes.find((n) => n.id === edge.toNodeId)
              if (!from || !to) return null
              const a = center(from)
              const b = center(to)
              const mid = { x: (a.cx + b.cx) / 2, y: (a.cy + b.cy) / 2 }
              return (
                <g key={edge.id}>
                  <line x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} stroke={selectedEdgeId === edge.id ? '#dc2626' : '#94a3b8'} strokeWidth={2} />
                  {canEdit && (
                    <circle
                      cx={mid.x}
                      cy={mid.y}
                      r={9}
                      fill={selectedEdgeId === edge.id ? '#dc2626' : 'transparent'}
                      className="pointer-events-auto cursor-pointer"
                      onClick={() => (selectedEdgeId === edge.id ? removeEdge(edge.id) : setSelectedEdgeId(edge.id))}
                    />
                  )}
                </g>
              )
            })}
          </svg>

          {diagram.nodes.length === 0 && (
            <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-400 dark:text-ink-500">
              {canEdit ? 'Kéo khối thiết bị từ bên phải vào đây để bắt đầu vẽ sơ đồ.' : 'Site này chưa có sơ đồ đơn tuyến.'}
            </p>
          )}

          {diagram.nodes.map((node) => (
            <div
              key={node.id}
              draggable={canEdit && !connectMode}
              onDragStart={(e) => nodeDragStart(e, node)}
              onClick={() => handleNodeClick(node.id)}
              style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
              className={`group absolute flex items-center gap-2 rounded-lg border bg-white dark:bg-ink-900 px-2.5 py-1.5 shadow-sm ${
                canEdit && !connectMode ? 'cursor-grab active:cursor-grabbing' : connectMode ? 'cursor-pointer' : ''
              } ${pendingFrom === node.id ? 'border-brand-500 ring-2 ring-brand-300' : 'border-gray-200 dark:border-ink-700'}`}
            >
              <span className="text-lg">{iconFor(node, assets)}</span>
              <span className="truncate text-xs font-medium text-gray-700 dark:text-ink-200">{node.label}</span>
              {canEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    removeNode(node.id)
                  }}
                  className="absolute -right-2 -top-2 hidden h-5 w-5 items-center justify-center rounded-full bg-gray-700 text-xs text-white group-hover:flex"
                  title="Xoá khối"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        {canEdit && (
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">Thiết bị chưa đưa vào sơ đồ</p>
              {unplacedAssets.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-ink-500">Đã đưa hết thiết bị của site vào sơ đồ.</p>
              ) : (
                <div className="space-y-1.5">
                  {unplacedAssets.map((asset) => (
                    <div
                      key={asset.id}
                      draggable
                      onDragStart={(e) => paletteDragStart(e, asset.id, asset.name, TYPE_ICON[asset.type])}
                      className="flex cursor-grab items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-2.5 py-1.5 text-xs shadow-sm active:cursor-grabbing"
                    >
                      <span>{TYPE_ICON[asset.type]}</span>
                      <span className="truncate text-gray-700 dark:text-ink-200">{asset.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">Ký hiệu chung</p>
              <div className="space-y-1.5">
                {GENERIC_SYMBOLS.map((sym) => (
                  <div
                    key={sym.label}
                    draggable
                    onDragStart={(e) => paletteDragStart(e, null, sym.label, sym.icon)}
                    className="flex cursor-grab items-center gap-2 rounded-lg border border-dashed border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 px-2.5 py-1.5 text-xs shadow-sm active:cursor-grabbing"
                  >
                    <span>{sym.icon}</span>
                    <span className="truncate text-gray-700 dark:text-ink-200">{sym.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
