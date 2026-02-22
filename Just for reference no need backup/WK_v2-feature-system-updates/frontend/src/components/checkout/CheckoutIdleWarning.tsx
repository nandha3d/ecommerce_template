import { useState } from 'react'
import { useIdleTimer } from '../../hooks/useIdleTimer'

interface CheckoutIdleWarningProps {
    timeout?: number // Default 5 minutes
}

export const CheckoutIdleWarning = ({ timeout = 5 * 60 * 1000 }: CheckoutIdleWarningProps) => {
    const [showWarning, setShowWarning] = useState(false)

    const handleIdle = () => {
        setShowWarning(true)
    }

    const handleActive = () => {
        // Optional: Auto-dismiss on activity if desired, but usually manual dismissal is better for modals
    }

    const { resetTimer } = useIdleTimer({
        timeout,
        onIdle: handleIdle,
        onActive: handleActive,
    })

    if (!showWarning) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-xl max-w-sm w-full mx-4 border border-zinc-200 dark:border-zinc-700 animate-fade-in">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                    Are you still there?
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                    We noticed you haven't been active for a while. Your cart items are saved, but prices or availability might change.
                </p>
                <div className="flex justify-end">
                    <button
                        onClick={() => {
                            setShowWarning(false)
                            resetTimer()
                        }}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200"
                    >
                        I'm still here
                    </button>
                </div>
            </div>
        </div>
    )
}
