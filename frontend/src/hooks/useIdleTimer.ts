import { useEffect, useRef, useCallback } from 'react';

interface UseIdleTimerOptions {
    timeout: number;
    onIdle: () => void;
    onActive?: () => void;
}

export const useIdleTimer = ({ timeout, onIdle, onActive }: UseIdleTimerOptions) => {
    const timerRef = useRef<number | null>(null);

    const resetTimer = useCallback(() => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        if (onActive) {
            onActive();
        }

        timerRef.current = window.setTimeout(onIdle, timeout);
    }, [onIdle, timeout, onActive]);

    useEffect(() => {
        const events = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click'
        ];

        const handleActivity = () => {
            resetTimer();
        };

        events.forEach(event => window.addEventListener(event, handleActivity));

        // Start the timer
        timerRef.current = window.setTimeout(onIdle, timeout);

        return () => {
            events.forEach(event => window.removeEventListener(event, handleActivity));
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, [resetTimer, onIdle, timeout]);

    return { resetTimer };
};
