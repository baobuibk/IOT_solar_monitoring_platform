import { useCollection } from '../state/usePlatformData'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { isAllowed } from '../data/permissions'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { SeverityBadge } from '../components/ui/DomainBadges'
import { GuardedButton } from '../components/ui/GuardedButton'
import { PermissionNotice } from '../components/ui/EmptyState'
import { RuleBuilder } from '../components/config/RuleBuilder'

export function ConfigurationPage() {
  const { role } = useAuth()
  const [rules, setRules] = useCollection('alarmRules')
  const [ruleBuilderOpen, setRuleBuilderOpen] = useState(false)

  const canAccess = isAllowed(role, 'alarmrule.default.manage') || isAllowed(role, 'alarmrule.site.manage')
  if (!canAccess) return <PermissionNotice requiredRoles="Admin, Installer hoặc Site Technician" />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-ink-50">Rule Engine</h1>
          <p className="text-sm text-gray-500 dark:text-ink-400">
            Cấu hình alarm rule/KPI dẫn xuất bằng logic IF–THEN — không cần code, áp dụng mặc định toàn tenant hoặc riêng
            từng site.
          </p>
        </div>
        <GuardedButton permission="alarmrule.site.manage" onClick={() => setRuleBuilderOpen(true)}>
          + Tạo Rule
        </GuardedButton>
      </div>

      <div className="space-y-3">
        {rules.map((rule) => (
          <Card key={rule.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-gray-800 dark:text-ink-100">{rule.name}</p>
                <p className="mt-1 text-xs text-gray-400 dark:text-ink-500">
                  Áp dụng: {rule.appliesTo} · Phạm vi: {rule.scope === 'tenant_default' ? 'Mặc định toàn tenant' : 'Riêng cho site'}
                </p>
              </div>
              <SeverityBadge severity={rule.severity} />
            </div>
            <p className="mt-2 rounded-lg bg-gray-50 dark:bg-ink-950 p-2 font-mono text-xs text-gray-600 dark:text-ink-300">{rule.condition}</p>
            <div className="mt-2 flex gap-1.5">
              {rule.channels.map((c) => (
                <Badge key={c} color="gray">
                  {c}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <RuleBuilder open={ruleBuilderOpen} onClose={() => setRuleBuilderOpen(false)} onCreate={(r) => setRules((prev) => [r, ...prev])} />
    </div>
  )
}
