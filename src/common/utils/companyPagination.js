import { useCallback, useEffect, useRef, useState } from 'react';

export const COMPANY_SETTINGS_UPDATED_EVENT = 'company:settings-updated';
export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Parses a positive integer page size from any raw config value.
 */
export const parseCompanyPageSize = (raw) => {
    if (raw === null || raw === undefined || raw === '') return null;
    const parsed = parseInt(String(raw).trim(), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

/**
 * Returns true when executing on an Admin portal route (/admin/*).
 */
export const isAdminPortalPath = () => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.startsWith('/admin');
};

/**
 * Resolves the default table page size from Admin Company Master (`client_company_master.pagesize`)
 * cached in localStorage (`client_company` / `company`), or falls back cleanly.
 */
export const getStoredCompanyPageSize = (fallback = 10, companyOverride = null) => {
    const safeFallback = parseCompanyPageSize(fallback) || 10;

    if (companyOverride && typeof companyOverride === 'object') {
        const direct = parseCompanyPageSize(
            companyOverride.pagesize ?? companyOverride.pageSize ?? companyOverride.page_size
        );
        if (direct) return direct;
    }

    if (typeof window === 'undefined') return safeFallback;

    try {
        const raw = window.localStorage.getItem('client_company') || window.localStorage.getItem('company');
        if (raw) {
            const parsed = JSON.parse(raw);
            const storedSize = parseCompanyPageSize(
                parsed?.pagesize ?? parsed?.pageSize ?? parsed?.page_size
            );
            if (storedSize) return storedSize;
        }
    } catch (_) {}

    return safeFallback;
};

/**
 * Broadcasts refreshed company settings so mounted tables adopt updated Company Master defaults.
 */
export const notifyCompanySettingsUpdated = (company = null) => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(COMPANY_SETTINGS_UPDATED_EVENT, { detail: company }));
};

/**
 * Reactive page-size hook backed by Company Master `pagesize`.
 * Respects manual user changes via the table's Rows dropdown while syncing automatically
 * if `/api/v1/client-company/me` refreshes company settings after mount.
 */
export const useCompanyPageSize = (fallback = 10, options = {}) => {
    const { useCompanyDefault = true } = options;
    const shouldUseCompany = useCompanyDefault && !isAdminPortalPath();

    const [pageSize, setPageSizeState] = useState(() =>
        shouldUseCompany ? getStoredCompanyPageSize(fallback) : (parseCompanyPageSize(fallback) || 10)
    );
    const userOverriddenRef = useRef(false);

    const setPageSize = useCallback((nextValue) => {
        userOverriddenRef.current = true;
        setPageSizeState((prev) => {
            const resolved = typeof nextValue === 'function' ? nextValue(prev) : nextValue;
            const parsed = parseCompanyPageSize(resolved);
            return parsed || prev;
        });
    }, []);

    useEffect(() => {
        if (!shouldUseCompany || typeof window === 'undefined') return undefined;

        const syncFromCompany = (companyOverride = null) => {
            if (userOverriddenRef.current) return;
            const nextSize = getStoredCompanyPageSize(fallback, companyOverride);
            setPageSizeState((prev) => (nextSize && prev !== nextSize ? nextSize : prev));
        };

        const handleCompanyEvent = (event) => syncFromCompany(event?.detail || null);
        const handleStorage = (event) => {
            if (!event || event.key === 'client_company' || event.key === 'company' || event.key === null) {
                syncFromCompany(null);
            }
        };

        window.addEventListener(COMPANY_SETTINGS_UPDATED_EVENT, handleCompanyEvent);
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener(COMPANY_SETTINGS_UPDATED_EVENT, handleCompanyEvent);
            window.removeEventListener('storage', handleStorage);
        };
    }, [fallback, shouldUseCompany]);

    return [pageSize, setPageSize];
};
