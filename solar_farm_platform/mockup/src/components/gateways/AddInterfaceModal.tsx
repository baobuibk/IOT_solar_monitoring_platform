import { useState } from 'react'
import { Modal } from '../ui/Modal'
import type { ModbusInterface, ModbusInterfaceType } from '../../types'

export function AddInterfaceModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (iface: ModbusInterface) => void
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState<ModbusInterfaceType>('modbus_rtu')
  const [port, setPort] = useState('/dev/ttyUSB1')
  const [baudRate, setBaudRate] = useState('9600')
  const [host, setHost] = useState('192.168.1.51')
  const [tcpPort, setTcpPort] = useState('502')

  function reset() {
    setName('')
    setType('modbus_rtu')
    setPort('/dev/ttyUSB1')
    setBaudRate('9600')
    setHost('192.168.1.51')
    setTcpPort('502')
  }

  function handleSubmit() {
    const id = `iface-new-${Date.now()}`
    onCreate(
      type === 'modbus_rtu'
        ? { id, name: name || 'RS485 Bus mới', type, rtu: { port, baudRate: Number(baudRate) || 9600, parity: 'N', dataBits: 8, stopBits: 1 } }
        : { id, name: name || 'Modbus TCP mới', type, tcp: { host, port: Number(tcpPort) || 502 } },
    )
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
      title="Thêm Modbus Interface"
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
            Thêm Interface
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-500 dark:text-ink-400">Tên interface</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="vd. RS485 Bus 2 (Weather Station)" className="w-full rounded-lg border border-gray-300 dark:border-ink-600 bg-white dark:bg-ink-900 text-gray-900 dark:text-ink-50 px-3 py-2" />
        </label>
        <div className="flex gap-3 text-xs">
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={type === 'modbus_rtu'} onChange={() => setType('modbus_rtu')} />
            RS485 (Modbus RTU)
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={type === 'modbus_tcp'} onChange={() => setType('modbus_tcp')} />
            Modbus TCP (LAN)
          </label>
        </div>
        {type === 'modbus_rtu' ? (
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
    </Modal>
  )
}
