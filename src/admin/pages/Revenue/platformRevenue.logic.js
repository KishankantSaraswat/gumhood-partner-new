import { useState, useEffect, useCallback, useMemo } from 'react';
import { Receipt, FileText, BarChart3 } from 'lucide-react';
import { usePagination } from '../../../common';
import platformBillingService from '../../services/platformBilling.service';
import companyService from '../../services/company.service';
import { useAlert } from '../../../context/AlertContext';

export const REVENUE_TABS = [
    { id: 'analytics', label: 'Earnings Analytics', icon: BarChart3 },
    { id: 'ledger', label: 'Revenue Ledger', icon: Receipt },
    { id: 'invoices', label: 'Platform GST Invoices', icon: FileText }
];

export const INITIAL_MANUAL_ENTRY = {
    companyId: '',
    entryType: 'manual_income',
    direction: 'credit',
    amount: '',
    taxPercent: '18',
    paymentMode: 'bank_transfer',
    referenceNo: '',
    receivedAt: new Date().toISOString().slice(0, 10),
    notes: '',
    createInvoice: false
};

export function usePlatformRevenueLogic() {
    const { showAlert } = useAlert();
    const [activeTab, setActiveTab] = useState('analytics');
    const [loading, setLoading] = useState(false);

    const [summary, setSummary] = useState(null);
    const [entries, setEntries] = useState([]);
    const [entriesTotal, setEntriesTotal] = useState(0);
    const [invoices, setInvoices] = useState([]);
    const [invoicesTotal, setInvoicesTotal] = useState(0);
    const [companies, setCompanies] = useState([]);

    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [filterCompanyId, setFilterCompanyId] = useState('all');
    const [filterPaymentMode, setFilterPaymentMode] = useState('all');
    const [searchText, setSearchText] = useState('');

    const ledgerPagination = usePagination({ initialRowsPerPage: 25 });
    const invoicePagination = usePagination({ initialRowsPerPage: 25 });

    // Modals
    const [manualModalOpen, setManualModalOpen] = useState(false);
    const [manualForm, setManualForm] = useState(INITIAL_MANUAL_ENTRY);
    const [manualErrors, setManualErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const [voidModal, setVoidModal] = useState({ isOpen: false, entry: null, reason: '' });
    const [viewInvoice, setViewInvoice] = useState(null);
    const [collectModal, setCollectModal] = useState({ isOpen: false, invoice: null, amount: '', paymentMode: 'bank_transfer', referenceNo: '' });

    const loadCompanies = useCallback(async () => {
        try {
            const list = await companyService.getAllCompanies();
            setCompanies(Array.isArray(list) ? list : []);
        } catch (err) {
            console.warn('Could not load companies:', err.message);
        }
    }, []);

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [sumRes, entRes, invRes] = await Promise.all([
                platformBillingService.getRevenueSummary({ fromDate, toDate }),
                platformBillingService.getRevenueEntries({
                    companyId: filterCompanyId,
                    paymentMode: filterPaymentMode,
                    fromDate,
                    toDate,
                    search: searchText,
                    page: ledgerPagination.currentPage,
                    limit: ledgerPagination.rowsPerPage
                }),
                platformBillingService.getInvoices({
                    companyId: filterCompanyId,
                    search: searchText,
                    page: invoicePagination.currentPage,
                    limit: invoicePagination.rowsPerPage
                })
            ]);
            setSummary(sumRes);
            setEntries(entRes.entries || []);
            setEntriesTotal(entRes.total || 0);
            setInvoices(invRes.invoices || []);
            setInvoicesTotal(invRes.total || 0);
        } catch (err) {
            showAlert({ type: 'error', title: 'Load Error', message: err.message || 'Unable to load revenue data.' });
        } finally {
            setLoading(false);
        }
    }, [
        fromDate,
        toDate,
        filterCompanyId,
        filterPaymentMode,
        searchText,
        ledgerPagination.currentPage,
        ledgerPagination.rowsPerPage,
        invoicePagination.currentPage,
        invoicePagination.rowsPerPage,
        showAlert
    ]);

    useEffect(() => {
        loadCompanies();
    }, [loadCompanies]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    const handleSubmitManualEntry = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        const errs = {};
        if (!manualForm.amount || Number(manualForm.amount) <= 0) {
            errs.amount = 'Enter a valid positive amount.';
        }
        if (Object.keys(errs).length > 0) {
            setManualErrors(errs);
            return;
        }

        setSubmitting(true);
        try {
            await platformBillingService.createManualRevenueEntry({
                companyId: manualForm.companyId ? Number(manualForm.companyId) : null,
                entryType: manualForm.entryType,
                direction: manualForm.direction,
                amount: Number(manualForm.amount),
                taxPercent: Number(manualForm.taxPercent || 0),
                paymentMode: manualForm.paymentMode,
                referenceNo: manualForm.referenceNo || null,
                receivedAt: manualForm.receivedAt || null,
                notes: manualForm.notes || null,
                createInvoice: Boolean(manualForm.createInvoice && manualForm.companyId && manualForm.direction === 'credit')
            });
            showAlert({ type: 'success', title: 'Recorded', message: 'Revenue entry saved to ledger.' });
            setManualModalOpen(false);
            setManualForm(INITIAL_MANUAL_ENTRY);
            setManualErrors({});
            await loadAll();
        } catch (err) {
            showAlert({ type: 'error', title: 'Failed', message: err.message || 'Could not record revenue entry.' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmVoid = async () => {
        if (!voidModal.entry) return;
        setSubmitting(true);
        try {
            await platformBillingService.voidRevenueEntry(voidModal.entry.id, voidModal.reason || 'Voided by Admin');
            showAlert({ type: 'success', title: 'Entry Voided', message: `Voided ledger entry ${voidModal.entry.entryNo}.` });
            setVoidModal({ isOpen: false, entry: null, reason: '' });
            await loadAll();
        } catch (err) {
            showAlert({ type: 'error', title: 'Void Failed', message: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleCollectInvoice = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        if (!collectModal.invoice) return;
        setSubmitting(true);
        try {
            await platformBillingService.collectInvoiceBalance(collectModal.invoice.id, {
                amount: Number(collectModal.amount || collectModal.invoice.balanceDue),
                paymentMode: collectModal.paymentMode,
                referenceNo: collectModal.referenceNo || null
            });
            showAlert({ type: 'success', title: 'Payment Collected', message: `Invoice ${collectModal.invoice.invoiceNo} updated.` });
            setCollectModal({ isOpen: false, invoice: null, amount: '', paymentMode: 'bank_transfer', referenceNo: '' });
            await loadAll();
        } catch (err) {
            showAlert({ type: 'error', title: 'Collection Failed', message: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const maxMonthlyRevenue = useMemo(() => {
        const list = summary?.monthlyTrend || [];
        return Math.max(1, ...list.map((m) => Number(m.revenue || 0)));
    }, [summary]);

    return {
        activeTab,
        setActiveTab,
        loading,
        summary,
        entries,
        entriesTotal,
        invoices,
        invoicesTotal,
        companies,
        fromDate,
        setFromDate,
        toDate,
        setToDate,
        filterCompanyId,
        setFilterCompanyId,
        filterPaymentMode,
        setFilterPaymentMode,
        searchText,
        setSearchText,
        ledgerPagination,
        invoicePagination,
        manualModalOpen,
        setManualModalOpen,
        manualForm,
        setManualForm,
        manualErrors,
        setManualErrors,
        submitting,
        voidModal,
        setVoidModal,
        viewInvoice,
        setViewInvoice,
        collectModal,
        setCollectModal,
        maxMonthlyRevenue,
        loadAll,
        handleSubmitManualEntry,
        handleConfirmVoid,
        handleCollectInvoice
    };
}
