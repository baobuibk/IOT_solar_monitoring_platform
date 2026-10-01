import type { AssetModel, AssetModelTestReport, AssetModelTestResult, Driver } from '../types'

/**
 * Mô phỏng Sandbox Test của Model Registry: kiểm tra driver có hỗ trợ đúng loại Asset,
 * và từng metric có key/đơn vị hợp lệ + không trùng nhau. Đây là "cổng an toàn" bắt buộc
 * trước khi một Asset Model được publish sang Core Platform (production).
 */
export function runSandboxTest(model: AssetModel, drivers: Driver[]): AssetModelTestReport {
  const driver = drivers.find((d) => d.id === model.driverId)
  const driverCompatible = !!driver && driver.supportedAssetTypes.includes(model.type)

  const seenKeys = new Set<string>()
  const results: AssetModelTestResult[] = model.metrics.map((m) => {
    if (!m.key.trim()) return { metricKey: m.label || '(chưa đặt tên)', status: 'fail', detail: 'Thiếu metric key' }
    if (seenKeys.has(m.key)) return { metricKey: m.key, status: 'fail', detail: 'Trùng key với metric khác trong cùng model' }
    seenKeys.add(m.key)
    if (!m.unit.trim()) return { metricKey: m.key, status: 'fail', detail: 'Thiếu đơn vị đo' }
    return { metricKey: m.key, status: 'pass', detail: `Đọc thử qua ${driver?.name ?? 'driver'} thành công` }
  })

  if (!driverCompatible) {
    results.unshift({
      metricKey: '(driver)',
      status: 'fail',
      detail: driver ? `Driver "${driver.name}" không hỗ trợ loại Asset "${model.type}"` : 'Chưa chọn driver hợp lệ',
    })
  }

  const finalResults: AssetModelTestResult[] =
    model.metrics.length === 0
      ? [{ metricKey: '—', status: 'fail', detail: 'Model chưa khai báo metric nào' }, ...results]
      : results

  const overallPass = driverCompatible && model.metrics.length > 0 && finalResults.every((r) => r.status === 'pass')

  return {
    ranAt: new Date().toISOString(),
    driverCompatible,
    overallPass,
    results: finalResults,
  }
}
