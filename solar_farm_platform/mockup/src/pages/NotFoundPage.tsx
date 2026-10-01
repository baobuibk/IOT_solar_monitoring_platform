import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 text-center">
      <p className="text-4xl">🧭</p>
      <p className="text-lg font-semibold text-gray-800">Không tìm thấy trang</p>
      <Link to="/dashboard" className="text-sm font-medium text-brand-600 hover:text-brand-700">
        ← Về Dashboard
      </Link>
    </div>
  )
}
