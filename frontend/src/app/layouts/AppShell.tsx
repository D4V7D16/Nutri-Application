import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import type { AppRoute } from '@/shared/config/routes'
import { BottomNav, Sidebar } from '@/shared/layout'

export function AppShell() {
    const { pathname } = useLocation()
    const navigate = useNavigate()

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }, [pathname])

    const goTo = (path: AppRoute) => void navigate(path)

    return (
        <>
        <div className="layout">
            <Sidebar activePath={pathname} onNavigate={goTo} />
            <main className="main">
            <Outlet />
            </main>
        </div>
        <BottomNav activePath={pathname} onNavigate={goTo} />
        </>
    )
}
