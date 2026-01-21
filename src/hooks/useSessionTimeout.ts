import { useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface UseSessionTimeoutOptions {
    timeout?: number; // in milliseconds
    warningTime?: number; // show warning before timeout
    onTimeout: () => void;
    onWarning?: () => void;
}

/**
 * HIPAA Compliance: §164.312(a)(2)(iii) - Automatic Logoff
 * Implements automatic session timeout after period of inactivity
 */
export function useSessionTimeout({
    timeout = 15 * 60 * 1000, // 15 minutes default
    warningTime = 2 * 60 * 1000, // 2 minutes warning
    onTimeout,
    onWarning,
}: UseSessionTimeoutOptions) {
    const timeoutRef = useRef<NodeJS.Timeout>();
    const warningRef = useRef<NodeJS.Timeout>();
    const lastActivityRef = useRef<number>(Date.now());

    const clearTimers = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (warningRef.current) {
            clearTimeout(warningRef.current);
        }
    }, []);

    const resetTimer = useCallback(() => {
        clearTimers();
        lastActivityRef.current = Date.now();

        // Set warning timer
        if (onWarning && warningTime > 0) {
            warningRef.current = setTimeout(() => {
                onWarning();
                toast.warning('Your session will expire soon due to inactivity', {
                    description: 'Please move your mouse or press a key to stay logged in.',
                    duration: warningTime,
                });
            }, timeout - warningTime);
        }

        // Set timeout timer
        timeoutRef.current = setTimeout(() => {
            onTimeout();
        }, timeout);
    }, [timeout, warningTime, onTimeout, onWarning, clearTimers]);

    useEffect(() => {
        // Activity events to track
        const events = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click',
        ];

        // Throttle activity tracking to avoid excessive resets
        let throttleTimer: NodeJS.Timeout;
        const handleActivity = () => {
            if (throttleTimer) return;

            throttleTimer = setTimeout(() => {
                resetTimer();
                throttleTimer = null as any;
            }, 1000); // Throttle to once per second
        };

        // Add event listeners
        events.forEach((event) => {
            window.addEventListener(event, handleActivity);
        });

        // Start initial timer
        resetTimer();

        // Cleanup
        return () => {
            events.forEach((event) => {
                window.removeEventListener(event, handleActivity);
            });
            clearTimers();
            if (throttleTimer) {
                clearTimeout(throttleTimer);
            }
        };
    }, [resetTimer, clearTimers]);

    return {
        resetTimer,
        clearTimers,
        getLastActivity: () => lastActivityRef.current,
    };
}
