import { useState, useEffect, useMemo, useCallback } from 'react';
import { formatDateTimeDDMMYYYY, useCompanyPageSize } from '@/common';
import api from '@/common/utils/api';

/**
 * Filter Tab definitions for Transactions
 */
export const TRANSACTION_TABS = [
    { id: 'all', label: 'All Transactions' },
    { id: 'credit', label: 'Credits (Inflow)' },
    { id: 'debit', label: 'Debits (Payouts)' },
    { id: 'completed', label: 'Completed' },
    { id: 'pending', label: 'Pending' }
];

export const TRANSACTION_PERIODS = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'this_week', label: 'This Week' },
    { id: 'this_month', label: 'This Month' },
    { id: 'last_month', label: 'Last Month' }
];

const getIstDateParts = (input = new Date()) => {
    const str = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date(input));
    const [year, month, day] = str.split('-').map(Number);
    return { year, month, day, iso: str };
};

const toIsoDate = (year, month, day) => {
    const d = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
};

/**
 * Safe Transaction Object Normalizer
 */
export const normalizeTransaction = (t) => {
    if (!t) return null;
    const amountVal = typeof t.amount === 'number' ? t.amount : parseFloat(t.amount) || 0;
    const typeVal = (t.type || '').toLowerCase() === 'debit' ? 'Debit' : 'Credit';
    const txnId = String(t._id || t.id || t.transaction_id || `txn_${Date.now()}`);
    const razorpayOrderId = String(t.razorpayOrderId || t.orderId || t.paymentId || '').trim();

    let displayRef = '';
    if (razorpayOrderId) {
        displayRef = razorpayOrderId;
    } else if (/^\d+$/.test(txnId)) {
        displayRef = `TXN-${txnId.padStart(4, '0')}`;
    } else {
        displayRef = txnId.length > 16 ? txnId.slice(0, 16) : txnId;
    }

    return {
        id: txnId,
        rawId: t._id || t.id || '',
        amount: Math.abs(amountVal),
        type: typeVal,
        reason: t.reason || t.description || (typeVal === 'Credit' ? 'Member Enrollment Record' : 'Payout Settlement'),
        razorpayOrderId,
        displayRef,
        status: t.status || 'Completed',
        createdAt: t.createdAt || t.date || new Date().toISOString(),
        paymentMode: t.paymentMode || t.mode || (razorpayOrderId ? 'Online / Razorpay' : 'Direct Transfer'),
        metadata: t.metadata || {},
        user: t.user || t.userId || null,
        gymId: t.gymId || t.gym_id || null
    };
};

/**
 * Custom Hook: useClientTransactionLogic
 * Strictly manages live transaction records from backend without fabricated mock items.
 */
export const useClientTransactionLogic = ({ gym } = {}) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    // Filter, Search, Sort, and Pagination States
    const [activeTab, setActiveTab] = useState('all');
    const [periodFilter, setPeriodFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState('createdAt');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSizeState] = useCompanyPageSize(10);

    // Modals
    const [selectedTxn, setSelectedTxn] = useState(null);
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    // Fetch transactions strictly from real backend
    const fetchTransactions = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            setError(null);

            const res = await api.get('/gymdb/api/transactions');
            if (res && res.success && Array.isArray(res.data)) {
                const normalized = res.data.map(normalizeTransaction).filter(Boolean);
                setTransactions(normalized);
            } else if (Array.isArray(res?.data?.transactions)) {
                const normalized = res.data.transactions.map(normalizeTransaction).filter(Boolean);
                setTransactions(normalized);
            } else if (Array.isArray(res)) {
                const normalized = res.map(normalizeTransaction).filter(Boolean);
                setTransactions(normalized);
            } else {
                setTransactions([]);
            }
        } catch (err) {
            console.error('Error fetching transactions:', err);
            setError(err?.message || 'Unable to retrieve transaction history. Please try again.');
            setTransactions([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions, gym?.id]);

    // Financial KPI Calculations
    const kpiStats = useMemo(() => {
        let totalCredit = 0;
        let totalDebit = 0;
        let creditCount = 0;
        let debitCount = 0;
        let completedCount = 0;
        let pendingCount = 0;

        transactions.forEach((t) => {
            if (t.type === 'Credit') {
                totalCredit += t.amount;
                creditCount += 1;
            } else {
                totalDebit += t.amount;
                debitCount += 1;
            }

            const statusLower = (t.status || '').toLowerCase();
            if (statusLower === 'completed' || statusLower === 'success') {
                completedCount += 1;
            } else {
                pendingCount += 1;
            }
        });

        const netBalance = totalCredit - totalDebit;

        return {
            netBalance,
            totalCredit,
            totalDebit,
            creditCount,
            debitCount,
            totalCount: transactions.length,
            completedCount,
            pendingCount
        };
    }, [transactions]);

    // Period date boundaries in IST
    const periodBounds = useMemo(() => {
        if (periodFilter === 'all') return null;
        const { year, month, day, iso: todayIso } = getIstDateParts();

        if (periodFilter === 'today') {
            return { startIso: todayIso, endIso: todayIso };
        }
        if (periodFilter === 'this_week') {
            return { startIso: toIsoDate(year, month, day - 6), endIso: todayIso };
        }
        if (periodFilter === 'this_month') {
            return { startIso: toIsoDate(year, month, 1), endIso: todayIso };
        }
        if (periodFilter === 'last_month') {
            return {
                startIso: toIsoDate(year, month - 1, 1),
                endIso: toIsoDate(year, month, 0)
            };
        }
        return null;
    }, [periodFilter]);

    const handleSort = useCallback(
        (key) => {
            if (sortKey === key) {
                setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
            } else {
                setSortKey(key);
                setSortDirection(key === 'reason' || key === 'status' ? 'asc' : 'desc');
            }
        },
        [sortKey]
    );

    const setPageSize = useCallback((nextSize) => {
        setPageSizeState(Number(nextSize) || 10);
        setCurrentPage(1);
    }, []);

    const handleResetFilters = useCallback(() => {
        setActiveTab('all');
        setPeriodFilter('all');
        setSearchTerm('');
    }, []);

    // Filtered and Sorted Transaction list
    const filteredTransactions = useMemo(() => {
        return transactions
            .filter((t) => {
                // Tab filter
                const statusLower = (t.status || '').toLowerCase();
                const isCompleted = statusLower === 'completed' || statusLower === 'success';
                if (activeTab === 'credit' && t.type !== 'Credit') return false;
                if (activeTab === 'debit' && t.type !== 'Debit') return false;
                if (activeTab === 'completed' && !isCompleted) return false;
                if (activeTab === 'pending' && isCompleted) return false;

                // Period filter
                if (periodBounds) {
                    const { iso: txnIso } = getIstDateParts(t.createdAt);
                    if (txnIso < periodBounds.startIso || txnIso > periodBounds.endIso) {
                        return false;
                    }
                }

                // Search query filter
                if (searchTerm.trim()) {
                    const q = searchTerm.toLowerCase().trim();
                    const reasonMatch = (t.reason || '').toLowerCase().includes(q);
                    const orderMatch = (t.razorpayOrderId || '').toLowerCase().includes(q);
                    const refMatch = (t.displayRef || '').toLowerCase().includes(q);
                    const idMatch = (t.id || '').toLowerCase().includes(q);
                    const amountMatch = t.amount.toString().includes(q);
                    const statusMatch = statusLower.includes(q);
                    const modeMatch = (t.paymentMode || '').toLowerCase().includes(q);
                    if (!reasonMatch && !orderMatch && !refMatch && !idMatch && !amountMatch && !statusMatch && !modeMatch) {
                        return false;
                    }
                }

                return true;
            })
            .sort((a, b) => {
                const dir = sortDirection === 'asc' ? 1 : -1;
                if (sortKey === 'amount') {
                    return (a.amount - b.amount) * dir;
                }
                if (sortKey === 'reason') {
                    return String(a.reason || '').localeCompare(String(b.reason || '')) * dir;
                }
                if (sortKey === 'status') {
                    return String(a.status || '').localeCompare(String(b.status || '')) * dir;
                }
                const dateA = new Date(a.createdAt).getTime() || 0;
                const dateB = new Date(b.createdAt).getTime() || 0;
                return (dateA - dateB) * dir;
            });
    }, [transactions, activeTab, periodBounds, searchTerm, sortKey, sortDirection]);

    // Pagination slice
    const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
    const paginatedTransactions = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredTransactions.slice(startIndex, startIndex + pageSize);
    }, [filteredTransactions, currentPage, pageSize]);

    // Reset pagination on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, periodFilter, searchTerm, sortKey, sortDirection]);

    // Copy ID helper
    const handleCopyId = (id) => {
        if (!id) return;
        navigator.clipboard?.writeText(String(id));
        setCopiedId(String(id));
        setTimeout(() => setCopiedId(null), 2000);
    };

    // CSV Export
    const handleExportCSV = () => {
        if (!filteredTransactions.length) return;

        const headers = ['Date', 'Transaction ID', 'Reference / Order ID', 'Type', 'Reason', 'Payment Mode', 'Status', 'Amount (INR)'];
        const rows = filteredTransactions.map((t) => [
            `"${formatDateTimeDDMMYYYY(t.createdAt)}"`,
            `"${t.id}"`,
            `"${t.displayRef || '-'}"`,
            `"${t.type}"`,
            `"${(t.reason || '').replace(/"/g, '""')}"`,
            `"${t.paymentMode || 'Online'}"`,
            `"${t.status}"`,
            t.amount
        ]);

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `Transaction_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return {
        transactions,
        loading,
        refreshing,
        error,
        kpiStats,
        filteredTransactions,
        paginatedTransactions,
        activeTab,
        setActiveTab,
        periodFilter,
        setPeriodFilter,
        searchTerm,
        setSearchTerm,
        sortKey,
        setSortKey,
        sortDirection,
        setSortDirection,
        handleSort,
        currentPage,
        setCurrentPage,
        totalPages,
        pageSize,
        setPageSize,
        selectedTxn,
        setSelectedTxn,
        showSupportModal,
        setShowSupportModal,
        copiedId,
        handleCopyId,
        handleResetFilters,
        fetchTransactions,
        handleExportCSV
    };
};
