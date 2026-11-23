import { useState, useEffect, useMemo, useCallback } from 'react';
import accountService from '../../services/account.service';
import providerService from '../../services/provider.service';
import { useAlert } from '../../../context/AlertContext';
import { usePagination, useSorting } from '../../../common';

export const INITIAL_ACCOUNT_FORM = {
    name: '',
    apiProviderId: '',
    appId: '',
    apiSecret: '',
    webhookSecret: '',
    apiKey: '',
    apiUserName: '',
    apiUserPassword: '',
    status: true,
    isPaymentAccount: true,
    isPlatformAccount: false
};

export const useApiAccountLogic = () => {
    const { showAlert } = useAlert();

    // Tabs: 'list' | 'form'
    const [activeTab, setActiveTab] = useState('list');
    const [accounts, setAccounts] = useState([]);
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Filters matching Screenshot 1: Account, API Provider, Status
    const [filterAccount, setFilterAccount] = useState('');
    const [filterProvider, setFilterProvider] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    // Sorting & Pagination (100 rows per page matching Screenshot 1)
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'name', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 100 });

    // Create / Edit Form State
    const [editingAccount, setEditingAccount] = useState(null);
    const [formData, setFormData] = useState(INITIAL_ACCOUNT_FORM);
    const [formErrors, setFormErrors] = useState({});

    // Delete Confirmation Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, accountId: null, accountName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    // Fetch Providers for Select Dropdown
    const fetchProviders = useCallback(async () => {
        try {
            const data = await providerService.getAllProviders();
            setProviders(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load providers list:', err);
        }
    }, []);

    // Fetch Accounts
    const fetchAccounts = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterAccount?.trim()) params.search = filterAccount.trim();
            if (filterProvider !== 'all') params.providerId = filterProvider;
            if (filterStatus !== 'all') params.status = filterStatus === 'active';

            const data = await accountService.getAllAccounts(params);
            setAccounts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load accounts:', err);
            showAlert(err.message || 'Failed to load accounts', 'error');
        } finally {
            setLoading(false);
        }
    }, [filterAccount, filterProvider, filterStatus, showAlert]);

    useEffect(() => {
        fetchProviders();
        fetchAccounts();
    }, [fetchProviders, fetchAccounts]);

    // Handle Open Create Form
    const handleCreateClick = () => {
        setEditingAccount(null);
        setFormData(INITIAL_ACCOUNT_FORM);
        setFormErrors({});
        setActiveTab('form');
    };

    // Handle Open Edit Form
    const handleEditClick = async (account) => {
        setEditingAccount(account);
        setActiveTab('form');
        try {
            const details = await accountService.getAccountById(account.id);
            const source = details || account;

            setFormData({
                name: source.name || '',
                apiProviderId: source.apiProviderId || source.accountApiProvider?.id || '',
                appId: source.appId || '',
                apiSecret: source.apiSecret || '',
                webhookSecret: source.webhookSecret || '',
                apiKey: source.apiKey || '',
                apiUserName: source.apiUserName || '',
                apiUserPassword: source.apiUserPassword || '',
                status: source.status !== false,
                isPaymentAccount: source.isPaymentAccount !== false,
                isPlatformAccount: Boolean(source.isPlatformAccount)
            });
            setFormErrors({});
        } catch (err) {
            console.error('Error fetching account details:', err);
            showAlert('Could not load full account details, using cached data.', 'warning');
            setFormData({
                name: account.name || '',
                apiProviderId: account.apiProviderId || account.accountApiProvider?.id || '',
                appId: account.appId || '',
                apiSecret: account.apiSecret || '',
                webhookSecret: account.webhookSecret || '',
                apiKey: account.apiKey || '',
                apiUserName: account.apiUserName || '',
                apiUserPassword: account.apiUserPassword || '',
                status: account.status !== false,
                isPaymentAccount: account.isPaymentAccount !== false,
                isPlatformAccount: Boolean(account.isPlatformAccount)
            });
        }
    };

    // Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name?.trim()) errors.name = 'Account Name is required.';
        if (!formData.apiProviderId) errors.apiProviderId = 'API Provider is required.';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Form Submit (Create or Update)
    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const payload = {
                name: formData.name.trim(),
                apiProviderId: Number(formData.apiProviderId),
                appId: formData.appId?.trim() || null,
                apiKey: formData.apiKey?.trim() || null,
                webhookSecret: formData.webhookSecret?.trim() || null,
                apiUserName: formData.apiUserName?.trim() || null,
                apiUserPassword: formData.apiUserPassword?.trim() || null,
                status: Boolean(formData.status),
                isPaymentAccount: Boolean(formData.isPaymentAccount),
                isPlatformAccount: Boolean(formData.isPlatformAccount)
            };

            // Only attach secret if provided or not masked
            if (formData.apiSecret && formData.apiSecret.trim()) {
                payload.apiSecret = formData.apiSecret.trim();
            }

            if (editingAccount) {
                // PUT /api/v1/payment-gateways/accounts/:id
                const res = await accountService.updateAccount(editingAccount.id, payload);
                showAlert(res?.message || 'Payment Account updated successfully', 'success');
            } else {
                // POST /api/v1/payment-gateways/accounts
                const res = await accountService.createAccount(payload);
                showAlert(res?.message || 'Payment Account created successfully', 'success');
            }

            await fetchAccounts();
            setActiveTab('list');
            setEditingAccount(null);
            setFormData(INITIAL_ACCOUNT_FORM);
        } catch (err) {
            console.error('Failed to save payment account:', err);
            showAlert(err.message || 'Failed to save payment account', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // Open Delete Modal
    const handleDeleteClick = (account) => {
        setDeleteModal({
            isOpen: true,
            accountId: account.id,
            accountName: account.name || `Account #${account.id}`
        });
    };

    // Confirm Delete
    const handleConfirmDelete = async () => {
        if (!deleteModal.accountId) return;
        setIsDeleting(true);
        try {
            const res = await accountService.deleteAccount(deleteModal.accountId);
            showAlert(res?.message || 'Payment Account deleted successfully.', 'success');
            setDeleteModal({ isOpen: false, accountId: null, accountName: '' });
            await fetchAccounts();
        } catch (err) {
            console.error('Failed to delete account:', err);
            showAlert(err.message || 'Failed to delete payment account', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Reset Filters
    const handleResetFilters = () => {
        setFilterAccount('');
        setFilterProvider('all');
        setFilterStatus('all');
    };

    // Filter Logic
    const filteredAccounts = useMemo(() => {
        return accounts.filter((item) => {
            if (filterAccount && !item.name?.toLowerCase().includes(filterAccount.toLowerCase())) {
                return false;
            }
            if (filterProvider !== 'all') {
                const provId = item.apiProviderId || item.accountApiProvider?.id;
                if (String(provId) !== String(filterProvider)) return false;
            }
            if (filterStatus !== 'all') {
                const isActive = item.status === true || item.status === 1 || item.status === 'true';
                if (filterStatus === 'active' && !isActive) return false;
                if (filterStatus === 'inactive' && isActive) return false;
            }
            return true;
        });
    }, [accounts, filterAccount, filterProvider, filterStatus]);

    // Sorted Accounts
    const sortedAccounts = useMemo(() => {
        if (!sortKey) return filteredAccounts;
        return [...filteredAccounts].sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];

            if (sortKey === 'accountApiProvider') {
                valA = a.accountApiProvider?.displayName || a.accountApiProvider?.name || '';
                valB = b.accountApiProvider?.displayName || b.accountApiProvider?.name || '';
            }

            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredAccounts, sortKey, sortDirection]);

    // Paginated Accounts
    const paginatedAccounts = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedAccounts.slice(start, start + pagination.rowsPerPage);
    }, [sortedAccounts, pagination.currentPage, pagination.rowsPerPage]);

    return {
        activeTab,
        setActiveTab,
        accounts,
        providers,
        loading,
        submitting,
        filterAccount,
        setFilterAccount,
        filterProvider,
        setFilterProvider,
        filterStatus,
        setFilterStatus,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingAccount,
        setEditingAccount,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchAccounts,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredAccounts,
        paginatedAccounts
    };
};

export default useApiAccountLogic;

