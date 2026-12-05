import { useRef, useCallback } from 'react';

const requestCache = new Map();

const useFetchWithDeduplication = () => {
    const abortControllersRef = useRef(new Map());

    const clearCache = useCallback((key) => {
        if (key) {
            requestCache.delete(key);
            const controller = abortControllersRef.current.get(key);
            if (controller) {
                controller.abort();
                abortControllersRef.current.delete(key);
            }
        } else {
            requestCache.clear();
            abortControllersRef.current.forEach(controller => controller.abort());
            abortControllersRef.current.clear();
        }
    }, []);

    const fetchWithDeduplication = useCallback(async (key, fetchFn, options = {}) => {
        const { 
            cacheDuration = 60000, 
            retries = 0, 
            retryDelay = 1000,
            signal: externalSignal 
        } = options;

        if (requestCache.has(key)) {
            const cached = requestCache.get(key);
            if (Date.now() - cached.timestamp < cacheDuration) {
                return cached.data;
            }
        }

        const existingController = abortControllersRef.current.get(key);
        if (existingController) {
            existingController.abort();
        }

        const controller = new AbortController();
        abortControllersRef.current.set(key, controller);

        const signal = externalSignal || controller.signal;

        let lastError;
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                if (signal.aborted) {
                    throw new DOMException('Aborted', 'AbortError');
                }

                const data = await fetchFn(signal);
                
                requestCache.set(key, {
                    data,
                    timestamp: Date.now()
                });
                
                abortControllersRef.current.delete(key);
                return data;
            } catch (error) {
                lastError = error;
                if (attempt < retries && !signal.aborted) {
                    await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
                }
            }
        }

        abortControllersRef.current.delete(key);
        throw lastError;
    }, []);

    const prefetch = useCallback((key, fetchFn) => {
        if (!requestCache.has(key)) {
            fetchFn().then(data => {
                requestCache.set(key, { data, timestamp: Date.now() });
            }).catch(() => {});
        }
    }, []);

    return {
        fetch: fetchWithDeduplication,
        clearCache,
        prefetch
    };
};

export default useFetchWithDeduplication;