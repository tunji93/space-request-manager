import { Outlet } from 'react-router-dom'

import { AppHeader } from '../components/AppHeader'
import { AppNavigation } from '../components/AppNavigation'
import { AppFooter } from '../components/AppFooter'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only
          focus:bg-nhs-yellow focus:p-4
          focus:font-bold focus:text-nhs-text"
      >
        Skip to main content
      </a>

      <AppHeader />

      <AppNavigation />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1
          px-4 py-8 sm:px-6 lg:px-8"
      >
        <Outlet />
      </main>

      <AppFooter />
    </div>
  )
}