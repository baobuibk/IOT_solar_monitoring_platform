import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email) return
    setSent(true)
  }

  return (
    <AuthShell>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        {!sent ? (
          <>
            <h1 className="text-xl font-semibold text-gray-900">Quên mật khẩu?</h1>
            <p className="mt-1 text-sm text-gray-500">Nhập email đăng nhập, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.</p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-500">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ten@congty.vn"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                />
              </label>

              <button type="submit" className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
                Gửi liên kết đặt lại mật khẩu
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <p className="text-4xl">📬</p>
            <h1 className="mt-3 text-lg font-semibold text-gray-900">Kiểm tra email của bạn</h1>
            <p className="mt-2 text-sm text-gray-500">
              Nếu <strong>{email}</strong> tồn tại trong hệ thống, chúng tôi đã gửi liên kết đặt lại mật khẩu — liên kết có hiệu lực
              trong 30 phút.
            </p>
            <Link to="/reset-password" className="mt-4 inline-block text-xs font-medium text-brand-600 hover:text-brand-700">
              (Demo) Mở liên kết đặt lại mật khẩu →
            </Link>
          </div>
        )}

        <p className="mt-4 text-center text-sm text-gray-500">
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            ← Về trang đăng nhập
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
