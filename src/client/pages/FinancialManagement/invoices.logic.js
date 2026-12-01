import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCompanyPageSize } from '@/common';
import financialService from './financial.service';
import { clientMemberService } from '../../services/clientMember.service';
import api from '@/common/utils/api';

export const INVOICE_TABS = [
    { id: 'all', label: 'All Invoices' },
    { id: 'paid', label: 'Paid' },
    { id: 'unpaid', label: 'Unpaid' },
    { id: 'partial', label: 'Partial' },
    { id: 'receipts', label: 'Receipts' },
    { id: 'credit_notes', label: 'Credit Notes' }
];

export const PERIOD_OPTIONS = [
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'this_week' },
    { label: 'This Month', value: 'this_month' },
    { label: 'Last Month', value: 'last_month' },
    { label: 'This Financial Year', value: 'this_financial_year' },
    { label: 'All Time', value: 'all' }
];

export const useInvoicesLogic = ({ gym } = {}) => {
    const resolvedGymId = gym?.id || localStorage.getItem('active_gym_id');

    // Filter states
    const [activeTab, setActiveTab] = useState('all');
    const [period, setPeriod] = useState('this_month');
    const [memberFilter, setMemberFilter] = useState('All Members');
    const [invoiceTypeFilter, setInvoiceTypeFilter] = useState('All Invoice Types');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [paymentModeFilter, setPaymentModeFilter] = useState('All Payment Modes');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useCompanyPageSize(10);

    // Data states
    const [pageData, setPageData] = useState(null);
    const [invoicesResponse, setInvoicesResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [invoiceToEdit, setInvoiceToEdit] = useState(null);
    const [isViewOnlyModal, setIsViewOnlyModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState(null);
    const [showCreditNoteModal, setShowCreditNoteModal] = useState(false);
    const [selectedInvoiceForCreditNote, setSelectedInvoiceForCreditNote] = useState(null);
    const [selectedInvoicePreview, setSelectedInvoicePreview] = useState(null);
    const [showPreviewModal, setShowPreviewModal] = useState(false);

    // Selected rows
    const [selectedInvoiceIds, setSelectedInvoiceIds] = useState(new Set());

    // Fetch Page Data (KPIs, Tab Counts, Monthly Summary)
    const fetchPageData = useCallback(async () => {
        try {
            const res = await financialService.getInvoicesPageData({
                gymId: resolvedGymId,
                period
            });
            if (res && res.success !== false) {
                setPageData(res.data || res);
            }
        } catch (err) {
            console.warn('Failed to load invoice page stats:', err.message);
        }
    }, [resolvedGymId, period]);

    // Fetch Invoices Listing
    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await financialService.getInvoices({
                tab: activeTab,
                period,
                memberId: memberFilter !== 'All Members' ? memberFilter : undefined,
                invoiceType: invoiceTypeFilter,
                status: statusFilter,
                paymentMode: paymentModeFilter,
                search: searchQuery,
                page: currentPage,
                limit: pageSize,
                gymId: resolvedGymId
            });

            if (res && res.success !== false) {
                setInvoicesResponse(res);
            } else {
                setInvoicesResponse(null);
            }
        } catch (err) {
            console.error('Failed to load invoices:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to fetch invoices');
            setInvoicesResponse(null);
        } finally {
            setLoading(false);
        }
    }, [
        activeTab,
        period,
        memberFilter,
        invoiceTypeFilter,
        statusFilter,
        paymentModeFilter,
        searchQuery,
        currentPage,
        pageSize,
        resolvedGymId
    ]);

    useEffect(() => {
        fetchPageData();
    }, [fetchPageData]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    // Row selection toggling
    const toggleSelectAll = (invoices = []) => {
        if (selectedInvoiceIds.size === invoices.length && invoices.length > 0) {
            setSelectedInvoiceIds(new Set());
        } else {
            setSelectedInvoiceIds(new Set(invoices.map(i => i.id)));
        }
    };

    const toggleSelectRow = (id) => {
        setSelectedInvoiceIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    // Quick Action Handlers
    const handleRecordPayment = async (invoiceId, paymentPayload) => {
        const res = await financialService.recordPayment(invoiceId, paymentPayload);
        await Promise.all([fetchPageData(), fetchInvoices()]);
        return res;
    };

    const handleCreateCreditNote = async (payload) => {
        const res = await financialService.createCreditNote(payload);
        await Promise.all([fetchPageData(), fetchInvoices()]);
        return res;
    };

    const handleExport = async (type = 'pdf') => {
        try {
            const res = await financialService.exportInvoicesReport({ type, period });
            if (res?.downloadUrl) {
                window.open(res.downloadUrl, '_blank');
            } else {
                alert(`Export initiated successfully for ${type.toUpperCase()}`);
            }
        } catch (err) {
            alert(err?.message || 'Failed to export report');
        }
    };

    return {
        // Active selections & filters
        activeTab,
        setActiveTab,
        period,
        setPeriod,
        memberFilter,
        setMemberFilter,
        invoiceTypeFilter,
        setInvoiceTypeFilter,
        statusFilter,
        setStatusFilter,
        paymentModeFilter,
        setPaymentModeFilter,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,

        // Data & status
        pageData,
        invoices: invoicesResponse?.invoices || invoicesResponse?.data || [],
        totalInvoicesCount: invoicesResponse?.total || 0,
        totalPages: invoicesResponse?.totalPages || Math.max(1, Math.ceil((invoicesResponse?.total || 0) / pageSize)),
        loading,
        error,
        selectedInvoiceIds,
        toggleSelectAll,
        toggleSelectRow,

        // Modals
        showCreateModal,
        setShowCreateModal,
        invoiceToEdit,
        setInvoiceToEdit,
        isViewOnlyModal,
        setIsViewOnlyModal,
        showPaymentModal,
        setShowPaymentModal,
        selectedInvoiceForPayment,
        setSelectedInvoiceForPayment,
        showCreditNoteModal,
        setShowCreditNoteModal,
        selectedInvoiceForCreditNote,
        setSelectedInvoiceForCreditNote,
        selectedInvoicePreview,
        setSelectedInvoicePreview,
        showPreviewModal,
        setShowPreviewModal,

        // Operations
        handleRecordPayment,
        handleCreateCreditNote,
        handleExport,
        refetch: () => Promise.all([fetchPageData(), fetchInvoices()])
    };
};

export default useInvoicesLogic;

