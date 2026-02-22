import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../../hooks'
import { AdminSessionManager } from '../admin/AdminSessionManager'

export default function AdminProtectedRoute() {
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!user?.is_admin) {
    return <Navigate to="/" replace />
  }

  return (
    <>
      <AdminSessionManager />
      <Outlet />
    </>
  )
}
