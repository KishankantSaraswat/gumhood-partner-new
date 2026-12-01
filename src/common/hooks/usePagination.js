import { useState, useEffect, useCallback, useRef } from 'react';
import {
    COMPANY_SETTINGS_UPDATED_EVENT,
    getStoredCompanyPageSize,
    isAdminPortalPath,
    parseCompanyPageSize
} from '../utils/companyPagination';

/**
 * usePagination Hook for client & server data tables.
 * Automatically honors Admin Company Master `pagesize` on client portal routes
 * when available, unless manually overridden via handleRowsPerPageChange / setRowsPerPage.
 *
 * @param {Object} options
 * @param {number} [options.initialPage=1]
 * @param {number} [options.initialRowsPerPage=50]
 * @param {boolean} [options.useCompanyDefault=true]
 */
export const usePagination = (options = {}) => {
    const fallbackRows = options.initialRowsPerPage || 50;
    const shouldUseCompany = options.useCompanyDefault !== false && !isAdminPortalPath();

    const [currentPage, setCurrentPage] = useState(options.initialPage || 1);
    const [rowsPerPage, setRowsPerPageState] = useState(() =>
        shouldUseCompany ? getStoredCompanyPageSize(fallbackRows) : fallbackRows
    );
    const userOverriddenRef = useRef(false);

    const setRowsPerPage = useCallback((nextValue) => {
        userOverriddenRef.current = true;
        setRowsPerPageState((prev) => {
            const resolved = typeof nextValue === 'function' ? nextValue(prev) : nextValue;
            return parseCompanyPageSize(resolved) || prev;
        });
    }, []);

    useEffect(() => {
        if (!shouldUseCompany || typeof window === 'undefined') return undefined;

        const syncFromCompany = (companyOverride = null) => {
            if (userOverriddenRef.current) return;
            const nextSize = getStoredCompanyPageSize(fallbackRows, companyOverride);
            setRowsPerPageState((prev) => {
                if (nextSize && prev !== nextSize) {
                    setCurrentPage(1);
                    return nextSize;
                }
                return prev;
            });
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
    }, [fallbackRows, shouldUseCompany]);

    const handlePageChange = useCallback((newPage) => {
        if (newPage >= 1) {
            setCurrentPage(newPage);
        }
    }, []);

    const handleRowsPerPageChange = useCallback((newRowsPerPage) => {
        userOverriddenRef.current = true;
        const parsed = parseCompanyPageSize(newRowsPerPage);
        if (parsed) setRowsPerPageState(parsed);
        setCurrentPage(1); // Reset to page 1 on limit change
    }, []);

    const resetPagination = useCallback(() => {
        setCurrentPage(1);
    }, []);

    return {
        currentPage,
        rowsPerPage,
        setCurrentPage,
        setRowsPerPage,
        handlePageChange,
        handleRowsPerPageChange,
        resetPagination
    };
};

export default usePagination;
