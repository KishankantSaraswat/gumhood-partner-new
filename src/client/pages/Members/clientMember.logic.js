import { useState, useEffect, useMemo, useCallback } from 'react';
import clientMemberService from '../../services/clientMember.service';
import { clientPlansService } from '../Plans/plans.service';
import { getStoredCompanyId } from '../../services/clientRbac.service';
import branchService, { getStoredActiveBranchId, isAllBranchesMode } from '../../services/branch.service';
import { useAlert } from '../../../context/AlertContext';
import { usePagination, useSorting } from '../../../common';

export const INITIAL_CLIENT_MEMBER_FORM = {
    name: '',
    email: '',
    phone: '',
    password: '',
    gender: 'male', // 'male' | 'female' | 'other'
    age: '',
    height: '',
    weight: '',
    branchId: '',
    planId: '',
    startDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    status: 'active'
};

export const useClientMemberLogic = ({ gym } = {}) => {
    const { showAlert } = useAlert();

    // Tabs: 'list' | 'form'
    const [activeTab, setActiveTab] = useState('list');
    const [members, setMembers] = useState([]);
    const [plans, setPlans] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Filters
    const [filterSearch, setFilterSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterPlan, setFilterPlan] = useState('all');

    // Sorting & Pagination
    const { sortKey, sortDirection, handleSort } = useSorting({ initialSortKey: 'name', initialSortDirection: 'asc' });
    const pagination = usePagination({ initialRowsPerPage: 25 });

    // Create / Edit Member Form State
    const [editingMember, setEditingMember] = useState(null);
    const [editingMemberSummary, setEditingMemberSummary] = useState(null);
    const [editingSummaryLoading, setEditingSummaryLoading] = useState(false);
    const [formData, setFormData] = useState(INITIAL_CLIENT_MEMBER_FORM);
    const [formErrors, setFormErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    // Manual Plan Action Modal (Renew / Upgrade / Downgrade) & Transfer Branch Modal
    const [planModal, setPlanModal] = useState({ isOpen: false, member: null, initialMode: 'RENEW' });
    const [transferModal, setTransferModal] = useState({ isOpen: false, member: null });
    const [cancelScheduleModal, setCancelScheduleModal] = useState({ isOpen: false, memberId: null, changeId: null, planName: '' });
    const [isCancellingSchedule, setIsCancellingSchedule] = useState(false);

    // View Details Modal State
    const [viewModal, setViewModal] = useState({ isOpen: false, member: null, details: null, loading: false });

    // Delete Confirmation Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, memberId: null, memberName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    // Resolve gym ID
    const gymId = useMemo(() => {
        if (gym?.id) return gym.id;
        if (gym?._id) return gym._id;
        return getStoredCompanyId();
    }, [gym]);

    // Initial Data Fetch
    const fetchInitialData = useCallback(async () => {
        if (!gymId) return;
        setLoading(true);
        try {
            const [membersRes, plansRes, branchesRes] = await Promise.all([
                clientMemberService.getMembers({ gymId, page: 1, limit: 100 }),
                clientPlansService.getPlans(gymId).catch(() => ({ plans: [] })),
                branchService.getBranches({ companyId: gymId }).catch(() => ({ branches: [] }))
            ]);

            const membersList = Array.isArray(membersRes.members) 
                ? membersRes.members 
                : (Array.isArray(membersRes.data) ? membersRes.data : []);
            
            const plansList = Array.isArray(plansRes.plans) 
                ? plansRes.plans 
                : (Array.isArray(plansRes.data) ? plansRes.data : []);

            const branchesList = Array.isArray(branchesRes?.branches)
                ? branchesRes.branches
                : (Array.isArray(branchesRes) ? branchesRes : []);

            setMembers(membersList);
            setPlans(plansList);
            setBranches(branchesList);
        } catch (err) {
            console.error('Failed to load gym members or plans:', err);
            showAlert({
                type: 'error',
                title: 'Data Load Failed',
                message: err.message || 'Could not fetch gym members.'
            });
        } finally {
            setLoading(false);
        }
    }, [gymId, showAlert]);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    // Member Form Actions
    const loadEditingMemberSummary = useCallback(async (memberId) => {
        if (!memberId || !gymId) return;
        setEditingSummaryLoading(true);
        try {
            const res = await clientMemberService.getPlanSummary(memberId, gymId);
            setEditingMemberSummary(res);
        } catch (err) {
            console.warn('Could not load editing member plan summary:', err.message);
        } finally {
            setEditingSummaryLoading(false);
        }
    }, [gymId]);

    const handleCreateClick = () => {
        setEditingMember(null);
        setEditingMemberSummary(null);
        const storedActive = getStoredActiveBranchId();
        const defaultBranch = (!isAllBranchesMode() && storedActive && !Number.isNaN(Number(storedActive)))
            ? String(storedActive)
            : (branches.length === 1 ? String(branches[0].id) : '');
        setFormData({
            ...INITIAL_CLIENT_MEMBER_FORM,
            branchId: defaultBranch
        });
        setFormErrors({});
        setShowPassword(false);
        setActiveTab('form');
    };

    const handleEditClick = (member) => {
        setEditingMember(member);
        setEditingMemberSummary(null);
        const fitness = member.fitnessProfile || {};
        const plan = member.plan || {};

        setFormData({
            name: member.name || '',
            email: member.email || '',
            phone: member.phone || '',
            password: '',
            gender: fitness.gender || 'male',
            age: fitness.age !== undefined && fitness.age !== null ? String(fitness.age) : '',
            height: fitness.height !== undefined && fitness.height !== null ? String(fitness.height) : '',
            weight: fitness.weight !== undefined && fitness.weight !== null ? String(fitness.weight) : '',
            planId: plan.planId ? String(plan.planId) : '',
            startDate: plan.purchaseDate ? new Date(plan.purchaseDate).toISOString().split('T')[0] : '',
            expiryDate: plan.expiryDate ? new Date(plan.expiryDate).toISOString().split('T')[0] : '',
            status: member.status || 'active'
        });
        setFormErrors({});
        setShowPassword(false);
        setActiveTab('form');
        loadEditingMemberSummary(member.id);
    };

    const handleCancelForm = () => {
        setEditingMember(null);
        setEditingMemberSummary(null);
        setFormData(INITIAL_CLIENT_MEMBER_FORM);
        setFormErrors({});
        setActiveTab('list');
    };

    // Form Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) {
            errors.name = 'Member Name is required';
        }
        if (!formData.email.trim()) {
            errors.email = 'Email address is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Enter a valid email address';
        }
        if (!formData.phone.trim()) {
            errors.phone = 'Phone number is required';
        } else if (formData.phone.replace(/\D/g, '').length < 10) {
            errors.phone = 'Phone number must have at least 10 digits';
        }
        if (!editingMember && formData.password && formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }
        if (formData.age && (Number(formData.age) < 5 || Number(formData.age) > 120)) {
            errors.age = 'Enter a valid age (5 - 120)';
        }
        if (formData.height && Number(formData.height) < 0) {
            errors.height = 'Height cannot be negative';
        }
        if (formData.weight && Number(formData.weight) < 0) {
            errors.weight = 'Weight cannot be negative';
        }
        if (!editingMember && isAllBranchesMode() && !formData.branchId) {
            errors.branchId = 'Please select a Home Branch for this member';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Submit Member Form (Create / Update)
    const handleSubmitMemberForm = async (e) => {
        if (e) e.preventDefault();
        if (!validateForm()) {
            showAlert({
                type: 'warning',
                title: 'Validation Error',
                message: 'Please resolve errors in the form before submitting.'
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                gymId,
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim(),
                gender: formData.gender,
                age: formData.age ? Number(formData.age) : undefined,
                height: formData.height ? Number(formData.height) : undefined,
                weight: formData.weight ? Number(formData.weight) : undefined,
                status: formData.status
            };

            if (formData.password) {
                payload.password = formData.password;
            }
            // Only assign initial plan when registering a new member;
            // Existing members use dedicated Renew / Upgrade / Downgrade flows.
            if (!editingMember) {
                if (formData.branchId) {
                    payload.branchId = Number(formData.branchId);
                }
                if (formData.planId) {
                    payload.planId = Number(formData.planId);
                }
                if (formData.startDate) {
                    payload.startDate = formData.startDate;
                }
            }

            if (editingMember) {
                await clientMemberService.updateMember(editingMember.id, payload);
                showAlert({
                    type: 'success',
                    title: 'Member Updated',
                    message: `Member profile for "${formData.name}" has been successfully updated.`
                });
            } else {
                await clientMemberService.createMember(payload);
                showAlert({
                    type: 'success',
                    title: 'Member Enrolled',
                    message: `New member "${formData.name}" was registered and credentials provisioned.`
                });
            }

            await fetchInitialData();
            handleCancelForm();
        } catch (err) {
            console.error('Failed to save gym member:', err);
            showAlert({
                type: 'error',
                title: editingMember ? 'Update Failed' : 'Creation Failed',
                message: err.response?.data?.message || err.message || 'Error processing member request.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    // View Details Modal Handler
    const handleViewMember = async (member) => {
        setViewModal({ isOpen: true, member, details: null, loading: true });
        try {
            const res = await clientMemberService.getMemberById(member.id, gymId);
            setViewModal({ isOpen: true, member, details: res.member || res, loading: false });
        } catch (err) {
            console.warn('Could not load detailed member audit, falling back to row cache:', err);
            setViewModal({ isOpen: true, member, details: member, loading: false });
        }
    };

    const handleCloseViewModal = () => {
        setViewModal({ isOpen: false, member: null, details: null, loading: false });
    };

    // Manual Plan Modal, Transfer Modal & Scheduled Cancellation Handlers
    const handleOpenPlanModal = (member, initialMode = 'RENEW') => {
        setPlanModal({ isOpen: true, member, initialMode });
    };

    const handleClosePlanModal = () => {
        setPlanModal({ isOpen: false, member: null, initialMode: 'RENEW' });
    };

    const handleOpenTransferModal = useCallback((member) => {
        setTransferModal({ isOpen: true, member });
    }, []);

    const handleCloseTransferModal = () => {
        setTransferModal({ isOpen: false, member: null });
    };

    const handleTransferSuccess = async () => {
        await fetchInitialData();
    };

    const branchFilteredPlans = useMemo(() => {
        if (!formData.branchId) return plans;
        return plans.filter((p) => !p.branchId || String(p.branchId) === String(formData.branchId));
    }, [plans, formData.branchId]);

    const handlePlanActionSuccess = async () => {
        await fetchInitialData();
        if (editingMember?.id) {
            await loadEditingMemberSummary(editingMember.id);
        }
        if (viewModal.isOpen && viewModal.member?.id) {
            handleViewMember(viewModal.member);
        }
    };

    const handleRequestCancelScheduledChange = (memberId, changeId, planName) => {
        setCancelScheduleModal({ isOpen: true, memberId, changeId, planName });
    };

    const handleConfirmCancelScheduledChange = async () => {
        if (!cancelScheduleModal.memberId || !cancelScheduleModal.changeId || isCancellingSchedule) return;
        setIsCancellingSchedule(true);
        try {
            await clientMemberService.cancelScheduledPlanChange(
                cancelScheduleModal.memberId,
                cancelScheduleModal.changeId,
                { gymId, reason: 'Cancelled by staff from Member Master' }
            );
            showAlert({
                type: 'success',
                title: 'Scheduled change cancelled',
                message: `Scheduled plan change to "${cancelScheduleModal.planName}" was cancelled.`
            });
            setCancelScheduleModal({ isOpen: false, memberId: null, changeId: null, planName: '' });
            await handlePlanActionSuccess();
        } catch (err) {
            showAlert({
                type: 'error',
                title: 'Cancellation failed',
                message: err.response?.message || err.message || 'Could not cancel scheduled plan change.'
            });
        } finally {
            setIsCancellingSchedule(false);
        }
    };

    // Computed expiry preview for new member form
    const computedNewMemberExpiry = useMemo(() => {
        if (editingMember || !formData.planId || !formData.startDate) return '';
        const selected = plans.find((p) => String(p.id) === String(formData.planId));
        if (!selected) return '';
        const days = Number(selected.validity) > 0 ? Number(selected.validity) : 30;
        const dt = new Date(formData.startDate);
        if (Number.isNaN(dt.getTime())) return '';
        dt.setDate(dt.getDate() + days);
        return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }, [editingMember, formData.planId, formData.startDate, plans]);

    // Delete / Deactivate Handler
    const handleDeleteMember = (member) => {
        setDeleteModal({
            isOpen: true,
            memberId: member.id,
            memberName: member.name
        });
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.memberId) return;
        setIsDeleting(true);
        try {
            await clientMemberService.deleteMember(deleteModal.memberId, gymId);
            showAlert({
                type: 'success',
                title: 'Member Removed',
                message: `Member "${deleteModal.memberName}" was deactivated and active plans expired.`
            });
            setDeleteModal({ isOpen: false, memberId: null, memberName: '' });
            await fetchInitialData();
        } catch (err) {
            console.error('Failed to deactivate member:', err);
            showAlert({
                type: 'error',
                title: 'Deactivation Failed',
                message: err.response?.data?.message || err.message || 'Could not deactivate member.'
            });
        } finally {
            setIsDeleting(false);
        }
    };

    // Reset Filters
    const handleResetFilters = () => {
        setFilterSearch('');
        setFilterStatus('all');
        setFilterPlan('all');
    };

    // Filtered Members
    const filteredMembers = useMemo(() => {
        return members.filter((member) => {
            if (filterStatus !== 'all' && member.status !== filterStatus) return false;
            if (filterPlan !== 'all') {
                const memberPlanId = String(member.plan?.planId || member.plan?.id || '');
                if (memberPlanId !== String(filterPlan)) return false;
            }
            if (filterSearch.trim()) {
                const s = filterSearch.toLowerCase().trim();
                const nameMatches = (member.name || '').toLowerCase().includes(s);
                const emailMatches = (member.email || '').toLowerCase().includes(s);
                const phoneMatches = (member.phone || '').includes(s);
                const planMatches = (member.plan?.planName || '').toLowerCase().includes(s);
                if (!nameMatches && !emailMatches && !phoneMatches && !planMatches) return false;
            }
            return true;
        });
    }, [members, filterStatus, filterPlan, filterSearch]);

    // Sorted Members
    const sortedMembers = useMemo(() => {
        const sorted = [...filteredMembers];
        sorted.sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];

            if (sortKey === 'name') {
                valA = (a.name || '').toLowerCase();
                valB = (b.name || '').toLowerCase();
            } else if (sortKey === 'email') {
                valA = (a.email || '').toLowerCase();
                valB = (b.email || '').toLowerCase();
            } else if (sortKey === 'planName') {
                valA = (a.plan?.planName || '').toLowerCase();
                valB = (b.plan?.planName || '').toLowerCase();
            } else if (sortKey === 'remainingDays') {
                valA = a.plan?.remainingDays ?? -1;
                valB = b.plan?.remainingDays ?? -1;
            } else if (sortKey === 'joinedAt') {
                valA = new Date(a.joinedAt || 0).getTime();
                valB = new Date(b.joinedAt || 0).getTime();
            }

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredMembers, sortKey, sortDirection]);

    // Paginated Members
    const paginatedMembers = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedMembers.slice(start, start + pagination.rowsPerPage);
    }, [sortedMembers, pagination.currentPage, pagination.rowsPerPage]);

    // KPI Counters
    const kpiStats = useMemo(() => {
        const total = members.length;
        const activeCount = members.filter(m => m.status === 'active').length;
        const inactiveCount = members.filter(m => m.status === 'inactive').length;
        const withPlanCount = members.filter(m => m.plan && !m.plan.isExpired).length;
        return { total, activeCount, inactiveCount, withPlanCount };
    }, [members]);

    return {
        gymId,
        activeTab,
        setActiveTab,
        members,
        plans,
        branches,
        branchFilteredPlans,
        loading,
        submitting,
        filterSearch,
        setFilterSearch,
        filterStatus,
        setFilterStatus,
        filterPlan,
        setFilterPlan,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingMember,
        setEditingMember,
        editingMemberSummary,
        editingSummaryLoading,
        formData,
        setFormData,
        formErrors,
        showPassword,
        setShowPassword,
        planModal,
        handleOpenPlanModal,
        handleClosePlanModal,
        transferModal,
        handleOpenTransferModal,
        handleCloseTransferModal,
        handleTransferSuccess,
        handlePlanActionSuccess,
        cancelScheduleModal,
        setCancelScheduleModal,
        isCancellingSchedule,
        handleRequestCancelScheduledChange,
        handleConfirmCancelScheduledChange,
        computedNewMemberExpiry,
        viewModal,
        handleViewMember,
        handleCloseViewModal,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchInitialData,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleSubmitMemberForm,
        handleDeleteMember,
        handleConfirmDelete,
        handleResetFilters,
        filteredMembers,
        paginatedMembers,
        kpiStats
    };
};

export default useClientMemberLogic;
