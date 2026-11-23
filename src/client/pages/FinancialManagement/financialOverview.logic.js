import { useState, useEffect, useCallback, useMemo } from 'react';
import financialService from './financial.service';

export const TIMEFRAMES = [
    { id: 'today', label: 'Today' },
    { id: 'this_week', label: 'This Week' },
    { id: 'this_month', label: 'This Month' },
    { id: 'last_month', label: 'Last Month' },
    { id: 'financial_year', label: 'This Financial Year' }
];

export const TRANSACTION_FILTER_TABS = [
    { id: 'All', label: 'All' },
    { id: 'Collection', label: 'Collections' },
    { id: 'Expense', label: 'Expenses' },
    { id: 'Refund', label: 'Refunds' }
];

export const useFinancialOverviewLogic = ({ gym } = {}) => {
    const [timeframe, setTimeframe] = useState('this_month');
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [transactionFilter, setTransactionFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const resolvedGymId = gym?.id || localStorage.getItem('active_gym_id');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const payload = {
                gymId: resolvedGymId ? Number(resolvedGymId) : undefined,
                timeframe
            };
            if (dateRange.startDate) payload.startDate = dateRange.startDate;
            if (dateRange.endDate) payload.endDate = dateRange.endDate;

            const res = await financialService.getDashboardData(payload);

            if (res && res.success !== false) {
                const actualData = res.data || res;
                setData(actualData);
            } else {
                setData(null);
            }
        } catch (err) {
            console.error('Failed to load financial overview:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to load financial data');
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [resolvedGymId, timeframe, dateRange.startDate, dateRange.endDate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Trend lines computed for Revenue Trend & Profitability chart directly from backend data
    const trendData = useMemo(() => {
        const list = Array.isArray(data?.incomeVsExpenses) ? data.incomeVsExpenses : [];
        return list.map(item => {
            const revenue = Number(item.revenue || 0);
            const expenses = Number(item.expenses || 0);
            const netProfit = item.netProfit !== undefined ? Number(item.netProfit) : (revenue - expenses);
            const collections = item.collections !== undefined ? Number(item.collections) : revenue;
            return {
                month: item.month || '',
                collections,
                expenses,
                netProfit
            };
        });
    }, [data?.incomeVsExpenses]);

    // Filtered transactions by type directly from backend data
    const filteredTransactions = useMemo(() => {
        const list = Array.isArray(data?.recentTransactions) ? data.recentTransactions : [];
        return list.filter(txn => {
            if (transactionFilter === 'All') return true;
            return (txn.type || '').toLowerCase() === transactionFilter.toLowerCase();
        });
    }, [data?.recentTransactions, transactionFilter]);

    return {
        timeframe,
        setTimeframe,
        dateRange,
        setDateRange,
        data,
        trendData,
        loading,
        error,
        transactionFilter,
        setTransactionFilter,
        filteredTransactions,
        searchQuery,
        setSearchQuery,
        refetch: fetchData
    };
};

export default useFinancialOverviewLogic;
