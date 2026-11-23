import { useState, useEffect, useMemo, useCallback } from 'react';
import clientMemberService from '../../services/clientMember.service';
import { getStoredCompanyId } from '../../services/clientRbac.service';
import { useAlert } from '@/context/AlertContext';

const generateIdempotencyKey = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `plan_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

export const useMemberPlanActionLogic = ({
    isOpen,
    member,
    initialMode = 'RENEW',
    gymId: propGymId,
    onSuccess,
    onClose
} = {}) => {
    const { showAlert } = useAlert();

    const gymId = useMemo(() => {
        return propGymId || getStoredCompanyId() || localStorage.getItem('active_gym_id') || 2;
    }, [propGymId]);

    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summary, setSummary] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const [previewError, setPreviewError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Form Controls
    const [mode, setMode] = useState(initialMode); // 'RENEW' | 'UPGRADE' | 'DOWNGRADE'
    const [targetPlanId, setTargetPlanId] = useState('');
    const [executionMode, setExecutionMode] = useState('IMMEDIATE'); // 'IMMEDIATE' | 'SCHEDULED'
    const [cycles, setCycles] = useState('1');
    const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [customExpiryEnabled, setCustomExpiryEnabled] = useState(false);
    const [customExpiryDate, setCustomExpiryDate] = useState('');
    const [applyProration, setApplyProration] = useState(true);
    const [excessHandling, setExcessHandling] = useState('EXTRA_DAYS');
    const [discountType, setDiscountType] = useState('FLAT');
    const [manualDiscount, setManualDiscount] = useState('0');
    const [taxId, setTaxId] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('PAID');
    const [amountCollected, setAmountCollected] = useState('');
    const [paymentMode, setPaymentMode] = useState('CASH');
    const [paymentReference, setPaymentReference] = useState('');
    const [reactivateMember, setReactivateMember] = useState(true);
    const [replaceExistingScheduled, setReplaceExistingScheduled] = useState(false);
    const [reason, setReason] = useState('');
    const [notes, setNotes] = useState('');
    const [errors, setErrors] = useState({});
    const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());
    const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);

    const pickDefaultTargetPlan = useCallback((nextMode, loadedSummary) => {
        const current = loadedSummary?.currentPlan;
        const plans = loadedSummary?.plans || [];
        if (nextMode === 'RENEW') {
            if (current?.planId) {
                const match = plans.find((p) => Number(p.id) === Number(current.planId));
                if (match) return String(match.id);
            }
            return plans[0] ? String(plans[0].id) : '';
        }

        const otherPlans = current?.isActive
            ? plans.filter((p) => Number(p.id) !== Number(current.planId))
            : plans;

        if (otherPlans.length === 0) return '';
        const currentNet = Number(current?.planNetPrice || 0);

        if (nextMode === 'UPGRADE') {
            const higher = otherPlans.find((p) => Number(p.netPrice ?? p.price) > currentNet);
            return String((higher || otherPlans[otherPlans.length - 1]).id);
        }
        if (nextMode === 'DOWNGRADE') {
            const lower = otherPlans.find((p) => Number(p.netPrice ?? p.price) < currentNet);
            return String((lower || otherPlans[0]).id);
        }
        return String(otherPlans[0].id);
    }, []);

    // Load summary whenever modal opens
    useEffect(() => {
        if (!isOpen || !member?.id) return;

        let cancelled = false;
        const load = async () => {
            setSummary(null);
            setSummaryLoading(true);
            setPreview(null);
            setPreviewError('');
            setErrors({});
            setIdempotencyKey(generateIdempotencyKey());

            try {
                const res = await clientMemberService.getPlanSummary(member.id, gymId);
                if (cancelled) return;
                setSummary(res);

                const hasActive = Boolean(res.currentPlan?.isActive);
                const resolvedMode = initialMode || (hasActive ? 'RENEW' : 'RENEW');
                setMode(resolvedMode);
                setTargetPlanId(pickDefaultTargetPlan(resolvedMode, res));
                setExecutionMode(resolvedMode === 'DOWNGRADE' && hasActive ? 'SCHEDULED' : 'IMMEDIATE');
                setCycles('1');
                setStartDate(new Date().toISOString().split('T')[0]);
                setCustomExpiryEnabled(false);
                setCustomExpiryDate('');
                setApplyProration(true);
                setExcessHandling('EXTRA_DAYS');
                setDiscountType('FLAT');
                setManualDiscount('0');
                setTaxId(res.defaultTax?.id ? String(res.defaultTax.id) : (res.taxes?.[0]?.id ? String(res.taxes[0].id) : ''));
                setPaymentStatus('PAID');
                setAmountCollected('');
                setPaymentMode('CASH');
                setPaymentReference('');
                setReactivateMember(res.member?.status !== 'active');
                setReplaceExistingScheduled(false);
                setReason('');
                setNotes('');
            } catch (err) {
                if (!cancelled) {
                    showAlert({
                        type: 'error',
                        title: 'Could not load plan summary',
                        message: err.message || 'Unable to fetch member subscription details.'
                    });
                }
            } finally {
                if (!cancelled) setSummaryLoading(false);
            }
        };

        load();
        return () => { cancelled = true; };
    }, [isOpen, member?.id, gymId, initialMode, pickDefaultTargetPlan, showAlert]);

    const handleModeChange = (nextMode) => {
        setMode(nextMode);
        setErrors({});
        setIdempotencyKey(generateIdempotencyKey());
        setCustomExpiryEnabled(false);
        setCustomExpiryDate('');
        setReplaceExistingScheduled(false);

        if (summary) {
            const hasActive = Boolean(summary.currentPlan?.isActive);
            setTargetPlanId(pickDefaultTargetPlan(nextMode, summary));
            setExecutionMode(nextMode === 'DOWNGRADE' && hasActive ? 'SCHEDULED' : 'IMMEDIATE');
        }
    };

    // Build payload for preview / submit
    const buildPayload = useCallback((overrideReplaceScheduled = null) => {
        const hasActive = Boolean(summary?.currentPlan?.isActive);
        const resolvedActionType =
            mode === 'RENEW'
                ? (summary?.currentPlan ? 'RENEW' : 'ASSIGN')
                : (!hasActive ? 'ASSIGN' : mode);

        const netPayable = Number(preview?.pricing?.netPayable || 0);
        let collectedValue = 0;
        if (paymentStatus === 'PAID') collectedValue = netPayable;
        else if (paymentStatus === 'PARTIAL') collectedValue = Number(amountCollected || 0);

        return {
            gymId: Number(gymId),
            actionType: resolvedActionType,
            targetPlanId: targetPlanId ? Number(targetPlanId) : undefined,
            executionMode: mode === 'RENEW' || !hasActive ? 'IMMEDIATE' : executionMode,
            cycles: mode === 'RENEW' ? Number(cycles || 1) : 1,
            startDate: startDate || undefined,
            customExpiryDate: customExpiryEnabled && customExpiryDate ? customExpiryDate : undefined,
            applyProration,
            excessHandling,
            discountType,
            manualDiscount: Number(manualDiscount || 0),
            taxId: taxId ? Number(taxId) : undefined,
            paymentStatus,
            amountCollected: collectedValue,
            paymentMode: collectedValue > 0 ? paymentMode : (paymentStatus === 'WAIVED' ? 'WAIVED' : undefined),
            paymentReference: paymentReference.trim() || undefined,
            reactivateMember,
            replaceExistingScheduled: overrideReplaceScheduled !== null ? overrideReplaceScheduled : replaceExistingScheduled,
            reason: reason.trim() || undefined,
            notes: notes.trim() || undefined,
            idempotencyKey
        };
    }, [
        summary, mode, preview, paymentStatus, amountCollected, gymId, targetPlanId,
        executionMode, cycles, startDate, customExpiryEnabled, customExpiryDate,
        applyProration, excessHandling, discountType, manualDiscount, taxId,
        paymentMode, paymentReference, reactivateMember, replaceExistingScheduled,
        reason, notes, idempotencyKey
    ]);

    const hasSummary = Boolean(summary);
    const hasCurrentPlan = Boolean(summary?.currentPlan);
    const hasActivePlan = Boolean(summary?.currentPlan?.isActive);
    const isWaived = paymentStatus === 'WAIVED';

    // Debounced live preview (uses only primitive pricing/date deps — never depends on `preview` or `buildPayload`)
    useEffect(() => {
        if (!isOpen || !member?.id || !hasSummary || !targetPlanId) {
            setPreview(null);
            return;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            setPreviewLoading(true);
            setPreviewError('');
            try {
                const resolvedActionType =
                    mode === 'RENEW'
                        ? (hasCurrentPlan ? 'RENEW' : 'ASSIGN')
                        : (!hasActivePlan ? 'ASSIGN' : mode);

                const previewPayload = {
                    gymId: Number(gymId),
                    actionType: resolvedActionType,
                    targetPlanId: Number(targetPlanId),
                    executionMode: mode === 'RENEW' || !hasActivePlan ? 'IMMEDIATE' : executionMode,
                    cycles: mode === 'RENEW' ? Number(cycles || 1) : 1,
                    startDate: startDate || undefined,
                    customExpiryDate: customExpiryEnabled && customExpiryDate ? customExpiryDate : undefined,
                    applyProration,
                    excessHandling,
                    discountType,
                    manualDiscount: Number(manualDiscount || 0),
                    taxId: taxId ? Number(taxId) : undefined,
                    paymentStatus: isWaived ? 'WAIVED' : 'PAID'
                };

                const res = await clientMemberService.previewPlanAction(member.id, previewPayload);
                if (!cancelled) {
                    setPreview(res.preview || res);
                }
            } catch (err) {
                if (!cancelled) {
                    setPreview(null);
                    setPreviewError(err.response?.message || err.message || 'Unable to compute preview.');
                }
            } finally {
                if (!cancelled) {
                    setPreviewLoading(false);
                }
            }
        }, 250);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [
        isOpen, member?.id, gymId, hasSummary, hasCurrentPlan, hasActivePlan,
        mode, targetPlanId, executionMode, cycles, startDate,
        customExpiryEnabled, customExpiryDate, applyProration,
        excessHandling, discountType, manualDiscount, taxId, isWaived
    ]);

    // Filtered plan options per mode
    const planOptions = useMemo(() => {
        const plans = summary?.plans || [];
        const current = summary?.currentPlan;
        const currentNet = Number(current?.planNetPrice || 0);

        if (mode === 'RENEW' && current?.isActive) {
            return plans
                .filter((p) => Number(p.id) === Number(current.planId))
                .map((p) => ({
                    value: String(p.id),
                    label: `${p.name} — ₹${Number(p.netPrice ?? p.price).toLocaleString('en-IN')} (${p.validityDays} days)`
                }));
        }

        const candidates = current?.isActive
            ? plans.filter((p) => Number(p.id) !== Number(current.planId))
            : plans;

        const sorted = [...candidates].sort((a, b) => {
            const aNet = Number(a.netPrice ?? a.price);
            const bNet = Number(b.netPrice ?? b.price);
            if (mode === 'UPGRADE') return bNet - aNet;
            return aNet - bNet;
        });

        return sorted.map((p) => {
            const pNet = Number(p.netPrice ?? p.price);
            const delta = current?.isActive ? Math.round((pNet - currentNet) * 100) / 100 : 0;
            const deltaTag =
                !current?.isActive || delta === 0
                    ? ''
                    : delta > 0
                        ? ` (+₹${delta.toLocaleString('en-IN')})`
                        : ` (-₹${Math.abs(delta).toLocaleString('en-IN')})`;
            return {
                value: String(p.id),
                label: `${p.name} — ₹${pNet.toLocaleString('en-IN')} (${p.validityDays}d)${deltaTag}`
            };
        });
    }, [summary, mode]);

    const taxOptions = useMemo(() => {
        return (summary?.taxes || []).map((t) => ({
            value: String(t.id),
            label: `${t.taxName} (${Number(t.rate)}% ${t.calculationMode === 'INCLUSIVE' ? 'Incl.' : 'Excl.'})${t.isDefault ? ' • Default' : ''}`
        }));
    }, [summary?.taxes]);

    const validateForm = (overrideReplace = false) => {
        const nextErrors = {};
        if (!targetPlanId) {
            nextErrors.targetPlanId = 'Please select a membership plan';
        }
        if (mode === 'RENEW') {
            const c = Number(cycles);
            if (!Number.isInteger(c) || c < 1 || c > 12) {
                nextErrors.cycles = 'Cycles must be a whole number from 1 to 12';
            }
        }
        if (customExpiryEnabled) {
            if (!customExpiryDate) {
                nextErrors.customExpiryDate = 'Select a custom expiry date';
            }
            if (!reason.trim()) {
                nextErrors.reason = 'Reason is required for custom expiry override';
            }
        }

        const disc = Number(manualDiscount || 0);
        if (!Number.isFinite(disc) || disc < 0) {
            nextErrors.manualDiscount = 'Discount cannot be negative';
        } else if (discountType === 'PERCENT' && disc > 100) {
            nextErrors.manualDiscount = 'Percentage discount cannot exceed 100%';
        }
        if (disc > 0 && !reason.trim()) {
            nextErrors.reason = 'Reason is required when applying a manual discount';
        }
        if (paymentStatus === 'WAIVED' && !reason.trim()) {
            nextErrors.reason = 'Reason is required for complementary / waived plans';
        }
        if (
            mode === 'DOWNGRADE' &&
            executionMode === 'IMMEDIATE' &&
            Number(preview?.pricing?.excessCredit || 0) > 0 &&
            excessHandling === 'NONE' &&
            !reason.trim()
        ) {
            nextErrors.reason = 'Reason is required when forfeiting unused credit';
        }

        const netPayable = Number(preview?.pricing?.netPayable || 0);
        if (paymentStatus === 'PARTIAL') {
            const amt = Number(amountCollected || 0);
            if (!Number.isFinite(amt) || amt <= 0 || amt >= netPayable) {
                nextErrors.amountCollected = `Enter an amount between ₹1 and ₹${Math.max(0, netPayable - 0.01).toFixed(2)}`;
            }
        }

        const collectedNow =
            paymentStatus === 'PAID'
                ? netPayable
                : (paymentStatus === 'PARTIAL' ? Number(amountCollected || 0) : 0);

        if (collectedNow > 0 && ['UPI', 'CARD', 'BANK_TRANSFER'].includes(paymentMode) && !paymentReference.trim()) {
            nextErrors.paymentReference = `Reference / UTR number is required for ${paymentMode} payments`;
        }

        if (
            executionMode === 'SCHEDULED' &&
            summary?.scheduledChange &&
            !replaceExistingScheduled &&
            !overrideReplace
        ) {
            setErrors(nextErrors);
            if (Object.keys(nextErrors).length === 0) {
                setConfirmReplaceOpen(true);
            }
            return false;
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const executeSubmit = async (overrideReplace = false) => {
        if (submitting) return;
        if (!validateForm(overrideReplace)) return;

        setSubmitting(true);
        try {
            const payload = buildPayload(overrideReplace ? true : null);
            const res =
                mode === 'RENEW' && summary?.currentPlan
                    ? await clientMemberService.renewMemberPlan(member.id, payload)
                    : await clientMemberService.changeMemberPlan(member.id, payload);

            const invoiceNo = res.invoice?.invoiceNo ? ` • Invoice: ${res.invoice.invoiceNo}` : '';
            const receiptNo = res.receipt?.receiptNo ? ` • Receipt: ${res.receipt.receiptNo}` : '';

            showAlert({
                type: 'success',
                title: 'Membership updated',
                message: `${res.message || 'Plan updated successfully.'}${invoiceNo}${receiptNo}`
            });

            if (onSuccess) await onSuccess(res);
            if (onClose) onClose();
        } catch (err) {
            console.error('Manual plan action failed:', err);
            showAlert({
                type: 'error',
                title: 'Action failed',
                message: err.response?.message || err.message || 'Could not complete membership plan update.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    return {
        summaryLoading,
        summary,
        previewLoading,
        preview,
        previewError,
        submitting,
        mode,
        handleModeChange,
        targetPlanId,
        setTargetPlanId,
        executionMode,
        setExecutionMode,
        cycles,
        setCycles,
        startDate,
        setStartDate,
        customExpiryEnabled,
        setCustomExpiryEnabled,
        customExpiryDate,
        setCustomExpiryDate,
        applyProration,
        setApplyProration,
        excessHandling,
        setExcessHandling,
        discountType,
        setDiscountType,
        manualDiscount,
        setManualDiscount,
        taxId,
        setTaxId,
        paymentStatus,
        setPaymentStatus,
        amountCollected,
        setAmountCollected,
        paymentMode,
        setPaymentMode,
        paymentReference,
        setPaymentReference,
        reactivateMember,
        setReactivateMember,
        replaceExistingScheduled,
        setReplaceExistingScheduled,
        reason,
        setReason,
        notes,
        setNotes,
        errors,
        planOptions,
        taxOptions,
        confirmReplaceOpen,
        setConfirmReplaceOpen,
        executeSubmit
    };
};

export default useMemberPlanActionLogic;
