import { useState, useEffect, useMemo, useCallback } from 'react';
import { CreditCard, Sliders, ShieldCheck } from 'lucide-react';
import { usePagination, useSorting } from '../../../common';
import platformBillingService from '../../services/platformBilling.service';
import { globalMenuService } from '../../services/menu.service';
import { useAlert } from '../../../context/AlertContext';

export const DEFAULT_PLAN_FEATURES = {
    allowMultiBranch: true,
    allowBranchPermissions: true,
    allowDynamicPaymentGateway: true,
    allowFinancialAccounting: true,
    allowWorkoutManagement: true,
    allowCustomBranding: false,
    allowReportsExport: true
};

export const INITIAL_PLAN_FORM = {
    code: '',
    name: '',
    tagline: '',
    description: '',
    billingCycle: 'monthly',
    duration: '30',
    trialDays: '7',
    graceDays: '5',
    price: '',
    discountPercent: '0',
    taxPercent: '18',
    isTaxInclusive: false,
    maxBranches: '3',
    unlimitedBranches: false,
    maxStaffUsers: '15',
    unlimitedStaffUsers: false,
    maxMembers: '500',
    unlimitedMembers: false,
    maxMembershipPlans: '15',
    unlimitedMembershipPlans: false,
    sortOrder: '1',
    isPopular: false,
    isPublic: true,
    isActive: true,
    syncSubscribedCompanies: true,
    featuresJson: { ...DEFAULT_PLAN_FEATURES }
};

export const PLAN_FORM_TABS = [
    { id: 'pricing', label: 'Pricing & Validity', icon: CreditCard },
    { id: 'quotas', label: 'Quotas & Features', icon: Sliders },
    { id: 'rights', label: 'Included Module Rights', icon: ShieldCheck }
];

const CYCLE_DAY_DEFAULTS = {
    monthly: '30',
    quarterly: '90',
    half_yearly: '180',
    yearly: '365'
};

export function useAdminPlansLogic() {
    const { showAlert } = useAlert();
    const [viewMode, setViewMode] = useState('list');
    const [formTab, setFormTab] = useState('pricing');
    const [plans, setPlans] = useState([]);
    const [clientMenus, setClientMenus] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { sortKey, sortDirection, handleSort } = useSorting({
        initialSortKey: 'sortOrder',
        initialSortDirection: 'asc'
    });
    const pagination = usePagination({ initialRowsPerPage: 25 });

    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_PLAN_FORM);
    const [planRights, setPlanRights] = useState({});
    const [errors, setErrors] = useState({});
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    const loadClientMenus = useCallback(async () => {
        try {
            const list = await globalMenuService.getAllClientMenu({ asTree: false });
            setClientMenus(Array.isArray(list) ? list : []);
            return Array.isArray(list) ? list : [];
        } catch (err) {
            console.warn('Could not load client menus:', err.message);
            return [];
        }
    }, []);

    const loadPlans = useCallback(async () => {
        setLoading(true);
        try {
            const list = await platformBillingService.getAllPlans({ includeInactive: true });
            setPlans(Array.isArray(list) ? list : []);
        } catch (err) {
            showAlert({ type: 'error', title: 'Load Failed', message: err.message || 'Unable to load plans.' });
        } finally {
            setLoading(false);
        }
    }, [showAlert]);

    useEffect(() => {
        loadPlans();
        loadClientMenus();
    }, [loadPlans, loadClientMenus]);

    const buildRightsMapFromMenus = (menuList, defaultGranted = true) => {
        const next = {};
        (menuList || []).forEach((m) => {
            next[String(m.id)] = {
                view_right: defaultGranted,
                add_right: defaultGranted,
                edit_right: defaultGranted,
                excel_right: defaultGranted,
                delete_right: false
            };
        });
        return next;
    };

    const handleOpenCreate = async () => {
        const menus = clientMenus.length > 0 ? clientMenus : await loadClientMenus();
        setEditingId(null);
        setFormData(INITIAL_PLAN_FORM);
        setPlanRights(buildRightsMapFromMenus(menus, true));
        setErrors({});
        setFormTab('pricing');
        setViewMode('form');
    };

    const handleOpenEdit = async (plan, initialTab = 'pricing') => {
        setLoading(true);
        try {
            const [details, menus] = await Promise.all([
                platformBillingService.getPlanById(plan.id),
                clientMenus.length > 0 ? Promise.resolve(clientMenus) : loadClientMenus()
            ]);

            setEditingId(details.id);
            setFormData({
                code: details.code || '',
                name: details.name || '',
                tagline: details.tagline || '',
                description: details.description || '',
                billingCycle: details.billingCycle || 'monthly',
                duration: String(details.duration || 30),
                trialDays: String(details.trialDays ?? 0),
                graceDays: String(details.graceDays ?? 5),
                price: String(details.price ?? ''),
                discountPercent: String(details.discountPercent ?? 0),
                taxPercent: String(details.taxPercent ?? 18),
                isTaxInclusive: Boolean(details.isTaxInclusive),
                maxBranches: details.maxBranches === null || details.maxBranches < 0 ? '' : String(details.maxBranches),
                unlimitedBranches: details.maxBranches === null || details.maxBranches < 0,
                maxStaffUsers: details.maxStaffUsers === null || details.maxStaffUsers < 0 ? '' : String(details.maxStaffUsers),
                unlimitedStaffUsers: details.maxStaffUsers === null || details.maxStaffUsers < 0,
                maxMembers: details.maxMembers === null || details.maxMembers < 0 ? '' : String(details.maxMembers),
                unlimitedMembers: details.maxMembers === null || details.maxMembers < 0,
                maxMembershipPlans: details.maxMembershipPlans === null || details.maxMembershipPlans < 0 ? '' : String(details.maxMembershipPlans),
                unlimitedMembershipPlans: details.maxMembershipPlans === null || details.maxMembershipPlans < 0,
                sortOrder: String(details.sortOrder ?? 0),
                isPopular: Boolean(details.isPopular),
                isPublic: details.isPublic !== false,
                isActive: details.isActive !== false,
                syncSubscribedCompanies: false,
                featuresJson: { ...DEFAULT_PLAN_FEATURES, ...(details.featuresJson || {}) }
            });

            const rightsMap = buildRightsMapFromMenus(menus, false);
            (details.rights || []).forEach((r) => {
                rightsMap[String(r.page_id)] = {
                    view_right: Boolean(r.rights?.view_right),
                    add_right: Boolean(r.rights?.add_right),
                    edit_right: Boolean(r.rights?.edit_right),
                    excel_right: Boolean(r.rights?.excel_right),
                    delete_right: Boolean(r.rights?.delete_right)
                };
            });
            setPlanRights(rightsMap);
            setErrors({});
            setFormTab(initialTab);
            setViewMode('form');
        } catch (err) {
            showAlert({ type: 'error', title: 'Load Error', message: err.message || 'Unable to load plan details.' });
        } finally {
            setLoading(false);
        }
    };

    const handleFieldChange = (field, value) => {
        setFormData((prev) => {
            const next = { ...prev, [field]: value };
            if (field === 'billingCycle' && CYCLE_DAY_DEFAULTS[value]) {
                next.duration = CYCLE_DAY_DEFAULTS[value];
            }
            return next;
        });
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const handleFeatureToggle = (featureKey, checked) => {
        setFormData((prev) => ({
            ...prev,
            featuresJson: {
                ...prev.featuresJson,
                [featureKey]: checked
            }
        }));
    };

    const handleRightToggle = (pageId, action, checked) => {
        const pid = String(pageId);
        setPlanRights((prev) => {
            const cur = prev[pid] ? { ...prev[pid] } : {
                view_right: false,
                add_right: false,
                edit_right: false,
                excel_right: false,
                delete_right: false
            };

            if (action === 'all') {
                cur.view_right = checked;
                cur.add_right = checked;
                cur.edit_right = checked;
                cur.excel_right = checked;
                cur.delete_right = checked;
            } else if (action === 'view_right') {
                cur.view_right = checked;
                if (!checked) {
                    cur.add_right = false;
                    cur.edit_right = false;
                    cur.excel_right = false;
                    cur.delete_right = false;
                }
            } else {
                cur[action] = checked;
                if (checked) cur.view_right = true;
            }

            return { ...prev, [pid]: cur };
        });
    };

    const handleColumnRightToggle = (action) => {
        const allChecked = clientMenus.length > 0 && clientMenus.every((m) => {
            const r = planRights[String(m.id)];
            if (!r) return false;
            return action === 'all'
                ? r.view_right && r.add_right && r.edit_right && r.excel_right && r.delete_right
                : Boolean(r[action]);
        });
        const nextVal = !allChecked;
        setPlanRights((prev) => {
            const updated = { ...prev };
            clientMenus.forEach((m) => {
                const pid = String(m.id);
                const cur = updated[pid] ? { ...updated[pid] } : {};
                if (action === 'all') {
                    updated[pid] = {
                        view_right: nextVal,
                        add_right: nextVal,
                        edit_right: nextVal,
                        excel_right: nextVal,
                        delete_right: nextVal
                    };
                } else if (action === 'view_right') {
                    updated[pid] = {
                        ...cur,
                        view_right: nextVal,
                        add_right: nextVal ? Boolean(cur.add_right) : false,
                        edit_right: nextVal ? Boolean(cur.edit_right) : false,
                        excel_right: nextVal ? Boolean(cur.excel_right) : false,
                        delete_right: nextVal ? Boolean(cur.delete_right) : false
                    };
                } else {
                    updated[pid] = {
                        ...cur,
                        [action]: nextVal,
                        view_right: nextVal ? true : Boolean(cur.view_right)
                    };
                }
            });
            return updated;
        });
    };

    const validateForm = () => {
        const errs = {};
        if (!formData.name?.trim()) errs.name = 'Plan name is required.';
        if (!formData.duration || Number(formData.duration) <= 0) errs.duration = 'Duration must be greater than 0 days.';
        if (formData.price === '' || Number(formData.price) < 0 || Number.isNaN(Number(formData.price))) {
            errs.price = 'Enter a valid non-negative price.';
        }
        if (Number(formData.taxPercent) < 0 || Number(formData.taxPercent) > 100) {
            errs.taxPercent = 'GST % must be between 0 and 100.';
        }
        if (!formData.unlimitedBranches && Number(formData.maxBranches) < 1) {
            errs.maxBranches = 'Branches quota must be at least 1 or marked Unlimited.';
        }
        setErrors(errs);
        if (Object.keys(errs).length > 0) {
            if (errs.maxBranches) setFormTab('quotas');
            else setFormTab('pricing');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const rightsArray = Object.entries(planRights).map(([pageId, flags]) => ({
                page_id: Number(pageId),
                view_right: Boolean(flags.view_right),
                add_right: Boolean(flags.add_right),
                edit_right: Boolean(flags.edit_right),
                excel_right: Boolean(flags.excel_right),
                delete_right: Boolean(flags.delete_right)
            }));

            const payload = {
                code: formData.code?.trim() || undefined,
                name: formData.name.trim(),
                tagline: formData.tagline?.trim() || null,
                description: formData.description?.trim() || null,
                billingCycle: formData.billingCycle,
                duration: parseInt(formData.duration, 10),
                trialDays: parseInt(formData.trialDays || 0, 10),
                graceDays: parseInt(formData.graceDays || 0, 10),
                price: Number(formData.price),
                discountPercent: Number(formData.discountPercent || 0),
                taxPercent: Number(formData.taxPercent || 0),
                isTaxInclusive: Boolean(formData.isTaxInclusive),
                maxBranches: formData.unlimitedBranches ? null : parseInt(formData.maxBranches, 10),
                maxStaffUsers: formData.unlimitedStaffUsers ? null : parseInt(formData.maxStaffUsers || 1, 10),
                maxMembers: formData.unlimitedMembers ? null : parseInt(formData.maxMembers || 1, 10),
                maxMembershipPlans: formData.unlimitedMembershipPlans ? null : parseInt(formData.maxMembershipPlans || 1, 10),
                featuresJson: formData.featuresJson,
                sortOrder: parseInt(formData.sortOrder || 0, 10),
                isPopular: Boolean(formData.isPopular),
                isPublic: Boolean(formData.isPublic),
                isActive: Boolean(formData.isActive),
                syncSubscribedCompanies: Boolean(formData.syncSubscribedCompanies),
                rights: rightsArray
            };

            if (editingId) {
                await platformBillingService.updatePlan(editingId, payload);
                showAlert({ type: 'success', title: 'Plan Updated', message: `Plan '${payload.name}' updated cleanly.` });
            } else {
                await platformBillingService.createPlan(payload);
                showAlert({ type: 'success', title: 'Plan Created', message: `Plan '${payload.name}' created with module rights.` });
            }

            await loadPlans();
            setViewMode('list');
            setEditingId(null);
        } catch (err) {
            showAlert({ type: 'error', title: 'Save Failed', message: err.message || 'Unable to save subscription plan.' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.id) return;
        setIsDeleting(true);
        try {
            await platformBillingService.deletePlan(deleteModal.id);
            showAlert({ type: 'success', title: 'Plan Deactivated', message: `'${deleteModal.name}' has been deactivated.` });
            setDeleteModal({ isOpen: false, id: null, name: '' });
            await loadPlans();
        } catch (err) {
            showAlert({ type: 'error', title: 'Action Failed', message: err.message || 'Could not deactivate plan.' });
        } finally {
            setIsDeleting(false);
        }
    };

    const filteredPlans = useMemo(() => {
        return plans.filter((p) => {
            const matchesSearch = !searchText.trim() ||
                (p.name || '').toLowerCase().includes(searchText.toLowerCase()) ||
                (p.code || '').toLowerCase().includes(searchText.toLowerCase());
            const matchesStatus = statusFilter === 'all'
                ? true
                : (statusFilter === 'active' ? Boolean(p.isActive) : !p.isActive);
            return matchesSearch && matchesStatus;
        });
    }, [plans, searchText, statusFilter]);

    const sortedPlans = useMemo(() => {
        if (!sortKey) return filteredPlans;
        return [...filteredPlans].sort((a, b) => {
            let va = a[sortKey] ?? '';
            let vb = b[sortKey] ?? '';
            if (typeof va === 'string') va = va.toLowerCase();
            if (typeof vb === 'string') vb = vb.toLowerCase();
            if (va < vb) return sortDirection === 'asc' ? -1 : 1;
            if (va > vb) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredPlans, sortKey, sortDirection]);

    const paginatedPlans = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedPlans.slice(start, start + pagination.rowsPerPage);
    }, [sortedPlans, pagination.currentPage, pagination.rowsPerPage]);

    return {
        viewMode,
        setViewMode,
        formTab,
        setFormTab,
        plans,
        clientMenus,
        loading,
        submitting,
        searchText,
        setSearchText,
        statusFilter,
        setStatusFilter,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        filteredPlans,
        paginatedPlans,
        editingId,
        setEditingId,
        formData,
        planRights,
        errors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        loadPlans,
        handleOpenCreate,
        handleOpenEdit,
        handleFieldChange,
        handleFeatureToggle,
        handleRightToggle,
        handleColumnRightToggle,
        handleSubmit,
        handleConfirmDelete
    };
}
