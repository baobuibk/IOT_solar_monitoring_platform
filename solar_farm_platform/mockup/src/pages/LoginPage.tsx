import { usePlatformData } from '../state/usePlatformData'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PERSONAS } from '../data/mockData'
import { ROLE_DESCRIPTIONS } from '../data/permissions'
import { RoleBadge } from '../components/ui/DomainBadges'
import { AuthShell } from '../components/auth/AuthShell'

export function LoginPage() {
  const data = usePlatformData()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const normalized = email.trim().toLowerCase()
    const persona = PERSONAS.find((p) => data.users.find((u) => u.id === p.id)?.email.toLowerCase() === normalized)
    if (!persona || password.length === 0) {
      setError('Email hoặc mật khẩu không đúng.')
      return
    }
    setError(null)
    login(persona.id)
    navigate('/dashboard')
  }

  function quickLogin(personaId: string) {
    login(personaId)
    navigate('/dashboard')
  }

  return (
    <AuthShell width="max-w-3xl">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Login</h1>
          <select
            defaultValue="vi"
            className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-500"
            aria-label="Ngôn ngữ"
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Email</span>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten@congty.vn"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-500">Mật khẩu</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-16 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 hover:text-gray-600"
              >
                {showPassword ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </label>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">
              Demo: dùng email của 1 trong 4 tài khoản mẫu bên dưới (mật khẩu bất kỳ)
            </span>
            <Link to="/forgot-password" className="font-medium text-brand-600 hover:text-brand-700">
              Quên mật khẩu?
            </Link>
          </div>

          <p className="text-xs text-gray-400">
            Bằng việc đăng nhập, bạn đồng ý với <a href="#" className="text-brand-600 hover:underline">Điều khoản sử dụng</a> và{' '}
            <a href="#" className="text-brand-600 hover:underline">Chính sách bảo mật</a>.
          </p>

          <button type="submit" className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
            Login
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Chưa có tài khoản?{' '}
          <Link to="/signup" className="font-medium text-brand-600 hover:text-brand-700">
            Đăng ký
          </Link>
        </p>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-gray-200" />
        hoặc chọn nhanh vai trò demo
        <span className="h-px flex-1 bg-gray-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            onClick={() => quickLogin(p.id)}
            className="flex flex-col items-start gap-3 rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-brand-400 hover:shadow-md"
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                {p.avatarInitials}
              </span>
              <RoleBadge role={p.role} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{p.name}</p>
              <p className="text-sm text-gray-500">{ROLE_DESCRIPTIONS[p.role]}</p>
            </div>
            <span className="mt-1 text-sm font-medium text-brand-600">Đăng nhập với vai trò này →</span>
          </button>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-gray-400">
        Dữ liệu 100% mô phỏng, dùng để minh hoạ các page/component của nền tảng — xem tài liệu chức năng đầy đủ tại{' '}
        <code className="rounded bg-gray-100 px-1 py-0.5">docs/features/</code>.
      </p>
    </AuthShell>
  )
}
