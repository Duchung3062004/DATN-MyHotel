import { Suspense } from "react"
import { Route, Routes, Navigate } from "react-router-dom"
import PublicRoutes from "./routers/PublicRoutes"
import AdminRoutes from "./routers/AdminRoutes"
import CustomerRoutes from "./routers/CustomerRoutes"
import StaffRoutes from "./routers/StaffRoutes"
import LoadingSpinner from "@components/ui/LoadingSpinner"
import UserLayout from "@layouts/UserLayout"
import AuthLayout from "@layouts/AuthLayout"
import RequireAuth from "./guards/RequireAuth"
import RequireRole from "./guards/RequireRole"
import Register from "@pages/auth/register"
import ForgotPassword from "@pages/auth/forgot-password"
import { ROUTES } from "@constants"
import AppLayout from "../layouts/AppLayout"
import NotFound from "../pages/misc/NotFound"
import ManageLogin from "../pages/auth/login/ManageLogin"
import GoogleOAuthSuccess from "../pages/auth/GoogleOAuthSuccess"
import { useSelector } from "react-redux"
import { selectIsAuthenticated, selectRole } from "@store/slices/authSlice"
import { ROLE_CODES } from "@constants"

const renderRoutes = (routes) =>
    routes.map(({ path, component, meta = {} }, index) => {
        const Component = component
        let element = <Component />

        if (meta.requiresAuth) {
            element = (
                <RequireAuth>
                    {meta.roles ? (
                        <RequireRole allowed={meta.roles}>{element}</RequireRole>
                    ) : element}
                </RequireAuth>
            )
        }

        return <Route key={index} path={path} element={element} />
    })

const AppRouter = () => {
    const isAuthenticated = useSelector(selectIsAuthenticated)
    const role = useSelector(selectRole)
    const normalizedRole = (role || '').toLowerCase()

    const getDefaultAuthedRedirect = () => {
        if (normalizedRole === ROLE_CODES.ADMIN) return ROUTES.ADMIN_DASHBOARD
        if (normalizedRole === ROLE_CODES.STAFF) return ROUTES.STAFF_DASHBOARD
        return ROUTES.HOME
    }

    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner />
            </div>
        }>
            <Routes>
                {/* Public + Customer routes with UserLayout */}
                <Route path="/" element={<UserLayout />}>
                    {renderRoutes(PublicRoutes)}
                    {renderRoutes(CustomerRoutes)}
                </Route>

                {/* Auth */}
                <Route path="/auth" element={<AuthLayout />}>
                    {/* login, register... */}
                    {/* /auth/login /auth/register */}
                    <Route
                        path="login"
                        element={
                            isAuthenticated ? (
                                <Navigate to={getDefaultAuthedRedirect()} replace />
                            ) : (
                                <ManageLogin />
                            )
                        }
                    />
                    <Route
                        path="register"
                        element={
                            isAuthenticated ? (
                                <Navigate to={getDefaultAuthedRedirect()} replace />
                            ) : (
                                <Register />
                            )
                        }
                    />

                    <Route
                        path="forgot-password"
                        element={
                            isAuthenticated ? (
                                <Navigate to={getDefaultAuthedRedirect()} replace />
                            ) : (
                                <ForgotPassword />
                            )
                        }
                    />
                    <Route path="success" element={<GoogleOAuthSuccess />} />
                </Route>


                {/* Protected App (Admin + Staff) */}
                <Route element={<AppLayout />}>
                    <Route path="admin" element={<Navigate to={ROUTES.ADMIN_DASHBOARD} replace />} />
                    {renderRoutes(AdminRoutes)}
                    {renderRoutes(StaffRoutes)}
                </Route>

                {/* Error pages */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    )
}

export default AppRouter
