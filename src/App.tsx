import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { AppLayout } from './components/layout/AppLayout'
import { Dashboard } from './pages/Dashboard'
import { Messages } from './pages/Messages'
import { Translation } from './pages/Translation'
import { VoiceTranslation } from './pages/VoiceTranslation'
import { LiveConversation } from './pages/LiveConversation'
import { Calls } from './pages/Calls'
import { Contacts } from './pages/Contacts'
import { Groups } from './pages/Groups'
import { MediaFiles } from './pages/MediaFiles'
import { Settings } from './pages/Settings'
import { Profile } from './pages/Profile'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="messages" element={<Messages />} />
            <Route path="translation" element={<Translation />} />
            <Route path="voice-translation" element={<VoiceTranslation />} />
            <Route path="live" element={<LiveConversation />} />
            <Route path="calls" element={<Calls />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="groups" element={<Groups />} />
            <Route path="media" element={<MediaFiles />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
