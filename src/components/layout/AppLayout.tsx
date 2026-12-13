import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { MobileNav } from './MobileNav'

/** Main application shell: sidebar + top bar + content workspace. */
export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()

  // Close the mobile drawer whenever navigation happens.
  useEffect(() => {
    setDrawerOpen(false)
    // Scroll the workspace back to the top on route change.
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[272px]">
        <TopBar onOpenDrawer={() => setDrawerOpen(true)} />

        <main className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12">
          <div className="mx-auto w-full max-w-7xl animate-fade-up">
            <Outlet />
          </div>
        </main>

        <footer className="hidden border-t border-line px-8 py-4 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between text-[11px] text-ink-muted">
            <p>
              © {new Date().getFullYear()} TalkMora — Speak Freely. Connect Globally. · Foundation build
              with demo data
            </p>
            <p>UI foundation · No real calls, translation or authentication yet</p>
          </div>
        </footer>
      </div>

      <MobileNav />
    </div>
  )
}
