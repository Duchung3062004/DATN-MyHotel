import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { selectRole } from '../../store/slices/authSlice'

const RequireRole = ({ children, allowed = [] }) => {
    const userRole = useSelector(selectRole)

    const hasPermission = allowed.includes(userRole?.toLowerCase())

    if (!hasPermission) {
        // If user has no roles or doesn't have required role, redirect to home
        return <Navigate to="/" replace />
    }

    return children
}

export default RequireRole
