import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCompanyPageSize } from '@/common';
import financialService from './financial.service';

export const COLLECTION_TABS = [
    { id: 'all', label: 'All Collections' },
    { id: 'cash', label: 'Cash' },
    { id: 'online', label: 'Online' },
    { id: 'upi', label: 'UPI' },
    { id: 'card', label: 'Card' },
    { id: 'failed', label: 'Failed' }
];

export const COLLECTION_PERIODS = [
    { label: 'This Month', value: 'this_month' },
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'this_week' },
    { label: 'Last Month', value: 'last_month' },
    { label: 'This Financial Year', value: 'this_financial_year' },
    { label: 'All Time', value: 'all' }
];

export const useCollectionsLogic = ({ gym } = {}) => {
    const resolvedGymId = gym?.id || localStorage.getItem('active_gym_id');

    // Filter states
    const [activeTab, setActiveTab] = useState('all');
    const [period, setPeriod] = useState('this_month');
    const [memberFilter, setMemberFilter] = useState('All Members');
    const [planFilter, setPlanFilter] = useState('All Plans');
    const [paymentModeFilter, setPaymentModeFilter] = useState('All Payment Modes');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useCompanyPageSize(10);

    // Data states
    const [pageData, setPageData] = useState(null);
    const [collectionsResponse, setCollectionsResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Modals
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [selectedReceiptPreview, setSelectedReceiptPreview] = useState(null);
    const [showReceiptModal, setShowReceiptModal] = useState(false);

    // Selected rows
    const [selectedCollectionIds, setSelectedCollectionIds] = useState(new Set());

    // Fetch Page Data (KPIs, Tabs, Trend Chart, Donut, Summary, Settlement)
    const fetchPageData = useCallback(async () => {
        try {
            const res = await financialService.getCollectionsPageData({
                period,
                gymId: resolvedGymId
            });
            if (res && res.success !== false) {
                setPageData(res.data || res);
            }
        } catch (err) {
            console.warn('Failed to load collections page data:', err.message);
        }
    }, [resolvedGymId, period]);

    // Fetch Collections Transactions Listing
    const fetchCollections = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await financialService.getCollections({
                tab: activeTab,
                period,
                memberId: memberFilter !== 'All Members' ? memberFilter : undefined,
                plan: planFilter !== 'All Plans' ? planFilter : undefined,
                paymentMode: paymentModeFilter !== 'All Payment Modes' ? paymentModeFilter : undefined,
                status: statusFilter !== 'All Status' ? statusFilter : undefined,
                search: searchQuery.trim(),
                page: currentPage,
                limit: pageSize,
                gymId: resolvedGymId
            });

            if (res && res.success !== false) {
                setCollectionsResponse(res);
            } else {
                setCollectionsResponse(null);
            }
        } catch (err) {
            console.error('Failed to load collections:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to fetch collections');
            setCollectionsResponse(null);
        } finally {
            setLoading(false);
        }
    }, [activeTab, period, memberFilter, planFilter, paymentModeFilter, statusFilter, searchQuery, currentPage, pageSize, resolvedGymId]);

    // Initial and reactive fetch
    useEffect(() => {
        fetchPageData();
    }, [fetchPageData]);

    useEffect(() => {
        fetchCollections();
    }, [fetchCollections]);

    // Reset pagination on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, period, memberFilter, planFilter, paymentModeFilter, statusFilter, searchQuery]);

    // Selection helpers
    const collectionsList = useMemo(() => {
        return collectionsResponse?.collections || collectionsResponse?.data?.collections || collectionsResponse?.data || [];
    }, [collectionsResponse]);

    const toggleSelectAll = () => {
        if (selectedCollectionIds.size === collectionsList.length) {
            setSelectedCollectionIds(new Set());
        } else {
            setSelectedCollectionIds(new Set(collectionsList.map(item => item.id)));
        }
    };

    const toggleSelectRow = (id) => {
        setSelectedCollectionIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    // Export handler
    const handleExport = async (type = 'excel') => {
        try {
            const res = await financialService.exportCollectionsReport({
                type,
                period,
                gymId: resolvedGymId
            });
            if (res?.downloadUrl) {
                window.open(res.downloadUrl, '_blank');
            } else if (res?.message) {
                alert(res.message);
            }
        } catch (err) {
            alert('Failed to export collections report: ' + (err?.response?.data?.message || err?.message));
        }
    };

    return {
        // Filters & navigation
        activeTab,
        setActiveTab,
        period,
        setPeriod,
        memberFilter,
        setMemberFilter,
        planFilter,
        setPlanFilter,
        paymentModeFilter,
        setPaymentModeFilter,
        statusFilter,
        setStatusFilter,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,

        // Data & status
        pageData,
        collections: collectionsList,
        totalCollectionsCount: collectionsResponse?.total || 0,
        totalPages: collectionsResponse?.totalPages || 1,
        loading,
        error,
        selectedCollectionIds,
        toggleSelectAll,
        toggleSelectRow,

        // Modals
        showRecordModal,
        setShowRecordModal,
        selectedReceiptPreview,
        setSelectedReceiptPreview,
        showReceiptModal,
        setShowReceiptModal,

        // Actions
        handleExport,
        refetch: () => Promise.all([fetchPageData(), fetchCollections()])
    };
};

export default useCollectionsLogic;

