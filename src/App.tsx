import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

/** Deploy base ('/' locally, '/talkmora' on GitHub Pages). */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
import { ThemeProvider } from './lib/theme'
import { AuthProvider } from './lib/auth'
import { AppShell } from './components/layout/AppShell'
import { RequireAuth, RequireGuest } from './components/RequireAuth'
import { ToastHost } from './components/ui/Toast'
import { Chats } from './pages/Chats'
import { Translation } from './pages/Translation'
import { Voice } from './pages/Voice'
import { Calls } from './pages/Calls'
import { Contacts } from './pages/Contacts'
import { Groups } from './pages/Groups'
import { Settings } from './pages/Settings'
import { Login } from './pages/auth/Login'
import { Register } from './pages/auth/Register'
import { ForgotPassword } from './pages/auth/ForgotPassword'
import { ResetPassword } from './pages/auth/ResetPassword'
import { IdentityVerification } from './pages/IdentityVerification'
import { AdminVerificationSettings } from './pages/AdminVerificationSettings'
import { AdminPanel } from './pages/AdminPanel'
import { RequireIdentityApproval } from './components/RequireIdentityApproval'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter basename={basename}>
          <Routes>
            {/* Public auth screens */}
            <Route
              path="login"
              element={
                <RequireGuest>
                  <Login />
                </RequireGuest>
              }
            />
            <Route
              path="register"
              element={
                <RequireGuest>
                  <Register />
                </RequireGuest>
              }
            />
            <Route
              path="forgot-password"
              element={
                <RequireGuest>
                  <ForgotPassword />
                </RequireGuest>
              }
            />
            <Route path="reset-password" element={<ResetPassword />} />

            {/* Protected application */}
            <Route
              element={
                <RequireAuth>
                  <RequireIdentityApproval><AppShell /></RequireIdentityApproval>
                </RequireAuth>
              }
            >
              <Route index element={<Chats />} />
              <Route path="translation" element={<Translation />} />
              <Route path="voice" element={<Voice />} />
              <Route path="calls" element={<Calls />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="groups" element={<Groups />} />
              <Route path="settings" element={<Settings />} />
              <Route path="identity-verification" element={<IdentityVerification />} />
              <Route path="admin" element={<AdminPanel />} />
              <Route path="admin/verification" element={<AdminVerificationSettings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
          <ToastHost />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
