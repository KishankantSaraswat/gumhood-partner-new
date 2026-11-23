import { useState, useEffect, useMemo, useCallback } from 'react';
import { usePagination, useSorting } from '@/common';
import { useAlert } from '@/context/AlertContext';
import branchService from '../../services/branch.service';
import { clientRbacService, getStoredCompanyId } from '../../services/clientRbac.service';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INITIAL_BRANCH_FORM = {
    branchName: '',
    branchCode: '',
    isMainBranch: false,
    managerUserId: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    phone: '',
    contactEmail: '',
    gstin: '',
    invoicePrefix: '',
    timezone: 'Asia/Kolkata',
    capacity: '50',
    openTime: '06:00',
    closeTime: '22:00',
    status: 'active'
};

export const useBranchMasterLogic = ({ gym, canManageMain = false, onBranchesChanged } = {}) => {
    const { showAlert } = useAlert();
    const companyId = gym?.id || getStoredCompanyId();

    const [activeTab, setActiveTab] = useState('list');
    const [branches, setBranches] = useState([]);
    const [staffUsers, setStaffUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Filters
    const [filterSearch, setFilterSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterCity, setFilterCity] = useState('all');

    const { sortKey, sortDirection, handleSort } = useSorting({
        initialSortKey: 'branchName',
        initialSortDirection: 'asc'
    });
    const pagination = usePagination({ initialRowsPerPage: 15 });

    // Form state
    const [editingBranch, setEditingBranch] = useState(null);
    const [formData, setFormData] = useState(INITIAL_BRANCH_FORM);
    const [formErrors, setFormErrors] = useState({});

    // Delete modal state
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        branchId: null,
        branchName: ''
    });
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [branchRes, usersRes] = await Promise.all([
                branchService.getBranches({ companyId }),
                clientRbacService.getUsers(companyId).catch(() => [])
            ]);

            const list = Array.isArray(branchRes?.branches)
                ? branchRes.branches
                : (Array.isArray(branchRes) ? branchRes : []);
            setBranches(list);

            const usersList = Array.isArray(usersRes)
                ? usersRes
                : (Array.isArray(usersRes?.users) ? usersRes.users : []);
            setStaffUsers(usersList);
        } catch (err) {
            console.error('Failed to load branches:', err);
            showAlert({
                type: 'error',
                title: 'Load Failed',
                message: err?.message || 'Could not load company branches.'
            });
        } finally {
            setLoading(false);
        }
    }, [companyId, showAlert]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCreateClick = useCallback(() => {
        setEditingBranch(null);
        setFormData(INITIAL_BRANCH_FORM);
        setFormErrors({});
        setActiveTab('form');
    }, []);

    const handleEditClick = useCallback((branch) => {
        setEditingBranch(branch);
        setFormData({
            branchName: branch.branchName || branch.name || '',
            branchCode: branch.branchCode || branch.code || '',
            isMainBranch: Boolean(branch.isMainBranch),
            managerUserId: branch.managerUserId ? String(branch.managerUserId) : '',
            address: branch.address || '',
            city: branch.city || '',
            state: branch.state || '',
            country: branch.country || 'India',
            pincode: branch.pincode || '',
            phone: branch.phone || '',
            contactEmail: branch.contactEmail || '',
            gstin: branch.gstin || '',
            invoicePrefix: branch.invoicePrefix || '',
            timezone: branch.timezone || 'Asia/Kolkata',
            capacity: branch.capacity !== undefined && branch.capacity !== null ? String(branch.capacity) : '50',
            openTime: branch.openTime ? String(branch.openTime).slice(0, 5) : '06:00',
            closeTime: branch.closeTime ? String(branch.closeTime).slice(0, 5) : '22:00',
            status: branch.status || 'active'
        });
        setFormErrors({});
        setActiveTab('form');
    }, []);

    const handleCancelForm = () => {
        setEditingBranch(null);
        setFormData(INITIAL_BRANCH_FORM);
        setFormErrors({});
        setActiveTab('list');
    };

    const validateForm = () => {
        const errors = {};
        const name = formData.branchName.trim();
        const code = formData.branchCode.trim();
        const city = formData.city.trim();
        const email = formData.contactEmail.trim();
        const phoneDigits = formData.phone.replace(/\D/g, '');
        const pincodeDigits = formData.pincode.trim();
        const gstin = formData.gstin.trim().toUpperCase();
        const cap = Number(formData.capacity);

        if (!name) {
            errors.branchName = 'Branch name is required';
        }
        if (code && !/^[A-Za-z0-9-_]+$/.test(code)) {
            errors.branchCode = 'Use letters, numbers, hyphens, or underscores only';
        }
        if (!city) {
            errors.city = 'City is required';
        }
        if (email && !EMAIL_REGEX.test(email)) {
            errors.contactEmail = 'Enter a valid email address';
        }
        if (formData.phone.trim() && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
            errors.phone = 'Enter a valid 10 to 15 digit phone number';
        }
        if (pincodeDigits && !/^\d{6}$/.test(pincodeDigits)) {
            errors.pincode = 'Pincode must be 6 digits';
        }
        if (gstin && !GSTIN_REGEX.test(gstin)) {
            errors.gstin = 'Enter a valid 15-character GSTIN';
        }
        if (Number.isNaN(cap) || cap <= 0) {
            errors.capacity = 'Capacity must be greater than 0';
        }
        if (formData.openTime && formData.closeTime && formData.openTime >= formData.closeTime) {
            errors.closeTime = 'Closing time must be later than opening time';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmitForm = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!validateForm()) {
            showAlert({
                type: 'warning',
                title: 'Validation Error',
                message: 'Please resolve highlighted fields before saving.'
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                companyId,
                branchName: formData.branchName.trim(),
                branchCode: formData.branchCode.trim() ? formData.branchCode.trim().toUpperCase() : undefined,
                isMainBranch: canManageMain ? Boolean(formData.isMainBranch) : undefined,
                managerUserId: formData.managerUserId ? Number(formData.managerUserId) : null,
                address: formData.address.trim(),
                city: formData.city.trim(),
                state: formData.state.trim(),
                country: formData.country.trim() || 'India',
                pincode: formData.pincode.trim(),
                phone: formData.phone.trim(),
                contactEmail: formData.contactEmail.trim(),
                gstin: formData.gstin.trim().toUpperCase() || null,
                invoicePrefix: formData.invoicePrefix.trim().toUpperCase() || null,
                timezone: formData.timezone || 'Asia/Kolkata',
                capacity: Number(formData.capacity) || 50,
                openTime: formData.openTime || '06:00',
                closeTime: formData.closeTime || '22:00',
                status: formData.status || 'active'
            };

            if (editingBranch) {
                await branchService.updateBranch(editingBranch.id, payload);
                showAlert({
                    type: 'success',
                    title: 'Branch Updated',
                    message: `Branch "${payload.branchName}" updated successfully.`
                });
            } else {
                await branchService.createBranch(payload);
                showAlert({
                    type: 'success',
                    title: 'Branch Created',
                    message: `Branch "${payload.branchName}" created and initialized.`
                });
            }

            await fetchData();
            await onBranchesChanged?.();
            handleCancelForm();
        } catch (err) {
            console.error('Failed to save branch:', err);
            showAlert({
                type: 'error',
                title: editingBranch ? 'Update Failed' : 'Creation Failed',
                message: err?.message || 'Could not save branch details.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleStatus = useCallback(async (branch) => {
        const nextStatus = branch.status === 'active' ? 'inactive' : 'active';
        try {
            await branchService.toggleBranchStatus(branch.id, nextStatus);
            showAlert({
                type: 'success',
                title: nextStatus === 'active' ? 'Branch Activated' : 'Branch Deactivated',
                message: `"${branch.branchName}" is now ${nextStatus}.`
            });
            await fetchData();
            await onBranchesChanged?.();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Status Change Failed',
                message: err?.message || 'Could not update branch status.'
            });
        }
    }, [fetchData, onBranchesChanged, showAlert]);

    const handleSetMainBranch = useCallback(async (branch) => {
        if (!canManageMain || branch.isMainBranch) return;
        try {
            await branchService.setMainBranch(branch.id);
            showAlert({
                type: 'success',
                title: 'Head Office Updated',
                message: `"${branch.branchName}" is now set as your Main Branch (HQ).`
            });
            await fetchData();
            await onBranchesChanged?.();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Action Failed',
                message: err?.message || 'Could not update Head Office branch.'
            });
        }
    }, [canManageMain, fetchData, onBranchesChanged, showAlert]);

    const handleDeleteClick = useCallback((branch) => {
        if (branch.isMainBranch) {
            showAlert({
                type: 'warning',
                title: 'Cannot Delete Head Office',
                message: 'Set another branch as Head Office before deleting the current Main Branch.'
            });
            return;
        }
        setDeleteModal({
            isOpen: true,
            branchId: branch.id,
            branchName: branch.branchName || branch.name
        });
    }, [showAlert]);

    const handleConfirmDelete = async () => {
        if (!deleteModal.branchId || isDeleting) return;
        setIsDeleting(true);
        try {
            await branchService.deleteBranch(deleteModal.branchId);
            showAlert({
                type: 'success',
                title: 'Branch Deleted',
                message: `Branch "${deleteModal.branchName}" removed successfully.`
            });
            setDeleteModal({ isOpen: false, branchId: null, branchName: '' });
            await fetchData();
            await onBranchesChanged?.();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Delete Failed',
                message: err?.message || 'Could not delete branch.'
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const handleResetFilters = () => {
        setFilterSearch('');
        setFilterStatus('all');
        setFilterCity('all');
    };

    const cityOptions = useMemo(() => {
        const set = new Set();
        branches.forEach((b) => {
            if (b.city) set.add(String(b.city).trim());
        });
        return Array.from(set).sort();
    }, [branches]);

    const filteredBranches = useMemo(() => {
        const q = filterSearch.toLowerCase().trim();
        return branches.filter((b) => {
            const matchesSearch = !q
                || (b.branchName || '').toLowerCase().includes(q)
                || (b.branchCode || '').toLowerCase().includes(q)
                || (b.city || '').toLowerCase().includes(q)
                || (b.address || '').toLowerCase().includes(q)
                || (b.manager?.name || '').toLowerCase().includes(q);
            const matchesStatus = filterStatus === 'all' || String(b.status) === filterStatus;
            const matchesCity = filterCity === 'all' || String(b.city || '').trim() === filterCity;
            return matchesSearch && matchesStatus && matchesCity;
        }).sort((a, b) => {
            if (!sortKey) return 0;
            if (['activeMembersCount', 'staffCount', 'capacity'].includes(sortKey)) {
                const av = Number(a[sortKey] || 0);
                const bv = Number(b[sortKey] || 0);
                return sortDirection === 'asc' ? av - bv : bv - av;
            }
            const av = String(a[sortKey] || '').toLowerCase();
            const bv = String(b[sortKey] || '').toLowerCase();
            return sortDirection === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        });
    }, [branches, filterSearch, filterStatus, filterCity, sortKey, sortDirection]);

    const paginatedBranches = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return filteredBranches.slice(start, start + pagination.rowsPerPage);
    }, [filteredBranches, pagination.currentPage, pagination.rowsPerPage]);

    const kpiStats = useMemo(() => ({
        totalBranches: branches.length,
        activeBranches: branches.filter((b) => b.status === 'active').length,
        totalActiveMembers: branches.reduce((acc, b) => acc + Number(b.activeMembersCount || 0), 0),
        totalAssignedStaff: branches.reduce((acc, b) => acc + Number(b.staffCount || 0), 0)
    }), [branches]);

    return {
        activeTab,
        setActiveTab,
        branches,
        staffUsers,
        cityOptions,
        loading,
        submitting,
        filterSearch,
        setFilterSearch,
        filterStatus,
        setFilterStatus,
        filterCity,
        setFilterCity,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingBranch,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchData,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleSubmitForm,
        handleToggleStatus,
        handleSetMainBranch,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredBranches,
        paginatedBranches,
        kpiStats
    };
};

export default useBranchMasterLogic;
