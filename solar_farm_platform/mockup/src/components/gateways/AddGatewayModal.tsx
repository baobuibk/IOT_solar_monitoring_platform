import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { Gateway, ModbusInterfaceType } from '../../types'

export function AddGatewayModal({
  open,
  onClose,
  siteId,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  siteId: string
  onCreate: (gateway: Gateway) => void
}) {
  const [name, setName] = useState('')
  const [model, setModel] = useState('Advantech ECU-1251')
  const [serialNumber, setSerialNumber] = useState('')
  const [ifaceType, setIfaceType] = useState<ModbusInterfaceType>('modbus_rtu')
  const [port, setPort] = useState('/dev/ttyUSB0')
  const [baudRate, setBaudRate] = useState('9600')
  const [host, setHost] = useState('192.168.1.50')
  const [tcpPort, setTcpPort] = useState('502')

  function reset() {
    setName('')
    setModel('Advantech ECU-1251')
    setSerialNumber('')
    setIfaceType('modbus_rtu')
    setPort('/dev/ttyUSB0')
    setBaudRate('9600')
    setHost('192.168.1.50')
    setTcpPort('502')
  }

  function handleSubmit() {
    const gwId = `gw-new-${Date.now()}`
    const gateway: Gateway = {
      id: gwId,
      siteId,
      name: name || 'Gateway chưa đặt tên',
      model,
      serialNumber: serialNumber || '—',
      status: 'pending',
      configVersion: 0,
      configStatus: 'pending_push',
      lastSeenAt: '—',
      interfaces: [
        ifaceType === 'modbus_rtu'
          ? {
              id: `${gwId}-rs485-1`,
              name: 'RS485 Bus 1',
              type: 'modbus_rtu',
              rtu: { port, baudRate: Number(baudRate) || 9600, parity: 'N', dataBits: 8, stopBits: 1 },
            }
          : {
              id: `${gwId}-tcp-1`,
              name: 'Modbus TCP LAN',
              type: 'modbus_tcp',
              tcp: { host, port: Number(tcpPort) || 502 },
            },
      ],
    }
    onCreate(gateway)
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Thêm Gateway mới"
      footer={
        <>
          <button
            onClick={() => {
              reset()
              onClose()
            }}
            className="rounded-lg border border-gray-300 dark:border-ink-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-ink-200 hover:bg-gray-50 dark:hover:bg-ink-800"
          >
            Huỷ
          </button>
          <button onClick={handleSubmit} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Tạo Gateway
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <p className="text-xs text-gray-400 dark:text-ink-500">
          Một site có thể có nhiều Gateway (vd. mỗi block inverter một Gateway riêng). Gateway mới sẽ ở trạng thái
          <span className="font-medium text-gray-600 dark:text-ink-300"> "pending"</span> cho tới khi cấu hình JSON đầu tiên được đẩy xuống.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên Gateway</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="vd. Gateway Mái nhà" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Model</span>
            <input value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Số serial</span>
            <input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="vd. ECU-2026-00510" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
          </label>
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-ink-700 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-ink-500">Modbus interface đầu tiên</p>
          <div className="mb-2 flex gap-3 text-xs">
            <label className="flex items-center gap-1.5">
              <input type="radio" checked={ifaceType === 'modbus_rtu'} onChange={() => setIfaceType('modbus_rtu')} />
              RS485 (Modbus RTU)
            </label>
            <label className="flex items-center gap-1.5">
              <input type="radio" checked={ifaceType === 'modbus_tcp'} onChange={() => setIfaceType('modbus_tcp')} />
              Modbus TCP (LAN)
            </label>
          </div>
          {ifaceType === 'modbus_rtu' ? (
            <div className="grid grid-cols-2 gap-2">
              <input value={port} onChange={(e) => setPort(e.target.value)} placeholder="Serial port" className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs" />
              <input value={baudRate} onChange={(e) => setBaudRate(e.target.value)} placeholder="Baud rate" className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="Host / IP" className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs" />
              <input value={tcpPort} onChange={(e) => setTcpPort(e.target.value)} placeholder="Port" className="rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-2 py-1.5 text-xs" />
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
