import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { usePagination, useSorting } from '../../../common';
import platformBillingService from '../../services/platformBilling.service';
import { useAlert } from '../../../context/AlertContext';

export const SUBSCRIPTION_FILTERS = [
    { key: 'all', label: 'All Companies' },
    { key: 'active', label: 'Active' },
    { key: 'trial', label: 'On Trial' },
    { key: 'expiring_7', label: 'Expiring ≤ 7d' },
    { key: 'expiring_15', label: 'Expiring ≤ 15d' },
    { key: 'grace', label: 'In Grace' },
    { key: 'expired', label: 'Expired' },
    { key: 'pending_payment', label: 'Pending Payment' },
    { key: 'suspended', label: 'Suspended' }
];

export function useSubscriptionsLogic() {
    const { showAlert } = useAlert();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const [subscriptions, setSubscriptions] = useState([]);
    const [summary, setSummary] = useState({});
    const [plans, setPlans] = useState([]);

    const [activeFilter, setActiveFilter] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [planFilter, setPlanFilter] = useState('all');

    const { sortKey, sortDirection, handleSort } = useSorting({
        initialSortKey: 'companyName',
        initialSortDirection: 'asc'
    });
    const pagination = usePagination({ initialRowsPerPage: 25 });

    // Action Modals
    const [renewModal, setRenewModal] = useState({ isOpen: false, company: null });
    const [renewForm, setRenewForm] = useState({
        targetPlanId: '',
        actionType: 'renew',
        cycles: '1',
        manualDiscount: '0',
        paymentMode: 'upi',
        amountPaid: '',
        referenceNo: '',
        notes: '',
        syncRights: true,
        forceSyncRights: false
    });
    const [renewPreview, setRenewPreview] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [actionSubmitting, setActionSubmitting] = useState(false);

    const [extendModal, setExtendModal] = useState({ isOpen: false, company: null });
    const [extendForm, setExtendForm] = useState({
        extendDays: '15',
        extendGraceDays: '0',
        notes: '',
        maxBranches: '',
        maxStaffUsers: '',
        maxMembers: '',
        maxMembershipPlans: ''
    });

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        company: null,
        targetStatus: 'suspended'
    });

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [subRes, planList] = await Promise.all([
                platformBillingService.getSubscriptions({
                    filter: activeFilter,
                    search: searchText,
                    planId: planFilter
                }),
                platformBillingService.getAllPlans({ includeInactive: false })
            ]);
            setSubscriptions(subRes.subscriptions || []);
            setSummary(subRes.summary || {});
            setPlans(planList || []);
        } catch (err) {
            showAlert({ type: 'error', title: 'Load Error', message: err.message || 'Failed to load company subscriptions.' });
        } finally {
            setLoading(false);
        }
    }, [activeFilter, searchText, planFilter, showAlert]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Auto-open modal if navigated from Company Master (?companyId=...)
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const targetId = params.get('companyId');
        if (targetId && subscriptions.length > 0 && !renewModal.isOpen) {
            const match = subscriptions.find((s) => String(s.companyId) === String(targetId));
            if (match) {
                openRenewModal(match);
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.search, subscriptions.length]);

    const fetchPreview = useCallback(async (companyId, formState) => {
        if (!companyId || !formState.targetPlanId) {
            setRenewPreview(null);
            return;
        }
        setPreviewLoading(true);
        try {
            const res = await platformBillingService.previewSubscriptionAction(companyId, {
                targetPlanId: Number(formState.targetPlanId),
                actionType: formState.actionType,
                cycles: Number(formState.cycles || 1),
                manualDiscount: Number(formState.manualDiscount || 0)
            });
            setRenewPreview(res.preview || null);
            setRenewForm((prev) => ({
                ...prev,
                amountPaid: res.preview ? String(res.preview.netPayable) : prev.amountPaid
            }));
        } catch (err) {
            console.warn('Preview failed:', err.message);
        } finally {
            setPreviewLoading(false);
        }
    }, []);

    const openRenewModal = (companyRow) => {
        const defaultPlanId = String(companyRow.plan?.id || plans[0]?.id || '');
        const defaultAction = companyRow.plan ? 'renew' : 'new';
        const initial = {
            targetPlanId: defaultPlanId,
            actionType: defaultAction,
            cycles: '1',
            manualDiscount: '0',
            paymentMode: 'upi',
            amountPaid: '',
            referenceNo: '',
            notes: '',
            syncRights: true,
            forceSyncRights: false
        };
        setRenewForm(initial);
        setRenewModal({ isOpen: true, company: companyRow });
        if (defaultPlanId) {
            fetchPreview(companyRow.companyId, initial);
        }
    };

    const handleRenewFormChange = (field, value) => {
        setRenewForm((prev) => {
            const next = { ...prev, [field]: value };
            if (['targetPlanId', 'actionType', 'cycles', 'manualDiscount'].includes(field) && renewModal.company) {
                fetchPreview(renewModal.company.companyId, next);
            }
            return next;
        });
    };

    const handleSubmitRenew = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        if (!renewModal.company || !renewForm.targetPlanId) return;

        setActionSubmitting(true);
        try {
            if (renewForm.actionType === 'pending_payment' || renewForm.actionType === 'trial') {
                await platformBillingService.assignPlan({
                    companyId: renewModal.company.companyId,
                    planId: Number(renewForm.targetPlanId),
                    billingMode: renewForm.actionType === 'trial' ? 'trial' : 'pending_payment',
                    cycles: Number(renewForm.cycles || 1),
                    manualDiscount: Number(renewForm.manualDiscount || 0),
                    notes: renewForm.notes,
                    syncRights: renewForm.syncRights,
                    forceSyncRights: renewForm.forceSyncRights
                });
            } else {
                await platformBillingService.renewOrChangePlan(renewModal.company.companyId, {
                    targetPlanId: Number(renewForm.targetPlanId),
                    actionType: renewForm.actionType,
                    cycles: Number(renewForm.cycles || 1),
                    manualDiscount: Number(renewForm.manualDiscount || 0),
                    paymentMode: renewForm.paymentMode,
                    amountPaid: renewForm.amountPaid === '' ? undefined : Number(renewForm.amountPaid),
                    referenceNo: renewForm.referenceNo || null,
                    notes: renewForm.notes || null,
                    syncRights: renewForm.syncRights,
                    forceSyncRights: renewForm.forceSyncRights
                });
            }
            showAlert({
                type: 'success',
                title: 'Subscription Updated',
                message: `Subscription updated for ${renewModal.company.companyName}.`
            });
            setRenewModal({ isOpen: false, company: null });
            await loadData();
        } catch (err) {
            showAlert({ type: 'error', title: 'Update Failed', message: err.message || 'Could not update subscription.' });
        } finally {
            setActionSubmitting(false);
        }
    };

    const openExtendModal = (companyRow) => {
        const overrides = companyRow.customQuotaOverrides || {};
        setExtendForm({
            extendDays: '15',
            extendGraceDays: '0',
            notes: '',
            maxBranches: overrides.maxBranches ?? '',
            maxStaffUsers: overrides.maxStaffUsers ?? '',
            maxMembers: overrides.maxMembers ?? '',
            maxMembershipPlans: overrides.maxMembershipPlans ?? ''
        });
        setExtendModal({ isOpen: true, company: companyRow });
    };

    const handleSubmitExtendAndQuotas = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        if (!extendModal.company) return;

        setActionSubmitting(true);
        try {
            const cid = extendModal.company.companyId;
            if (Number(extendForm.extendDays) !== 0 || Number(extendForm.extendGraceDays) > 0) {
                await platformBillingService.extendSubscription(cid, {
                    extendDays: Number(extendForm.extendDays || 0),
                    extendGraceDays: Number(extendForm.extendGraceDays || 0),
                    notes: extendForm.notes
                });
            }
            await platformBillingService.updateQuotas(cid, {
                maxBranches: extendForm.maxBranches === '' ? null : Number(extendForm.maxBranches),
                maxStaffUsers: extendForm.maxStaffUsers === '' ? null : Number(extendForm.maxStaffUsers),
                maxMembers: extendForm.maxMembers === '' ? null : Number(extendForm.maxMembers),
                maxMembershipPlans: extendForm.maxMembershipPlans === '' ? null : Number(extendForm.maxMembershipPlans)
            });

            showAlert({ type: 'success', title: 'Updated', message: 'Validity and custom quotas saved successfully.' });
            setExtendModal({ isOpen: false, company: null });
            await loadData();
        } catch (err) {
            showAlert({ type: 'error', title: 'Error', message: err.message || 'Failed to save extension or quotas.' });
        } finally {
            setActionSubmitting(false);
        }
    };

    const handleToggleSuspend = async () => {
        if (!confirmModal.company) return;
        setActionSubmitting(true);
        try {
            await platformBillingService.updateSubscriptionStatus(
                confirmModal.company.companyId,
                confirmModal.targetStatus
            );
            showAlert({
                type: 'success',
                title: 'Status Updated',
                message: `Company status updated to ${confirmModal.targetStatus}.`
            });
            setConfirmModal({ isOpen: false, company: null, targetStatus: 'suspended' });
            await loadData();
        } catch (err) {
            showAlert({ type: 'error', title: 'Error', message: err.message || 'Status update failed.' });
        } finally {
            setActionSubmitting(false);
        }
    };

    const handleSendReminder = async (companyRow) => {
        try {
            const res = await platformBillingService.sendExpiryReminder(companyRow.companyId);
            showAlert({
                type: res.queuedFallback ? 'warning' : 'success',
                title: 'Reminder Processed',
                message: res.message || `Reminder processed for ${companyRow.companyName}.`
            });
        } catch (err) {
            showAlert({ type: 'error', title: 'Reminder Failed', message: err.message });
        }
    };

    const sortedSubscriptions = useMemo(() => {
        if (!sortKey) return subscriptions;
        return [...subscriptions].sort((a, b) => {
            let va = a[sortKey] ?? '';
            let vb = b[sortKey] ?? '';
            if (typeof va === 'string') va = va.toLowerCase();
            if (typeof vb === 'string') vb = vb.toLowerCase();
            if (va < vb) return sortDirection === 'asc' ? -1 : 1;
            if (va > vb) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [subscriptions, sortKey, sortDirection]);

    const paginatedSubscriptions = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return sortedSubscriptions.slice(start, start + pagination.rowsPerPage);
    }, [sortedSubscriptions, pagination.currentPage, pagination.rowsPerPage]);

    return {
        loading,
        subscriptions,
        paginatedSubscriptions,
        summary,
        plans,
        activeFilter,
        setActiveFilter,
        searchText,
        setSearchText,
        planFilter,
        setPlanFilter,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        loadData,
        renewModal,
        setRenewModal,
        renewForm,
        handleRenewFormChange,
        renewPreview,
        previewLoading,
        actionSubmitting,
        openRenewModal,
        handleSubmitRenew,
        extendModal,
        setExtendModal,
        extendForm,
        setExtendForm,
        openExtendModal,
        handleSubmitExtendAndQuotas,
        confirmModal,
        setConfirmModal,
        handleToggleSuspend,
        handleSendReminder
    };
}
