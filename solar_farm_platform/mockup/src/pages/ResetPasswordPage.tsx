import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'

export function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      setError('Mật khẩu cần tối thiểu 8 ký tự.')
      return
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    setError(null)
    setDone(true)
  }

  return (
    <AuthShell>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        {!done ? (
          <>
            <h1 className="text-xl font-semibold text-gray-900">Đặt lại mật khẩu</h1>
            <p className="mt-1 text-sm text-gray-500">(Demo) Không có token thật — nhập mật khẩu mới để xem luồng hoàn chỉnh.</p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-500">Mật khẩu mới</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-500">Xác nhận mật khẩu mới</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                />
              </label>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button type="submit" className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
                Đặt lại mật khẩu
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <p className="text-4xl">✅</p>
            <h1 className="mt-3 text-lg font-semibold text-gray-900">Mật khẩu đã được đặt lại</h1>
            <p className="mt-2 text-sm text-gray-500">Bạn có thể đăng nhập bằng mật khẩu mới.</p>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Về trang đăng nhập
            </Link>
          </div>
        )}
      </div>
    </AuthShell>
  )
}
