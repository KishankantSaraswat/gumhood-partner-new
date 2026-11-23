import { useState, useEffect, useMemo, useCallback } from 'react';
import taxMasterService from './taxMaster.service';
import { getStoredCompanyId } from '../../services/clientRbac.service';
import { useAlert } from '@/context/AlertContext';
import { usePagination, useSorting } from '@/common';

export const INITIAL_TAX_FORM = {
    taxCode: '',
    taxName: '',
    taxType: 'GST',
    rate: '18',
    cgstRate: '9',
    sgstRate: '9',
    igstRate: '0',
    calculationMode: 'EXCLUSIVE',
    applicableTo: 'ALL',
    hsnSacCode: '999723',
    isDefault: false,
    isActive: true,
    description: ''
};

export const useTaxMasterLogic = ({ gym } = {}) => {
    const { showAlert } = useAlert();

    const gymId = useMemo(() => {
        return gym?.id || gym?._id || gym?.gymId || getStoredCompanyId() || localStorage.getItem('active_gym_id') || 2;
    }, [gym]);

    const [activeTab, setActiveTab] = useState('list');
    const [taxes, setTaxes] = useState([]);
    const [stats, setStats] = useState({ total: 0, activeCount: 0, inactiveCount: 0, defaultTax: null });
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Filters
    const [filterSearch, setFilterSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterApplicable, setFilterApplicable] = useState('all');

    // Sorting & Pagination
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'rate', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 15 });

    // Form State
    const [editingTax, setEditingTax] = useState(null);
    const [formData, setFormData] = useState(INITIAL_TAX_FORM);
    const [formErrors, setFormErrors] = useState({});

    // Delete Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, taxId: null, taxName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchTaxes = useCallback(async () => {
        if (!gymId) return;
        setLoading(true);
        try {
            const res = await taxMasterService.getTaxes({ gymId });
            const list = Array.isArray(res.taxes) ? res.taxes : (Array.isArray(res.data) ? res.data : []);
            setTaxes(list);
            if (res.stats) {
                setStats(res.stats);
            } else {
                const activeCount = list.filter((t) => t.isActive).length;
                setStats({
                    total: list.length,
                    activeCount,
                    inactiveCount: list.length - activeCount,
                    defaultTax: list.find((t) => t.isDefault && t.isActive) || null
                });
            }
        } catch (err) {
            console.error('Failed to load tax slabs:', err);
            showAlert({
                type: 'error',
                title: 'Failed to load taxes',
                message: err.message || 'Could not retrieve tax slabs.'
            });
        } finally {
            setLoading(false);
        }
    }, [gymId, showAlert]);

    useEffect(() => {
        fetchTaxes();
    }, [fetchTaxes]);

    const handleCreateClick = () => {
        setEditingTax(null);
        setFormData(INITIAL_TAX_FORM);
        setFormErrors({});
        setActiveTab('form');
    };

    const handleEditClick = (tax) => {
        setEditingTax(tax);
        setFormData({
            taxCode: tax.taxCode || '',
            taxName: tax.taxName || '',
            taxType: tax.taxType || 'GST',
            rate: tax.rate !== undefined ? String(Number(tax.rate)) : '0',
            cgstRate: tax.cgstRate !== undefined ? String(Number(tax.cgstRate)) : '0',
            sgstRate: tax.sgstRate !== undefined ? String(Number(tax.sgstRate)) : '0',
            igstRate: tax.igstRate !== undefined ? String(Number(tax.igstRate)) : '0',
            calculationMode: tax.calculationMode || 'EXCLUSIVE',
            applicableTo: tax.applicableTo || 'ALL',
            hsnSacCode: tax.hsnSacCode || '',
            isDefault: Boolean(tax.isDefault),
            isActive: tax.isActive !== false,
            description: tax.description || ''
        });
        setFormErrors({});
        setActiveTab('form');
    };

    const handleCancelForm = () => {
        setEditingTax(null);
        setFormData(INITIAL_TAX_FORM);
        setFormErrors({});
        setActiveTab('list');
    };

    // Update rate with automatic CGST/SGST or IGST split
    const handleRateChange = (rawVal) => {
        const rateNum = Number(rawVal);
        setFormData((prev) => {
            if (!Number.isFinite(rateNum) || rawVal === '') {
                return { ...prev, rate: rawVal, cgstRate: '0', sgstRate: '0', igstRate: '0' };
            }
            if (prev.taxType === 'GST') {
                const half = Math.round((rateNum / 2) * 100) / 100;
                const otherHalf = Math.round((rateNum - half) * 100) / 100;
                return { ...prev, rate: rawVal, cgstRate: String(half), sgstRate: String(otherHalf), igstRate: '0' };
            }
            if (prev.taxType === 'IGST') {
                return { ...prev, rate: rawVal, cgstRate: '0', sgstRate: '0', igstRate: String(rateNum) };
            }
            return { ...prev, rate: rawVal, cgstRate: '0', sgstRate: '0', igstRate: '0' };
        });
    };

    const handleTaxTypeChange = (nextType) => {
        setFormData((prev) => {
            const rateNum = Number(prev.rate || 0);
            if (nextType === 'GST') {
                const half = Math.round((rateNum / 2) * 100) / 100;
                const otherHalf = Math.round((rateNum - half) * 100) / 100;
                return { ...prev, taxType: nextType, cgstRate: String(half), sgstRate: String(otherHalf), igstRate: '0' };
            }
            if (nextType === 'IGST') {
                return { ...prev, taxType: nextType, cgstRate: '0', sgstRate: '0', igstRate: String(rateNum) };
            }
            return { ...prev, taxType: nextType, cgstRate: '0', sgstRate: '0', igstRate: '0' };
        });
    };

    const validateForm = () => {
        const errors = {};
        const code = String(formData.taxCode || '').trim().toUpperCase();
        const name = String(formData.taxName || '').trim();
        const rate = Number(formData.rate);
        const cgst = Number(formData.cgstRate || 0);
        const sgst = Number(formData.sgstRate || 0);
        const igst = Number(formData.igstRate || 0);

        if (!code) {
            errors.taxCode = 'Tax code is required';
        } else if (!/^[A-Z0-9_-]{2,32}$/.test(code)) {
            errors.taxCode = 'Use 2-32 letters, numbers, underscores, or hyphens';
        }

        if (!name) {
            errors.taxName = 'Tax name is required';
        }

        if (formData.rate === '' || !Number.isFinite(rate) || rate < 0 || rate > 100) {
            errors.rate = 'Enter a valid rate between 0 and 100';
        } else if (formData.taxType === 'GST') {
            if (cgst < 0 || sgst < 0 || Math.abs(cgst + sgst - rate) > 0.05) {
                errors.cgstRate = 'CGST + SGST must equal total rate';
            }
        } else if (formData.taxType === 'IGST') {
            if (igst < 0 || Math.abs(igst - rate) > 0.05) {
                errors.igstRate = 'IGST rate must equal total rate';
            }
        }

        if (formData.hsnSacCode && !/^[a-zA-Z0-9-]{2,32}$/.test(formData.hsnSacCode.trim())) {
            errors.hsnSacCode = 'HSN / SAC code must be 2-32 alphanumeric characters';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmitTaxForm = async (e) => {
        if (e) e.preventDefault();
        if (submitting) return;
        if (!validateForm()) {
            showAlert({
                type: 'warning',
                title: 'Validation error',
                message: 'Please fix the highlighted fields before saving.'
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                taxCode: formData.taxCode.trim().toUpperCase(),
                taxName: formData.taxName.trim(),
                taxType: formData.taxType,
                rate: Number(formData.rate),
                cgstRate: Number(formData.cgstRate || 0),
                sgstRate: Number(formData.sgstRate || 0),
                igstRate: Number(formData.igstRate || 0),
                calculationMode: formData.calculationMode,
                applicableTo: formData.applicableTo,
                hsnSacCode: formData.hsnSacCode.trim() || null,
                isDefault: Boolean(formData.isDefault),
                isActive: formData.isDefault ? true : Boolean(formData.isActive),
                description: formData.description.trim() || null
            };

            if (editingTax) {
                await taxMasterService.updateTax(editingTax.id, payload, gymId);
                showAlert({
                    type: 'success',
                    title: 'Tax slab updated',
                    message: `"${payload.taxName}" has been updated.`
                });
            } else {
                await taxMasterService.createTax(payload, gymId);
                showAlert({
                    type: 'success',
                    title: 'Tax slab created',
                    message: `"${payload.taxName}" has been added.`
                });
            }

            await fetchTaxes();
            handleCancelForm();
        } catch (err) {
            console.error('Failed to save tax slab:', err);
            showAlert({
                type: 'error',
                title: editingTax ? 'Update failed' : 'Creation failed',
                message: err.response?.message || err.message || 'Could not save tax slab.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleStatus = async (tax) => {
        try {
            const res = await taxMasterService.toggleTaxStatus(tax.id, gymId);
            showAlert({
                type: 'success',
                title: 'Status updated',
                message: res.message || `Tax slab ${tax.isActive ? 'deactivated' : 'activated'}.`
            });
            await fetchTaxes();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Update failed',
                message: err.message || 'Could not toggle status.'
            });
        }
    };

    const handleSetDefault = async (tax) => {
        try {
            const res = await taxMasterService.setDefaultTax(tax.id, gymId);
            showAlert({
                type: 'success',
                title: 'Default tax updated',
                message: res.message || `"${tax.taxName}" is now the default tax slab.`
            });
            await fetchTaxes();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Action failed',
                message: err.message || 'Could not set default tax slab.'
            });
        }
    };

    const handleDeleteClick = (tax) => {
        setDeleteModal({ isOpen: true, taxId: tax.id, taxName: tax.taxName });
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.taxId || isDeleting) return;
        setIsDeleting(true);
        try {
            const res = await taxMasterService.deleteTax(deleteModal.taxId, gymId);
            showAlert({
                type: 'success',
                title: res.softDeleted ? 'Tax slab deactivated' : 'Tax slab deleted',
                message: res.message || `"${deleteModal.taxName}" removed.`
            });
            setDeleteModal({ isOpen: false, taxId: null, taxName: '' });
            await fetchTaxes();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Delete failed',
                message: err.message || 'Could not delete tax slab.'
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const handleResetFilters = () => {
        setFilterSearch('');
        setFilterStatus('all');
        setFilterApplicable('all');
    };

    const filteredTaxes = useMemo(() => {
        return taxes.filter((tax) => {
            if (filterStatus === 'active' && !tax.isActive) return false;
            if (filterStatus === 'inactive' && tax.isActive) return false;
            if (filterApplicable !== 'all' && tax.applicableTo !== filterApplicable) return false;
            if (filterSearch.trim()) {
                const s = filterSearch.toLowerCase().trim();
                const match =
                    (tax.taxName || '').toLowerCase().includes(s) ||
                    (tax.taxCode || '').toLowerCase().includes(s) ||
                    (tax.hsnSacCode || '').toLowerCase().includes(s);
                if (!match) return false;
            }
            return true;
        });
    }, [taxes, filterStatus, filterApplicable, filterSearch]);

    const sortedTaxes = useMemo(() => {
        const sorted = [...filteredTaxes];
        sorted.sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];
            if (sortKey === 'rate') {
                valA = Number(a.rate || 0);
                valB = Number(b.rate || 0);
            } else {
                valA = String(valA || '').toLowerCase();
                valB = String(valB || '').toLowerCase();
            }
            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredTaxes, sortKey, sortDirection]);

    const paginatedTaxes = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedTaxes.slice(start, start + pagination.rowsPerPage);
    }, [sortedTaxes, pagination.currentPage, pagination.rowsPerPage]);

    // Sample preview on ₹1,000
    const samplePreview = useMemo(() => {
        const base = 1000;
        const rate = Math.max(0, Number(formData.rate || 0));
        if (rate <= 0) return { taxable: base, tax: 0, total: base };
        if (formData.calculationMode === 'INCLUSIVE') {
            const taxable = Math.round((base / (1 + rate / 100)) * 100) / 100;
            const tax = Math.round((base - taxable) * 100) / 100;
            return { taxable, tax, total: base };
        }
        const tax = Math.round(((base * rate) / 100) * 100) / 100;
        return { taxable: base, tax, total: Math.round((base + tax) * 100) / 100 };
    }, [formData.rate, formData.calculationMode]);

    return {
        activeTab,
        setActiveTab,
        taxes,
        stats,
        loading,
        submitting,
        filterSearch,
        setFilterSearch,
        filterStatus,
        setFilterStatus,
        filterApplicable,
        setFilterApplicable,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingTax,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchTaxes,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleRateChange,
        handleTaxTypeChange,
        handleSubmitTaxForm,
        handleToggleStatus,
        handleSetDefault,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredTaxes,
        paginatedTaxes,
        samplePreview
    };
};

export default useTaxMasterLogic;
