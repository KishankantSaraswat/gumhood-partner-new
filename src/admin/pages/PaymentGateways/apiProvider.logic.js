import { useState, useEffect, useMemo, useCallback } from 'react';
import providerService from '../../services/provider.service';
import { useAlert } from '../../../context/AlertContext';
import { usePagination, useSorting } from '../../../common';

export const INITIAL_PROVIDER_FORM = {
    name: '',
    displayName: '',
    logoUrl: '',
    status: true
};

export const useApiProviderLogic = () => {
    const { showAlert } = useAlert();

    // Tabs: 'list' | 'form'
    const [activeTab, setActiveTab] = useState('list');
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Filters matching Screenshot 1: API Provider, Display Name, Status
    const [filterProvider, setFilterProvider] = useState('');
    const [filterDisplayName, setFilterDisplayName] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Sorting & Pagination (Screenshot 1 defaults: 100 rows per page, sorted by id or name)
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'name', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 100 });

    // Create / Edit Provider Form State
    const [editingProvider, setEditingProvider] = useState(null);
    const [formData, setFormData] = useState(INITIAL_PROVIDER_FORM);
    const [formErrors, setFormErrors] = useState({});

    // Delete Confirmation Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, providerId: null, providerName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    // Fetch Providers from backend API
    const fetchProviders = useCallback(async () => {
        setLoading(true);
        try {
            const data = await providerService.getAllProviders();
            setProviders(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load providers:', err);
            showAlert(err.message || 'Failed to load providers', 'error');
        } finally {
            setLoading(false);
        }
    }, [showAlert]);

    useEffect(() => {
        fetchProviders();
    }, [fetchProviders]);

    // Handle Open Create Form
    const handleCreateClick = () => {
        setEditingProvider(null);
        setFormData(INITIAL_PROVIDER_FORM);
        setFormErrors({});
        setActiveTab('form');
    };

    // Handle Open Edit Form
    const handleEditClick = (provider) => {
        setEditingProvider(provider);
        setFormData({
            name: provider.name || '',
            displayName: provider.displayName || '',
            logoUrl: provider.logoUrl || '',
            status: provider.status !== false
        });
        setFormErrors({});
        setActiveTab('form');
    };

    // Form Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name?.trim()) {
            errors.name = 'API Provider code / name is required.';
        }
        if (!formData.displayName?.trim()) {
            errors.displayName = 'Display Name is required.';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Form Submit (Create or Update)
    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            if (editingProvider) {
                // PUT /api/v1/payment-gateways/providers/:id
                const updatePayload = {
                    displayName: formData.displayName.trim(),
                    status: Boolean(formData.status)
                };
                if (formData.name) updatePayload.name = formData.name.trim();
                if (formData.logoUrl !== undefined) updatePayload.logoUrl = formData.logoUrl?.trim() || null;

                const res = await providerService.updateProvider(editingProvider.id, updatePayload);
                showAlert(res?.message || 'API Provider updated successfully', 'success');
            } else {
                // POST /api/v1/payment-gateways/providers
                const createPayload = {
                    name: formData.name.trim().toLowerCase(),
                    displayName: formData.displayName.trim(),
                    logoUrl: formData.logoUrl?.trim() || null,
                    status: Boolean(formData.status)
                };

                const res = await providerService.createProvider(createPayload);
                showAlert(res?.message || 'API Provider created successfully', 'success');
            }

            await fetchProviders();
            setActiveTab('list');
            setEditingProvider(null);
            setFormData(INITIAL_PROVIDER_FORM);
        } catch (err) {
            console.error('Failed to save provider:', err);
            showAlert(err.message || 'Failed to save provider', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // Open Delete Modal
    const handleDeleteClick = (provider) => {
        setDeleteModal({
            isOpen: true,
            providerId: provider.id,
            providerName: provider.displayName || provider.name || `ID #${provider.id}`
        });
    };

    // Confirm Delete
    const handleConfirmDelete = async () => {
        if (!deleteModal.providerId) return;
        setIsDeleting(true);
        try {
            const res = await providerService.deleteProvider(deleteModal.providerId);
            showAlert(res?.message || 'API Provider deleted successfully.', 'success');
            setDeleteModal({ isOpen: false, providerId: null, providerName: '' });
            await fetchProviders();
        } catch (err) {
            console.error('Failed to delete provider:', err);
            showAlert(err.message || 'Failed to delete provider', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Reset Filters
    const handleResetFilters = () => {
        setFilterProvider('');
        setFilterDisplayName('');
        setFilterStatus('all');
    };

    // Filter Logic
    const filteredProviders = useMemo(() => {
        return providers.filter((item) => {
            if (filterProvider && !item.name?.toLowerCase().includes(filterProvider.toLowerCase())) {
                return false;
            }
            if (filterDisplayName && !item.displayName?.toLowerCase().includes(filterDisplayName.toLowerCase())) {
                return false;
            }
            if (filterStatus !== 'all') {
                const isActive = item.status === true || item.status === 1 || item.status === 'true';
                if (filterStatus === 'active' && !isActive) return false;
                if (filterStatus === 'inactive' && isActive) return false;
            }
            return true;
        });
    }, [providers, filterProvider, filterDisplayName, filterStatus]);

    // Sorted Providers
    const sortedProviders = useMemo(() => {
        if (!sortKey) return filteredProviders;
        return [...filteredProviders].sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];

            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredProviders, sortKey, sortDirection]);

    // Paginated Providers
    const paginatedProviders = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedProviders.slice(start, start + pagination.rowsPerPage);
    }, [sortedProviders, pagination.currentPage, pagination.rowsPerPage]);

    return {
        activeTab,
        setActiveTab,
        providers,
        loading,
        submitting,
        filterProvider,
        setFilterProvider,
        filterDisplayName,
        setFilterDisplayName,
        filterStatus,
        setFilterStatus,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingProvider,
        setEditingProvider,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchProviders,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredProviders,
        paginatedProviders
    };
};

export default useApiProviderLogic;

