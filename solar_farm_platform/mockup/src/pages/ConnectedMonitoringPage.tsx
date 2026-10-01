import { useEffect, useState, type FormEvent } from 'react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { ComboChart } from '../components/charts/ComboChart'

interface ConnectedSite {
  id: string
  name: string
  assets: { id: string; name: string; type: string }[]
  gateways: { id: string; version: number; assetIds: string[] }[]
}
interface Reading {
  asset_id: string
  measured_at: string
  value: number
  unit: string
  quality: string
  source: string
  stale: boolean
}

async function api<T>(path: string, token: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/v1${path}`, { headers: { Authorization: `Bearer ${token}` }, signal })
  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Token không hợp lệ.' : response.status === 403 ? 'Không có quyền truy cập site này.' : 'Không kết nối được API hoặc dữ liệu chưa sẵn sàng.')
  }
  return response.json()
}

export function ConnectedMonitoringPage() {
  const [tokenInput, setTokenInput] = useState('')
  const [token, setToken] = useState('')
  const [sites, setSites] = useState<ConnectedSite[]>([])
  const [siteId, setSiteId] = useState('')
  const [readings, setReadings] = useState<Reading[]>([])
  const [error, setError] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [checking, setChecking] = useState(false)

  async function connect(event: FormEvent) {
    event.preventDefault()
    setConnecting(true)
    setError('')
    try {
      const next = await api<ConnectedSite[]>('/sites', tokenInput.trim())
      setSites(next)
      setSiteId(next[0]?.id ?? '')
      setToken(tokenInput.trim())
      setTokenInput('')
      setReadings([])
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không kết nối được API.')
    } finally {
      setConnecting(false)
    }
  }

  useEffect(() => {
    if (!token || !siteId) return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      setChecking(true)
      try {
        const next = await api<Reading[]>(`/sites/${encodeURIComponent(siteId)}/telemetry`, token, controller.signal)
        if (!controller.signal.aborted) { setReadings(next); setError('') }
      } catch (failure) {
        if (!controller.signal.aborted) { setError(failure instanceof Error ? failure.message : 'Không đọc được telemetry.'); setReadings([]) }
      } finally {
        if (!controller.signal.aborted) {
          setChecking(false)
          timer = setTimeout(refresh, 5000)
        }
      }
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [token, siteId])

  const site = sites.find((entry) => entry.id === siteId)
  const asset = site?.assets.find((entry) => entry.type === 'inverter')
  const series = readings.filter((entry) => entry.asset_id === asset?.id).slice().reverse()
  const latest = series.at(-1)
  const chartReadings = series.filter((reading) => reading.quality === 'good')

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Giám sát kết nối</h1>
      <p className="text-sm text-gray-400">Dữ liệu từ API giám sát cục bộ. Quyền truy cập theo token API, độc lập với persona demo. Nguồn mô phỏng luôn được ghi rõ.</p>
      {!token ? (
        <Card title="Kết nối API">
          <form onSubmit={(event) => void connect(event)} className="flex flex-wrap gap-3">
            <input type="password" aria-label="Token API" autoComplete="off" value={tokenInput} onChange={(event) => setTokenInput(event.target.value)} placeholder="Token API của bạn" required className="rounded border border-ink-600 bg-ink-900 px-3 py-2" />
            <button disabled={connecting} className="rounded bg-brand-600 px-4 py-2">{connecting ? 'Đang kết nối…' : 'Kết nối'}</button>
          </form>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <select aria-label="Site kết nối" className="rounded bg-ink-900 px-3 py-2" value={siteId} onChange={(event) => { setReadings([]); setSiteId(event.target.value) }}>
              {sites.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
            </select>
            <button className="rounded border border-ink-600 px-3 py-2" onClick={() => { setToken(''); setSites([]); setReadings([]); setSiteId(''); setError('') }}>Ngắt kết nối</button>
          </div>
          {!sites.length && <p>Không có site nào trong phạm vi token.</p>}
          {site && (
            <Card title={`${site.name} — ${asset?.name ?? 'Chưa có inverter'}`}>
              {!latest ? <p>{checking ? 'Đang đọc dữ liệu…' : 'Chưa có số đo. Kiểm tra gateway, cấu hình ACK và kết nối thiết bị.'}</p> : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge color={latest.source === 'simulated' ? 'amber' : 'blue'}>{latest.source === 'simulated' ? 'MÔ PHỎNG' : 'THIẾT BỊ'}</Badge>
                    <Badge color={latest.stale || latest.quality !== 'good' ? 'amber' : 'green'}>{latest.stale ? 'STALE' : latest.quality.toUpperCase()}</Badge>
                    <span className="text-2xl font-semibold">{latest.quality === 'good' && !latest.stale ? `${latest.value} ${latest.unit}` : '—'}</span>
                  </div>
                  <p className="text-sm text-gray-400">Thời điểm đo: {new Date(latest.measured_at).toLocaleString('vi-VN')}. Dữ liệu quá 30 giây được đánh dấu stale.</p>
                  <ComboChart categories={chartReadings.map((reading) => new Date(reading.measured_at).toLocaleTimeString('vi-VN'))} lines={[{ name: 'AC Power (kW)', values: chartReadings.map((reading) => reading.value), colorKey: 'blue' }]} />
                </div>
              )}
            </Card>
          )}
        </>
      )}
      {error && <p role="alert" className="rounded bg-red-950 p-3 text-red-200">{error}</p>}
    </div>
  )
}
