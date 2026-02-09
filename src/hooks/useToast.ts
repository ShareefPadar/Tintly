import { useState, useCallback } from 'react';

export function useToast() {
    const [message, setMessage] = useState<string | null>(null);

    const showToast = useCallback((text: string, duration = 2000) => {
        setMessage(text);
        setTimeout(() => setMessage(null), duration);
    }, []);

    return { message, showToast };
}
