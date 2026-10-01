import { ConnectedMonitoringPage } from './pages/ConnectedMonitoringPage'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppShell } from './components/layout/AppShell'
import { LoginPage } from './pages/LoginPage'
import { SignUpPage } from './pages/SignUpPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { DashboardPage } from './pages/DashboardPage'
import { FleetMapPage } from './pages/FleetMapPage'
import { SitesPage } from './pages/SitesPage'
import { SiteDetailPage } from './pages/SiteDetailPage'
import { AlarmsPage } from './pages/AlarmsPage'
import { AlarmLogPage } from './pages/AlarmLogPage'
import { AlarmConfigPage } from './pages/AlarmConfigPage'
import { AlarmSnoozePage } from './pages/AlarmSnoozePage'
import { AlarmSubscriptionPage } from './pages/AlarmSubscriptionPage'
import { ReportsPage } from './pages/ReportsPage'
import { GeneralReportsPage } from './pages/GeneralReportsPage'
import { DataExportPage } from './pages/DataExportPage'
import { ChartingToolPage } from './pages/ChartingToolPage'
import { BudgetPage } from './pages/BudgetPage'
import { InvestorViewPage } from './pages/InvestorViewPage'
import { ModelRegistryPage } from './pages/ModelRegistryPage'
import { ConfigurationPage } from './pages/ConfigurationPage'
import { UsersPage } from './pages/UsersPage'
import { AboutPage } from './pages/AboutPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/dashboard" element={<AppShell><DashboardPage /></AppShell>} />
          <Route path="/connected-monitoring" element={<AppShell><ConnectedMonitoringPage /></AppShell>} />
          <Route path="/fleet-map" element={<AppShell><FleetMapPage /></AppShell>} />
          <Route path="/sites" element={<AppShell><SitesPage /></AppShell>} />
          <Route path="/sites/:siteId" element={<AppShell><SiteDetailPage /></AppShell>} />
          <Route path="/alarms" element={<AppShell><AlarmsPage /></AppShell>} />
          <Route path="/alarms/log" element={<AppShell><AlarmLogPage /></AppShell>} />
          <Route path="/alarms/config" element={<AppShell><AlarmConfigPage /></AppShell>} />
          <Route path="/alarms/snooze" element={<AppShell><AlarmSnoozePage /></AppShell>} />
          <Route path="/alarms/subscriptions" element={<AppShell><AlarmSubscriptionPage /></AppShell>} />
          <Route path="/reports" element={<AppShell><ReportsPage /></AppShell>} />
          <Route path="/reports/general" element={<AppShell><GeneralReportsPage /></AppShell>} />
          <Route path="/data-export" element={<AppShell><DataExportPage /></AppShell>} />
          <Route path="/charting-tool" element={<AppShell><ChartingToolPage /></AppShell>} />
          <Route path="/budget/:type" element={<AppShell><BudgetPage /></AppShell>} />
          <Route path="/investor-view" element={<AppShell><InvestorViewPage /></AppShell>} />
          <Route path="/model-registry" element={<AppShell><ModelRegistryPage /></AppShell>} />
          <Route path="/configuration" element={<AppShell><ConfigurationPage /></AppShell>} />
          <Route path="/users" element={<AppShell><UsersPage /></AppShell>} />
          <Route path="/about" element={<AppShell><AboutPage /></AppShell>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
