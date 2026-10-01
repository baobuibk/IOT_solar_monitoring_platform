import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'

/**
 * Đăng ký ở đây là "yêu cầu truy cập", không tạo tài khoản ngay — khớp với mô hình invite-only đã
 * chốt trong docs/features/user-access-management.md (Admin/Installer mời người dùng, không có
 * đăng ký công khai). Form vẫn thu thập đủ thông tin và cho trải nghiệm "sign up" đầy đủ, chỉ khác
 * ở bước cuối: thay vì đăng nhập ngay, hiển thị màn hình xác nhận đang chờ Admin duyệt.
 */
export function SignUpPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name || !email || !password) {
      setError('Vui lòng nhập đầy đủ thông tin.')
      return
    }
    if (password.length < 8) {
      setError('Mật khẩu cần tối thiểu 8 ký tự.')
      return
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (!agreed) {
      setError('Bạn cần đồng ý với Điều khoản sử dụng & Chính sách bảo mật.')
      return
    }
    setError(null)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthShell>
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="text-4xl">📨</p>
          <h1 className="mt-3 text-lg font-semibold text-gray-900">Yêu cầu truy cập đã được gửi</h1>
          <p className="mt-2 text-sm text-gray-500">
            Nền tảng hoạt động theo mô hình mời truy cập: Admin sẽ xem xét yêu cầu của <strong>{email}</strong> và gửi email xác nhận
            trong 1–2 ngày làm việc. Bạn sẽ nhận được liên kết đặt mật khẩu khi được duyệt.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Về trang đăng nhập
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold text-gray-900">Đăng ký</h1>
        <p className="mt-1 text-sm text-gray-500">Gửi yêu cầu truy cập — Admin sẽ duyệt và cấp quyền phù hợp vai trò của bạn.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Họ tên</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Email công ty</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten@congty.vn"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Mật khẩu</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Xác nhận mật khẩu</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          </label>

          <label className="flex items-start gap-2 text-xs text-gray-500">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-600" />
            Tôi đồng ý với <a href="#" className="text-brand-600 hover:underline">Điều khoản sử dụng</a> &amp;{' '}
            <a href="#" className="text-brand-600 hover:underline">Chính sách bảo mật</a>.
          </label>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button type="submit" className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
            Gửi yêu cầu truy cập
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Đăng nhập
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
