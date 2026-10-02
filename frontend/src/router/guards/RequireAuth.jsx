import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { selectIsAuthenticated } from '../../store/slices/authSlice'

const RequireAuth = ({ children }) => {
    const isAuthenticated = useSelector(selectIsAuthenticated)
    const location = useLocation()

    console.log('isAuthenticated: ', isAuthenticated);

    if (!isAuthenticated) {
        // Redirect to login page with return url
        return <Navigate to="/auth/login" state={{ from: location }} replace />
    }

    return children
}

export default RequireAuth