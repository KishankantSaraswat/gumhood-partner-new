import { useState, useEffect, useMemo, useCallback } from 'react';
import configurationService from '../../services/configuration.service';
import providerService from '../../services/provider.service';
import { useAlert } from '../../../context/AlertContext';
import { usePagination, useSorting } from '../../../common';

export const INITIAL_CONFIG_FORM = {
    name: '',
    apiProvider: '',
    apiFor: 'create_order',
    apiUrl: '',
    apiMethod: 'POST',
    // Sub tabs
    authType: 'none',
    authBasicUsername: '',
    authBasicPassword: '',
    authBearerToken: '',
    params: [{ key: '', value: '', description: '' }],
    headersJson: '{\n  "Content-Type": "application/json"\n}',
    bodyType: 'json', // 'none' | 'json' | 'raw'
    bodyContent: '{\n  "order_id": "{{order_no}}",\n  "order_amount": "{{amount}}",\n  "order_currency": "INR"\n}',
    requestTimeout: 30,
    status: true
};

export const API_FOR_OPTIONS = [
    { value: 'create_order', label: 'Create Payment Order' },
    { value: 'payment_link', label: 'Payment Link' },
    { value: 'refund', label: 'Refund' },
    { value: 'order_status', label: 'Order Status' },
    { value: 'make_payment', label: 'Make Payment' },
    { value: 'government_push', label: 'Government Push' }
];

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export const useApiConfigurationLogic = () => {
    const { showAlert } = useAlert();

    // Tabs: 'list' | 'form'
    const [activeTab, setActiveTab] = useState('list');
    const [configurations, setConfigurations] = useState([]);
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Sub-tab inside Request Settings: 'params' | 'auth' | 'headers' | 'body'
    const [requestTab, setRequestTab] = useState('body');

    // Filters
    const [filterName, setFilterName] = useState('');
    const [filterProvider, setFilterProvider] = useState('all');
    const [filterApiFor, setFilterApiFor] = useState('all');

    // Sorting & Pagination (100 rows per page matching Screenshot 1)
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'name', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 100 });

    // Create / Edit Config Form State
    const [editingConfig, setEditingConfig] = useState(null);
    const [formData, setFormData] = useState(INITIAL_CONFIG_FORM);
    const [formErrors, setFormErrors] = useState({});

    // Delete Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, configId: null, configName: '' });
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

    // Fetch Configurations
    const fetchConfigurations = useCallback(async () => {
        setLoading(true);
        try {
            const data = await configurationService.getAllConfigurations();
            setConfigurations(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load configurations:', err);
            showAlert(err.message || 'Failed to load configurations', 'error');
        } finally {
            setLoading(false);
        }
    }, [showAlert]);

    useEffect(() => {
        fetchProviders();
        fetchConfigurations();
    }, [fetchProviders, fetchConfigurations]);

    // Open Create Form
    const handleCreateClick = () => {
        setEditingConfig(null);
        setFormData(INITIAL_CONFIG_FORM);
        setFormErrors({});
        setRequestTab('body');
        setActiveTab('form');
    };

    // Open Edit Form
    const handleEditClick = async (config) => {
        setEditingConfig(config);
        setActiveTab('form');
        setRequestTab('body');
        try {
            // Fetch fresh details from GET /configurations/:id
            const details = await configurationService.getConfigurationById(config.id);
            const source = details || config;

            let headersString = source.headersJson || '{\n  "Content-Type": "application/json"\n}';
            if (typeof headersString === 'object') {
                headersString = JSON.stringify(headersString, null, 2);
            }

            let bodyString = source.bodyContent || '';
            if (typeof bodyString === 'object') {
                bodyString = JSON.stringify(bodyString, null, 2);
            }

            setFormData({
                name: source.name || '',
                apiProvider: source.apiProvider || source.provider?.id || '',
                apiFor: source.apiFor || 'create_order',
                apiUrl: source.apiUrl || '',
                apiMethod: (source.apiMethod || 'POST').toUpperCase(),
                authType: source.authType || 'none',
                authBasicUsername: source.authBasicUsername || '',
                authBasicPassword: source.authBasicPassword || '',
                authBearerToken: source.authBearerToken || '',
                params: Array.isArray(source.params) && source.params.length > 0 ? source.params : [{ key: '', value: '', description: '' }],
                headersJson: headersString,
                bodyType: source.bodyType || 'json',
                bodyContent: bodyString,
                requestTimeout: source.requestTimeout || 30,
                status: source.status !== false
            });
            setFormErrors({});
        } catch (err) {
            console.error('Error fetching configuration details:', err);
            showAlert('Could not load full configuration details, using cached data.', 'warning');
            setFormData({
                name: config.name || '',
                apiProvider: config.apiProvider || config.provider?.id || '',
                apiFor: config.apiFor || 'create_order',
                apiUrl: config.apiUrl || '',
                apiMethod: (config.apiMethod || 'POST').toUpperCase(),
                authType: config.authType || 'none',
                authBasicUsername: config.authBasicUsername || '',
                authBasicPassword: config.authBasicPassword || '',
                authBearerToken: config.authBearerToken || '',
                params: [{ key: '', value: '', description: '' }],
                headersJson: typeof config.headersJson === 'object' ? JSON.stringify(config.headersJson, null, 2) : (config.headersJson || '{\n  "Content-Type": "application/json"\n}'),
                bodyType: config.bodyType || 'json',
                bodyContent: typeof config.bodyContent === 'object' ? JSON.stringify(config.bodyContent, null, 2) : (config.bodyContent || ''),
                requestTimeout: config.requestTimeout || 30,
                status: config.status !== false
            });
        }
    };

    // Form Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name?.trim()) errors.name = 'Configuration Name is required.';
        if (!formData.apiProvider) errors.apiProvider = 'Payment Provider is required.';
        if (!formData.apiFor?.trim()) errors.apiFor = 'API For is required.';
        if (!formData.apiUrl?.trim()) errors.apiUrl = 'Request URL is required.';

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
                apiProvider: Number(formData.apiProvider),
                apiFor: formData.apiFor.trim(),
                apiUrl: formData.apiUrl.trim(),
                apiMethod: formData.apiMethod,
                headersJson: formData.headersJson?.trim() || '{}',
                authType: formData.authType,
                authBasicUsername: formData.authType === 'basic' ? formData.authBasicUsername : null,
                authBasicPassword: formData.authType === 'basic' ? formData.authBasicPassword : null,
                bodyType: formData.bodyType,
                bodyContent: formData.bodyType === 'none' ? null : (formData.bodyContent || ''),
                requestTimeout: Number(formData.requestTimeout) || 30,
                status: Boolean(formData.status)
            };

            if (editingConfig) {
                // PUT /api/v1/payment-gateways/configurations/:id
                const res = await configurationService.updateConfiguration(editingConfig.id, payload);
                showAlert(res?.message || 'API Configuration updated successfully', 'success');
            } else {
                // POST /api/v1/payment-gateways/configurations
                const res = await configurationService.createConfiguration(payload);
                showAlert(res?.message || 'API Configuration created successfully', 'success');
            }

            await fetchConfigurations();
            setActiveTab('list');
            setEditingConfig(null);
            setFormData(INITIAL_CONFIG_FORM);
        } catch (err) {
            console.error('Failed to save configuration:', err);
            showAlert(err.message || 'Failed to save configuration', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // Delete Click
    const handleDeleteClick = (config) => {
        setDeleteModal({
            isOpen: true,
            configId: config.id,
            configName: config.name || `Configuration #${config.id}`
        });
    };

    // Confirm Delete
    const handleConfirmDelete = async () => {
        if (!deleteModal.configId) return;
        setIsDeleting(true);
        try {
            const res = await configurationService.deleteConfiguration(deleteModal.configId);
            showAlert(res?.message || 'API Configuration deleted successfully.', 'success');
            setDeleteModal({ isOpen: false, configId: null, configName: '' });
            await fetchConfigurations();
        } catch (err) {
            console.error('Failed to delete configuration:', err);
            showAlert(err.message || 'Failed to delete configuration', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Filter Logic
    const filteredConfigurations = useMemo(() => {
        return configurations.filter((item) => {
            if (filterName && !item.name?.toLowerCase().includes(filterName.toLowerCase())) {
                return false;
            }
            if (filterProvider !== 'all') {
                const provId = item.apiProvider || item.provider?.id;
                if (String(provId) !== String(filterProvider)) return false;
            }
            if (filterApiFor !== 'all') {
                if (item.apiFor !== filterApiFor) return false;
            }
            return true;
        });
    }, [configurations, filterName, filterProvider, filterApiFor]);

    // Sorted
    const sortedConfigurations = useMemo(() => {
        if (!sortKey) return filteredConfigurations;
        return [...filteredConfigurations].sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];

            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredConfigurations, sortKey, sortDirection]);

    // Paginated
    const paginatedConfigurations = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedConfigurations.slice(start, start + pagination.rowsPerPage);
    }, [sortedConfigurations, pagination.currentPage, pagination.rowsPerPage]);

    return {
        activeTab,
        setActiveTab,
        configurations,
        providers,
        loading,
        submitting,
        requestTab,
        setRequestTab,
        filterName,
        setFilterName,
        filterProvider,
        setFilterProvider,
        filterApiFor,
        setFilterApiFor,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingConfig,
        setEditingConfig,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchConfigurations,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        filteredConfigurations,
        paginatedConfigurations
    };
};

export default useApiConfigurationLogic;

