import { useAuth } from '../../context/AuthContext'
import { usePlatformData } from '../../state/usePlatformData'
import { useState, type ReactNode } from 'react'
import { Modal } from '../ui/Modal'
import type { Site } from '../../types'

export function AddSiteWizard({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (site: Site) => void
}) {
  const data = usePlatformData()
  const { persona } = useAuth()
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [address, setAddress] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [capacity, setCapacity] = useState('')
  const [installDate, setInstallDate] = useState('')
  const [selectedModels, setSelectedModels] = useState<string[]>(['am-inv-huawei'])

  function reset() {
    setStep(1)
    setName('')
    setRegion('')
    setAddress('')
    setLat('')
    setLng('')
    setCapacity('')
    setInstallDate('')
    setSelectedModels(['am-inv-huawei'])
  }

  function handleClose() {
    reset()
    onClose()
  }

  function toggleModel(id: string) {
    setSelectedModels((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]))
  }

  function handleSubmit() {
    const site: Site = {
      id: `s-new-${Date.now()}`,
      name: name || 'Site mới chưa đặt tên',
      region: region || '—',
      address: address || '—',
      coordinates: { lat: Number(lat) || 0, lng: Number(lng) || 0 },
      capacityKwp: Number(capacity) || 0,
      status: 'commissioning',
      installDate: installDate || '—',
      commissionedAt: '—',
      installerId: persona.id,
      technicianIds: [],
      ownerIds: [],
      kpis: { prToday: 0, specificYield: 0, availability: 0, currentPowerKw: 0, todayEnergyKwh: 0 },
    }
    onCreate(site)
    handleClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={`Tạo Site mới — Bước ${step}/2`} width="max-w-xl">
      {step === 1 && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tên site">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="vd. Solar Farm Hàm Thuận" className="input" />
            </Field>
            <Field label="Khu vực / Tỉnh thành">
              <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="vd. Bình Thuận" className="input" />
            </Field>
          </div>

          <Field label="Địa chỉ chi tiết">
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="vd. Xã Hàm Cần, huyện Hàm Thuận Nam, tỉnh Bình Thuận" className="input" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Vĩ độ (latitude)">
              <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="vd. 10.9451" className="input" />
            </Field>
            <Field label="Kinh độ (longitude)">
              <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="vd. 108.0526" className="input" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Công suất lắp đặt tối đa (kWp)">
              <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="vd. 12000" className="input" />
            </Field>
            <Field label="Ngày lắp đặt (dự kiến)">
              <input type="date" value={installDate} onChange={(e) => setInstallDate(e.target.value)} className="input" />
            </Field>
          </div>

          <p className="text-xs text-gray-400 dark:text-ink-500">
            Site được tạo với trạng thái <span className="font-medium text-gray-600 dark:text-ink-300">"Đang commissioning"</span> — ngày
            vận hành thương mại (commissioned date) sẽ được cập nhật khi hoàn tất lắp đặt thiết bị và bàn giao.
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-ink-400">
            Chọn Asset Model mặc định sẽ dùng để commissioning thiết bị tại site này (chỉ hiển thị model đã{' '}
            <strong>published</strong> trong <span className="font-medium">Model Registry</span>; muốn dùng model mới
            phải tạo, test và publish ở đó trước).
          </p>
          {data.assetModels.filter((m) => m.status === 'published').map((m) => (
            <label key={m.id} className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-ink-700 px-3 py-2 text-sm">
              <input type="checkbox" checked={selectedModels.includes(m.id)} onChange={() => toggleModel(m.id)} />
              <span className="font-medium text-gray-800 dark:text-ink-100">{m.name}</span>
              <span className="text-gray-400 dark:text-ink-500">— {m.vendor}</span>
            </label>
          ))}
          <p className="text-xs text-gray-400 dark:text-ink-500">
            Sau khi tạo Site, bước tiếp theo là thêm thiết bị (Asset) và Gateway rồi gán topology Modbus — xem tab
            "Sơ đồ thiết bị" và "Gateway & Kết nối" trong trang chi tiết Site.
          </p>
        </div>
      )}

      <style>{`
        .input { width: 100%; border: 1px solid #d1d5db; border-radius: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.875rem; background: #fff; color: #1f2430; }
        .dark .input { border-color: #22403a; background: #0f1f1c; color: #e6f2ef; }
      `}</style>

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => (step === 1 ? handleClose() : setStep(1))}
          className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800"
        >
          {step === 1 ? 'Huỷ' : '← Quay lại'}
        </button>
        <button
          onClick={() => (step === 1 ? setStep(2) : handleSubmit())}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          {step === 1 ? 'Tiếp tục →' : 'Tạo Site'}
        </button>
      </div>
    </Modal>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  usePlatformData()
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">{label}</span>
      {children}
    </label>
  )
}
