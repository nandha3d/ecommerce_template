import { useAppDispatch, useAppSelector } from '../../hooks'
import { logout } from '../../store/slices/authSlice'
import { useIdleTimer } from '../../hooks/useIdleTimer'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export const AdminSessionManager = () => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { user } = useAppSelector((state) => state.auth)

    // 30 minutes in milliseconds
    const ADMIN_TIMEOUT = 30 * 60 * 1000

    const handleIdle = () => {
        // Double check if user is still admin before logging out
        if (user?.is_admin) {
            dispatch(logout())
            navigate('/login')
            toast.error('Session expired due to inactivity')
        }
    }

    useIdleTimer({
        timeout: ADMIN_TIMEOUT,
        onIdle: handleIdle,
    })

    // Only run this component logic if user is admin
    if (!user?.is_admin) return null

    return null
}
