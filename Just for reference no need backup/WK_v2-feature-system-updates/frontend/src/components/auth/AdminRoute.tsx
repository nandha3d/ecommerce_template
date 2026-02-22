import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../../hooks'

export default function AdminRoute() {
    const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth)
    const location = useLocation()

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    // Check if user is admin
    if (!user?.is_admin) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-stone-100">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Access Denied</h1>
                    <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
                    <a href="/" className="text-amber-600 hover:text-amber-700 font-medium">
                        Go to Homepage
                    </a>
                </div>
            </div>
        )
    }

    return <Outlet />
}
