import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { LoginPage, PASSWORD_RECOVERY_ENABLED, RedirectIfAuthenticated, RequireAuth, ResetPasswordPage } from '@/features/auth'
import { DiagnosisPage } from '@/features/diagnosis'
import { PantryPage } from '@/features/pantry'
import { PlanPage, WeeklyPlanPage } from '@/features/plan'
import { ProfilePage } from '@/features/profile'
import { ProgressPage } from '@/features/progress'
import { RoutinePage } from '@/features/routine'
import { ROUTES } from '@/shared/config/routes'
import { HomeRedirect } from './guards/HomeRedirect'
import { AppShell } from './layouts/AppShell'
import { RootLayout } from './layouts/RootLayout'

const passwordRecoveryRoutes: RouteObject[] = PASSWORD_RECOVERY_ENABLED
    ? [{ path: ROUTES.resetPassword, element: <ResetPasswordPage /> }]
    : []

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
        {
            element: <RedirectIfAuthenticated />,
            children: [{ path: ROUTES.login, element: <LoginPage /> }],
        },
        ...passwordRecoveryRoutes,
        {
            element: <RequireAuth />,
            children: [
            { path: ROUTES.root, element: <HomeRedirect /> },
            {
                element: <AppShell />,
                children: [
                { path: ROUTES.plan, element: <PlanPage /> },
                { path: ROUTES.weeklyPlan, element: <WeeklyPlanPage /> },
                { path: ROUTES.pantry, element: <PantryPage /> },
                { path: ROUTES.diagnosis, element: <DiagnosisPage /> },
                { path: ROUTES.progress, element: <ProgressPage /> },
                { path: ROUTES.routine, element: <RoutinePage /> },
                { path: ROUTES.profile, element: <ProfilePage /> },
                ],
            },
            ],
        },
        { path: '*', element: <Navigate to={ROUTES.plan} replace /> },
        ],
    },
])
