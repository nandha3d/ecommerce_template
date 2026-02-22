import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Lock } from 'lucide-react'

// Schema
const reAuthSchema = z.object({
    password: z.string().min(1, 'Password is required'),
})

type ReAuthFormInputs = z.infer<typeof reAuthSchema>

interface ReAuthModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: (password: string) => Promise<void>
    title?: string
    description?: string
    isLoading?: boolean
}

export const ReAuthModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Security Verification',
    description = 'Please enter your password to confirm this action.',
    isLoading = false,
}: ReAuthModalProps) => {
    const [error, setError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ReAuthFormInputs>({
        resolver: zodResolver(reAuthSchema),
    })

    // Close handler to reset form
    const handleClose = () => {
        reset()
        setError(null)
        onClose()
    }

    const onSubmit = async (data: ReAuthFormInputs) => {
        setError(null)
        try {
            await onConfirm(data.password)
            handleClose()
        } catch (err) {
            // Error handling should be done by parent or passed here
            // But we can display generic errors if parent throws
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError('Verification failed')
            }
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={handleClose}
            />

            {/* Modal */}
            <div className="relative bg-white dark:bg-zinc-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-scale-up border border-zinc-200 dark:border-zinc-700">
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400">
                        <Lock size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 text-center">
                        {title}
                    </h2>
                    <p className="text-zinc-500 dark:text-zinc-400 text-center mt-2 text-sm">
                        {description}
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            {...register('password')}
                            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            placeholder="Enter your password"
                            autoFocus
                        />
                        {errors.password && (
                            <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                        )}
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-md">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 px-4 py-2 border border-zinc-300 dark:border-zinc-600 rounded-md text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 font-medium transition-colors"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Verifying...' : 'Confirm'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
