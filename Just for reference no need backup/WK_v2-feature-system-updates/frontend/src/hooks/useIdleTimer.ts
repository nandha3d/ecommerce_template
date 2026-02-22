import { useState, useEffect, useRef, useCallback } from 'react'

interface UseIdleTimerProps {
    timeout: number
    onIdle?: () => void
    onActive?: () => void
    debounce?: number
}

interface UseIdleTimerReturn {
    isIdle: boolean
    resetTimer: () => void
    lastActive: number
}

export const useIdleTimer = ({
    timeout,
    onIdle,
    onActive,
    debounce = 500,
}: UseIdleTimerProps): UseIdleTimerReturn => {
    const [isIdle, setIsIdle] = useState(false)
    const [lastActive, setLastActive] = useState(Date.now())

    // Use refs to keep track of state inside callbacks without triggering re-renders
    const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isIdleRef = useRef(false)
    const lastActiveRef = useRef(Date.now())

    // Debounce for activity handlers to avoid performance issues
    const lastActivityTime = useRef(Date.now())

    const handleIdle = useCallback(() => {
        isIdleRef.current = true
        setIsIdle(true)
        if (onIdle) onIdle()
    }, [onIdle])

    const startTimer = useCallback(() => {
        if (timeoutId.current) clearTimeout(timeoutId.current)
        timeoutId.current = setTimeout(handleIdle, timeout)
    }, [timeout, handleIdle])

    const resetTimer = useCallback(() => {
        const now = Date.now()

        // Simple throttling
        if (now - lastActivityTime.current < debounce) return

        lastActivityTime.current = now
        lastActiveRef.current = now
        setLastActive(now)

        if (isIdleRef.current) {
            isIdleRef.current = false
            setIsIdle(false)
            if (onActive) onActive()
        }

        startTimer()
    }, [debounce, onActive, startTimer])

    useEffect(() => {
        const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart']

        // Passive event listeners for better performance
        const options = { passive: true }

        events.forEach(event => {
            document.addEventListener(event, resetTimer, options)
        })

        startTimer()

        return () => {
            events.forEach(event => {
                document.removeEventListener(event, resetTimer)
            })
            if (timeoutId.current) clearTimeout(timeoutId.current)
        }
    }, [resetTimer, startTimer])

    return {
        isIdle,
        resetTimer,
        lastActive
    }
}
