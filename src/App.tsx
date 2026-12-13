import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { AppShell } from './components/layout/AppShell'
import { ToastHost } from './components/ui/Toast'
import { Chats } from './pages/Chats'
import { Translation } from './pages/Translation'
import { Voice } from './pages/Voice'
import { Calls } from './pages/Calls'
import { Contacts } from './pages/Contacts'
import { Groups } from './pages/Groups'
import { Settings } from './pages/Settings'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Chats />} />
            <Route path="translation" element={<Translation />} />
            <Route path="voice" element={<Voice />} />
            <Route path="calls" element={<Calls />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="groups" element={<Groups />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        <ToastHost />
      </BrowserRouter>
    </ThemeProvider>
  )
}
