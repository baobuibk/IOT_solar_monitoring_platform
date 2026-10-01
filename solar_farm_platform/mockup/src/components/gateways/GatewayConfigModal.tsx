import { usePlatformData } from '../../state/usePlatformData'
import { useMemo, useState } from 'react'
import { Modal } from '../ui/Modal'
import { buildGatewayConfig } from '../../lib/gatewayConfig'
import { DRIVERS } from '../../data/mockData'
import type { Asset, Gateway, ModbusBinding, Site } from '../../types'

export function GatewayConfigModal({
  open,
  onClose,
  gateway,
  bindings,
  assets,
  site,
  onPush,
}: {
  open: boolean
  onClose: () => void
  gateway: Gateway | null
  bindings: ModbusBinding[]
  assets: Asset[]
  site: Site
  onPush: (gatewayId: string) => void
}) {
  const data = usePlatformData()
  const [copied, setCopied] = useState(false)
  const [pushed, setPushed] = useState(false)

  const json = useMemo(() => {
    if (!gateway) return ''
    return JSON.stringify(buildGatewayConfig(gateway, bindings, assets, data.assetModels, DRIVERS, site), null, 2)
  }, [gateway, bindings, assets, site, data.assetModels])

  if (!gateway) return null
  const gw = gateway

  function handleCopy() {
    navigator.clipboard?.writeText(json).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handlePush() {
    onPush(gw.id)
    setPushed(true)
    setTimeout(() => setPushed(false), 2000)
  }

  const deviceCount = bindings.filter((b) => b.gatewayId === gw.id).length

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Cấu hình JSON — ${gw.name}`}
      width="max-w-2xl"
      footer={
        <>
          <button onClick={handleCopy} className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800">
            {copied ? '✓ Đã copy' : '📋 Copy JSON'}
          </button>
          <button onClick={handlePush} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            {pushed ? '✓ Đã gửi xuống Gateway' : '⬇️ Đẩy cấu hình xuống Gateway'}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-xs text-gray-500 dark:text-ink-400">
          Cấu hình này mô tả toàn bộ topology của Gateway ({gw.interfaces.length} interface, {deviceCount} thiết bị) —
          được sinh tự động từ dữ liệu Site/Asset/Asset Model/Driver hiện có, không cần soạn tay. Khi bấm{' '}
          <strong>Đẩy cấu hình</strong>, JSON này được gửi qua topic MQTT cấu hình; Gateway áp dụng rồi báo lại trạng thái.
        </p>
        <pre className="max-h-96 overflow-auto rounded-lg bg-gray-900 p-4 text-xs leading-relaxed text-gray-100">{json}</pre>
      </div>
    </Modal>
  )
}
