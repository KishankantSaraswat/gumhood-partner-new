import { useState, useEffect, useMemo } from 'react';
import clientRbacService, { getStoredCompanyId } from '../../services/clientRbac.service';
import branchService from '../../services/branch.service';
import { useAlert } from '../../../context/AlertContext';
import { usePagination, useSorting } from '../../../common';

export const INITIAL_CLIENT_USER_FORM = {
    name: '',
    email: '',
    phone: '',
    phone_code: '+91',
    login_id: '',
    password: '',
    groupId: '',
    managerId: '',
    isCompanyOwner: false,
    status: true,
    branchAssignments: []
};

export const useClientUserMasterLogic = ({ onNavigate } = {}) => {
    const { showAlert } = useAlert();

    // Tabs: 'list' | 'form'
    const [activeTab, setActiveTab] = useState('list');
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Filters
    const [filterUsername, setFilterUsername] = useState('');
    const [filterLoginId, setFilterLoginId] = useState('');
    const [filterPhone, setFilterPhone] = useState('');
    const [filterGroup, setFilterGroup] = useState('all');
    const [filterBranch, setFilterBranch] = useState('all');
    const [filterManager, setFilterManager] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    // Sorting & Pagination
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'name', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 25 });

    // Create / Edit User Form State
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState(INITIAL_CLIENT_USER_FORM);
    const [formErrors, setFormErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    // Delete Confirmation Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: null, userName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const companyId = getStoredCompanyId();
            const [usersData, groupsData, branchesData] = await Promise.all([
                clientRbacService.getUsers(companyId),
                clientRbacService.getGroups(companyId),
                branchService.getBranches({ companyId }).catch(() => ({ branches: [] }))
            ]);

            const usersList = Array.isArray(usersData) ? usersData : (usersData.users || usersData.data || []);
            const groupsList = Array.isArray(groupsData) ? groupsData : (groupsData.groups || groupsData.data || []);
            const branchesList = Array.isArray(branchesData?.branches)
                ? branchesData.branches
                : (Array.isArray(branchesData) ? branchesData : []);

            setUsers(usersList);
            setGroups(groupsList);
            setBranches(branchesList);
        } catch (err) {
            console.error('Failed to load client staff users or groups:', err);
            showAlert({
                type: 'error',
                title: 'Data Load Failed',
                message: err.message || 'Could not fetch company users or roles.'
            });
        } finally {
            setLoading(false);
        }
    };

    // User Form actions
    const handleCreateClick = () => {
        setEditingUser(null);
        const storedActive = localStorage.getItem('active_branch_id');
        const preferredBranch = branches.find((b) => String(b.id) === String(storedActive)) || branches[0];
        const defaultAssignments = preferredBranch
            ? [{ branchId: Number(preferredBranch.id), isDefault: true, branchGroupId: '' }]
            : [];
        setFormData({
            ...INITIAL_CLIENT_USER_FORM,
            groupId: groups.length > 0 ? String(groups[0].id) : '',
            branchAssignments: defaultAssignments
        });
        setFormErrors({});
        setShowPassword(false);
        setActiveTab('form');
    };

    const handleEditClick = async (user) => {
        setEditingUser(user);
        const initialAssignments = Array.isArray(user.assignedBranches)
            ? user.assignedBranches.map((ab) => ({
                branchId: Number(ab.branchId),
                isDefault: Boolean(ab.isDefault),
                branchGroupId: ab.branchGroupId ? String(ab.branchGroupId) : ''
            }))
            : [];

        setFormData({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            phone_code: user.phone_code || '+91',
            login_id: user.login_id || user.username || user.loginId || user.email?.split('@')[0] || '',
            password: '',
            groupId: user.groupId || user.group_id ? String(user.groupId || user.group_id) : '',
            managerId: user.managerId || user.manager_id ? String(user.managerId || user.manager_id) : '',
            isCompanyOwner: Boolean(user.isCompanyOwner || user.is_company_owner),
            status: user.status !== false && user.status !== 0,
            branchAssignments: initialAssignments
        });
        setFormErrors({});
        setShowPassword(false);
        setActiveTab('form');

        if (!user.isCompanyOwner && !user.is_company_owner) {
            try {
                const res = await branchService.getUserBranches(user.id);
                if (Array.isArray(res?.branches)) {
                    const loadedAssignments = res.branches
                        .filter((b) => b.assigned)
                        .map((b) => ({
                            branchId: Number(b.branchId),
                            isDefault: Boolean(b.isDefault),
                            branchGroupId: b.branchGroupId ? String(b.branchGroupId) : ''
                        }));
                    setFormData((prev) => ({
                        ...prev,
                        branchAssignments: loadedAssignments
                    }));
                }
            } catch (err) {
                console.warn('Could not load user branch details:', err?.message);
            }
        }
    };

    const handleToggleBranchAssignment = (branchId) => {
        const numericId = Number(branchId);
        setFormData((prev) => {
            const current = prev.branchAssignments || [];
            const exists = current.some((item) => Number(item.branchId) === numericId);
            let next;
            if (exists) {
                next = current.filter((item) => Number(item.branchId) !== numericId);
                if (next.length > 0 && !next.some((item) => item.isDefault)) {
                    next[0] = { ...next[0], isDefault: true };
                }
            } else {
                next = [
                    ...current,
                    {
                        branchId: numericId,
                        isDefault: current.length === 0,
                        branchGroupId: ''
                    }
                ];
            }
            return { ...prev, branchAssignments: next };
        });
    };

    const handleSetDefaultBranch = (branchId) => {
        const numericId = Number(branchId);
        setFormData((prev) => ({
            ...prev,
            branchAssignments: (prev.branchAssignments || []).map((item) => ({
                ...item,
                isDefault: Number(item.branchId) === numericId
            }))
        }));
    };

    const handleChangeBranchRole = (branchId, branchGroupId) => {
        const numericId = Number(branchId);
        setFormData((prev) => ({
            ...prev,
            branchAssignments: (prev.branchAssignments || []).map((item) =>
                Number(item.branchId) === numericId
                    ? { ...item, branchGroupId: branchGroupId || '' }
                    : item
            )
        }));
    };

    const handleCancelForm = () => {
        setEditingUser(null);
        setFormData(INITIAL_CLIENT_USER_FORM);
        setFormErrors({});
        setActiveTab('list');
    };

    // Form Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) {
            errors.name = 'User Name is required';
        }
        if (!formData.email.trim()) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Enter a valid email address';
        }
        if (!formData.phone.trim()) {
            errors.phone = 'Phone number is required';
        }
        if (!formData.login_id.trim()) {
            errors.login_id = 'Login ID is required';
        }
        if (!editingUser && !formData.password.trim()) {
            errors.password = 'Password is required for new user';
        } else if (formData.password && formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }
        if (!formData.groupId) {
            errors.groupId = 'Please select a User Group';
        }
        if (!formData.isCompanyOwner && branches.length > 0 && (!Array.isArray(formData.branchAssignments) || formData.branchAssignments.length === 0)) {
            errors.branchAssignments = 'Assign at least one branch to this staff user';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Submit handler
    const handleSubmitUserForm = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const companyId = getStoredCompanyId();
            const rawAssignments = formData.branchAssignments || [];
            const hasDefault = rawAssignments.some((b) => b.isDefault);
            const normalizedAssignments = formData.isCompanyOwner
                ? []
                : rawAssignments.map((b, idx) => ({
                    branchId: Number(b.branchId),
                    isDefault: hasDefault ? Boolean(b.isDefault) : idx === 0,
                    branchGroupId: b.branchGroupId ? Number(b.branchGroupId) : null
                }));

            const payload = {
                ...formData,
                companyId,
                branchAssignments: normalizedAssignments
            };

            if (editingUser) {
                await clientRbacService.updateUser(editingUser.id, payload);
                showAlert({
                    type: 'success',
                    title: 'User Updated',
                    message: `User "${formData.name}" has been updated successfully.`
                });
            } else {
                await clientRbacService.createUser(payload);
                showAlert({
                    type: 'success',
                    title: 'User Created',
                    message: `User "${formData.name}" has been created successfully.`
                });
            }

            await fetchInitialData();
            handleCancelForm();
        } catch (err) {
            console.error('Failed to submit user:', err);
            showAlert({
                type: 'error',
                title: editingUser ? 'Update Failed' : 'Creation Failed',
                message: err.message || 'Operation failed. Please try again.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    // Delete actions
    const handleDeleteUser = (user) => {
        setDeleteModal({
            isOpen: true,
            userId: user.id,
            userName: user.name || user.email
        });
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.userId) return;
        setIsDeleting(true);
        try {
            await clientRbacService.deleteUser(deleteModal.userId);
            showAlert({
                type: 'success',
                title: 'User Deleted',
                message: `User "${deleteModal.userName}" was removed successfully.`
            });
            setDeleteModal({ isOpen: false, userId: null, userName: '' });
            await fetchInitialData();
        } catch (err) {
            console.error('Failed to delete user:', err);
            showAlert({
                type: 'error',
                title: 'Delete Failed',
                message: err.message || 'Could not delete user.'
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const handleResetFilters = () => {
        setFilterUsername('');
        setFilterLoginId('');
        setFilterPhone('');
        setFilterGroup('all');
        setFilterBranch('all');
        setFilterManager('all');
        setFilterStatus('all');
    };

    // Filtered data calculation
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            if (filterUsername && !user.name?.toLowerCase().includes(filterUsername.toLowerCase())) return false;
            if (filterLoginId && !(user.login_id || user.username || user.loginId)?.toLowerCase().includes(filterLoginId.toLowerCase())) return false;
            if (filterPhone && !user.phone?.includes(filterPhone)) return false;
            if (filterGroup !== 'all' && String(user.groupId || user.group_id) !== String(filterGroup)) return false;
            if (filterBranch !== 'all') {
                const isOwner = Boolean(user.isCompanyOwner || user.is_company_owner);
                const assigned = Array.isArray(user.assignedBranches) ? user.assignedBranches : [];
                if (!isOwner && !assigned.some(b => String(b.branchId) === String(filterBranch))) {
                    return false;
                }
            }
            if (filterManager !== 'all' && String(user.managerId || user.manager_id) !== String(filterManager)) return false;
            if (filterStatus !== 'all') {
                const isActive = user.status !== false && user.status !== 0;
                if (filterStatus === 'active' && !isActive) return false;
                if (filterStatus === 'inactive' && isActive) return false;
            }
            return true;
        }).sort((a, b) => {
            const valA = a[sortKey] || '';
            const valB = b[sortKey] || '';
            if (sortDirection === 'asc') return String(valA).localeCompare(String(valB));
            return String(valB).localeCompare(String(valA));
        });
    }, [users, filterUsername, filterLoginId, filterPhone, filterGroup, filterBranch, filterManager, filterStatus, sortKey, sortDirection]);

    const paginatedUsers = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return filteredUsers.slice(start, start + pagination.rowsPerPage);
    }, [filteredUsers, pagination.currentPage, pagination.rowsPerPage]);

    return {
        activeTab,
        setActiveTab,
        users,
        groups,
        branches,
        loading,
        submitting,
        filterUsername,
        setFilterUsername,
        filterLoginId,
        setFilterLoginId,
        filterPhone,
        setFilterPhone,
        filterGroup,
        setFilterGroup,
        filterBranch,
        setFilterBranch,
        filterManager,
        setFilterManager,
        filterStatus,
        setFilterStatus,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingUser,
        setEditingUser,
        formData,
        setFormData,
        formErrors,
        showPassword,
        setShowPassword,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchInitialData,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleSubmitUserForm,
        handleToggleBranchAssignment,
        handleSetDefaultBranch,
        handleChangeBranchRole,
        handleDeleteUser,
        handleConfirmDelete,
        handleResetFilters,
        filteredUsers,
        paginatedUsers
    };
};

export default useClientUserMasterLogic;

