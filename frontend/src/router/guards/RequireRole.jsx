import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { selectRole } from '../../store/slices/authSlice'

const RequireRole = ({ children, allowed = [] }) => {
    const userRole = useSelector(selectRole)

    console.log('userRole: ', userRole);

    // Check if user has any of the allowed roles
    const hasPermission = allowed.includes(userRole.toLowerCase())

    if (!hasPermission) {
        // If user has no roles or doesn't have required role, redirect to home
        return <Navigate to="/" replace />
    }

    // If user has multiple roles but active role is not in allowed roles,
    // redirect to the first allowed role's dashboard
    if (userRole && !hasPermission) {
        const firstAllowedRole = allowed[0]
        const roleRoutes = {
            admin: '/admin/dashboard',
            staff: '/staff/dashboard',
            customer: '/profile',
            guest: '/'
        }

        const redirectPath = roleRoutes[firstAllowedRole]
        if (redirectPath) {
            return <Navigate to={redirectPath} replace />
        }
    }

    return children
}

export default RequireRole