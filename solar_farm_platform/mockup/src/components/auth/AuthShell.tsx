import type { ReactNode } from 'react'

/**
 * Khung dùng chung cho mọi trang xác thực (Login/Sign Up/Forgot/Reset Password) — luôn giữ theme
 * sáng như màn login gốc của EnOS, bất kể ứng dụng chính đã chuyển sang dark theme (không có `.dark`
 * ở đây nên các class `dark:` trong toàn bộ app không ảnh hưởng tới nhóm trang này).
 */
export function AuthShell({ width = 'max-w-md', children }: { width?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className={`w-full ${width}`}>
        <div className="mb-6 text-center">
          <p className="text-3xl">☀️</p>
          <p className="mt-1 text-sm font-semibold text-gray-900">Solar Farm Cloud Platform</p>
        </div>
        {children}
      </div>
    </div>
  )
}
