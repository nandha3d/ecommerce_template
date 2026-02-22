import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Lock, X, ShieldCheck, Loader2 } from 'lucide-react';

const reAuthSchema = z.object({
    password: z.string().min(1, 'Password is required'),
});

type ReAuthFormData = z.infer<typeof reAuthSchema>;

interface ReAuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (password: string) => Promise<void>;
    title?: string;
    description?: string;
    isLoading?: boolean;
}

export const ReAuthModal: React.FC<ReAuthModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Security Verification',
    description = 'For your security, please confirm your password to continue with this sensitive action.',
    isLoading = false
}) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<ReAuthFormData>({
        resolver: zodResolver(reAuthSchema)
    });

    const onSubmit = async (data: ReAuthFormData) => {
        try {
            await onConfirm(data.password);
            reset();
            onClose();
        } catch (error) {
            // Error should be handled by the caller or displayed in an global toast
        }
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={title}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="flex flex-col items-center text-center gap-4 mb-2">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        <ShieldCheck size={24} />
                    </div>
                    <p className="text-text-secondary text-sm leading-relaxed">
                        {description}
                    </p>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-dim ml-1">
                        Your Password
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" size={18} />
                        <input
                            type="password"
                            {...register('password')}
                            className={`input pl-12 w-full h-14 bg-secondary/30 border-2 focus:ring-0 ${errors.password ? 'border-error/50 bg-error/5' : 'border-border focus:border-primary/50'
                                }`}
                            placeholder="Enter your current password"
                            autoFocus
                        />
                    </div>
                    {errors.password && (
                        <span className="text-error text-xs font-semibold ml-1 animate-in fade-in slide-in-from-top-1">
                            {errors.password.message}
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-3 py-2">
                    <Button
                        type="submit"
                        className="w-full py-4 font-bold"
                        isLoading={isLoading}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Verifying...' : 'Confirm Identity'}
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        className="w-full py-4 font-bold bg-transparent border-transparent hover:bg-secondary/50"
                        onClick={handleClose}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
