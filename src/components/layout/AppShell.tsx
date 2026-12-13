import { Outlet } from 'react-router-dom'
import { BrandLogo } from '../Brand'
import { Sidebar } from './Sidebar'
import { MobileTabs } from './MobileTabs'
import { UserControls } from './UserControls'

/**
 * Application shell: left sidebar (desktop) + content + mobile top/bottom bars.
 * Each page provides its own panel layout inside the content area.
 */
export function AppShell() {
  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />

      <div className="flex min-h-screen flex-col md:pl-[76px] lg:pl-[220px]">
        {/* Mobile top bar */}
        <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
          <BrandLogo showTagline={false} />
          <UserControls />
        </header>

        <main className="flex-1 pb-16 md:pb-0">
          <Outlet />
        </main>

        <MobileTabs />
      </div>
    </div>
  )
}
