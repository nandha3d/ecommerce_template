import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useIdleTimer } from '../../hooks/useIdleTimer';
import { Button } from '../ui/Button';
import { AlertTriangle, Clock } from 'lucide-react';

const CheckoutIdleWarning: React.FC = () => {
    const [showWarning, setShowWarning] = useState(false);

    // Timeout of 5 minutes (configurable via env)
    const timeout = Number(import.meta.env.VITE_CHECKOUT_IDLE_TIMEOUT_MS) || 5 * 60 * 1000;

    const { resetTimer } = useIdleTimer({
        timeout,
        onIdle: () => setShowWarning(true),
        onActive: () => {
            // If the user becomes active while the warning is shown, 
            // we could automatically hide it or just keep it until they click.
            // For checkout security, it's better to keep the modal until explicit interaction.
        }
    });

    if (!showWarning) return null;

    return createPortal(
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-border p-8 animate-in zoom-in-95 duration-300">
                <div className="flex flex-col items-center text-center gap-6">
                    <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center text-warning">
                        <Clock size={32} />
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-2xl font-extrabold text-foreground">Are you still there?</h2>
                        <p className="text-text-secondary leading-relaxed">
                            Your checkout session will expire soon due to inactivity.
                            Please click below to continue your purchase safely.
                        </p>
                    </div>

                    <Button
                        className="w-full py-6 text-lg font-bold shadow-lg shadow-primary/20"
                        onClick={() => {
                            setShowWarning(false);
                            resetTimer();
                        }}
                    >
                        I'm still here
                    </Button>

                    <div className="flex items-center gap-2 text-sm text-text-dim bg-secondary/50 px-4 py-2 rounded-full">
                        <AlertTriangle size={14} />
                        <span>Security measure for active checkouts</span>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CheckoutIdleWarning;
