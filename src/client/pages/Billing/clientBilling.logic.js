import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, FileText } from 'lucide-react';
import billingService from '../../services/billing.service';
import { useAlert } from '@/context/AlertContext';

export const CLIENT_BILLING_TABS = [
    { id: 'overview', label: 'My Plan & Upgrade', icon: CreditCard },
    { id: 'invoices', label: 'Platform GST Invoices', icon: FileText }
];

export function useClientBillingLogic({ onSubscriptionUpdated } = {}) {
    const navigate = useNavigate();
    const { showAlert } = useAlert();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(false);

    const [subscription, setSubscription] = useState(null);
    const [availablePlans, setAvailablePlans] = useState([]);
    const [platformGateway, setPlatformGateway] = useState(null);
    const [invoices, setInvoices] = useState([]);

    const [checkoutModal, setCheckoutModal] = useState({
        isOpen: false,
        targetPlan: null,
        actionType: 'renew',
        cycles: '1'
    });
    const [preview, setPreview] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [checkoutData, setCheckoutData] = useState(null);
    const [paying, setPaying] = useState(false);
    const [verifying, setVerifying] = useState(false);

    const [viewInvoice, setViewInvoice] = useState(null);

    const loadOverview = useCallback(async () => {
        setLoading(true);
        try {
            const [ovResult, invResult] = await Promise.allSettled([
                billingService.getOverview(),
                billingService.getInvoices({ limit: 50 })
            ]);

            let recentFallback = [];
            if (ovResult.status === 'fulfilled') {
                const ovRes = ovResult.value;
                setSubscription(ovRes.subscription || null);
                setAvailablePlans(ovRes.availablePlans || []);
                setPlatformGateway(ovRes.platformGateway || { configured: false });
                recentFallback = ovRes.recentInvoices || [];
                setInvoices(recentFallback);
            } else {
                const err = ovResult.reason;
                showAlert({ type: 'error', title: 'Billing Load Error', message: err?.message || 'Unable to load subscription details.' });
            }

            if (invResult.status === 'fulfilled') {
                const invRes = invResult.value;
                setInvoices(invRes.invoices || recentFallback);
            }
        } finally {
            setLoading(false);
        }
    }, [showAlert]);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const fetchPreview = useCallback(async (planId, actionType, cycles) => {
        if (!planId) return;
        setPreviewLoading(true);
        try {
            const res = await billingService.previewPlanAction({
                targetPlanId: planId,
                actionType,
                cycles
            });
            setPreview(res.preview || null);
        } catch (err) {
            showAlert({ type: 'error', title: 'Preview Error', message: err.message });
        } finally {
            setPreviewLoading(false);
        }
    }, [showAlert]);

    const openPlanCheckout = (targetPlan, actionType = null) => {
        const currentId = subscription?.plan?.id;
        const resolvedAction = actionType || (currentId === targetPlan.id ? 'renew' : (currentId ? 'upgrade' : 'new'));
        setCheckoutData(null);
        setCheckoutModal({
            isOpen: true,
            targetPlan,
            actionType: resolvedAction,
            cycles: '1'
        });
        fetchPreview(targetPlan.id, resolvedAction, 1);
    };

    const handleCycleChange = (nextCycles) => {
        const parsed = parseInt(nextCycles, 10);
        const clamped = Number.isNaN(parsed) ? 1 : Math.min(12, Math.max(1, parsed));
        const clean = String(clamped);
        setCheckoutModal((prev) => {
            if (prev.targetPlan) {
                fetchPreview(prev.targetPlan.id, prev.actionType, clamped);
            }
            return { ...prev, cycles: clean };
        });
    };

    const handleProceedToPay = async () => {
        if (!checkoutModal.targetPlan) return;
        setPaying(true);
        try {
            const cyclesNum = Number(checkoutModal.cycles || 1);
            const returnUrl = `${window.location.origin}/payment/status`;
            const res = await billingService.initiateCheckout({
                targetPlanId: checkoutModal.targetPlan.id,
                actionType: checkoutModal.actionType,
                cycles: cyclesNum,
                returnUrl
            });

            if (res.instantActivated) {
                showAlert({ type: 'success', title: 'Activated', message: 'Plan activated cleanly!' });
                setCheckoutModal({ isOpen: false, targetPlan: null, actionType: 'renew', cycles: '1' });
                await loadOverview();
                if (onSubscriptionUpdated) onSubscriptionUpdated();
                return;
            }

            try {
                sessionStorage.setItem('pending_saas_payment', JSON.stringify({
                    transactionNo: res.transactionNo,
                    gatewayOrderId: res.gatewayOrderId,
                    provider: res.provider,
                    amount: res.amount,
                    planName: checkoutModal.targetPlan?.name || 'Subscription Plan',
                    durationDays: preview?.totalDays || (Number(checkoutModal.targetPlan?.duration || 30) * cyclesNum),
                    cycles: cyclesNum,
                    actionType: checkoutModal.actionType,
                    initiatedAt: Date.now()
                }));
            } catch (_) {}

            if (res.provider === 'razorpay' && res.keyId && window.Razorpay) {
                const rzp = new window.Razorpay({
                    key: res.keyId,
                    amount: Math.round(Number(res.amount) * 100),
                    currency: res.currency || 'INR',
                    name: 'AI GymOS Platform',
                    description: `${checkoutModal.targetPlan.name} Subscription`,
                    order_id: res.gatewayOrderId,
                    handler: async (rzpRes) => {
                        await handleVerifyCheckout({
                            transactionNo: res.transactionNo,
                            gatewayOrderId: rzpRes.razorpay_order_id || res.gatewayOrderId,
                            gatewayPaymentId: rzpRes.razorpay_payment_id,
                            gatewaySignature: rzpRes.razorpay_signature
                        });
                    }
                });
                rzp.on('payment.failed', (errRes) => {
                    showAlert({ type: 'error', title: 'Payment Failed', message: errRes?.error?.description || 'Gateway payment declined.' });
                });
                rzp.open();
            }

            setCheckoutData(res);
        } catch (err) {
            showAlert({ type: 'error', title: 'Checkout Failed', message: err.message || 'Unable to start payment checkout.' });
        } finally {
            setPaying(false);
        }
    };

    const handleVerifyCheckout = async (overridePayload = null) => {
        const target = overridePayload || checkoutData;
        if (!target) return;
        setVerifying(true);
        try {
            const verifyRes = await billingService.verifyCheckout({
                transactionNo: target.transactionNo,
                gatewayOrderId: target.gatewayOrderId,
                gatewayPaymentId: target.gatewayPaymentId,
                gatewaySignature: target.gatewaySignature
            });
            try { sessionStorage.removeItem('pending_saas_payment'); } catch (_) {}
            showAlert({ type: 'success', title: 'Payment Verified', message: 'Your subscription has been activated!' });
            setCheckoutModal({ isOpen: false, targetPlan: null, actionType: 'renew', cycles: '1' });
            setCheckoutData(null);
            await loadOverview();
            if (onSubscriptionUpdated) onSubscriptionUpdated();

            const txRef = target.transactionNo || verifyRes?.transaction?.transactionNo || '';
            navigate(`/payment/status${txRef ? `?transactionNo=${encodeURIComponent(txRef)}` : ''}`, {
                state: { verifiedResult: verifyRes }
            });
        } catch (err) {
            showAlert({ type: 'warning', title: 'Not Confirmed Yet', message: err.message || 'Payment verification pending at gateway.' });
        } finally {
            setVerifying(false);
        }
    };

    return {
        activeTab,
        setActiveTab,
        loading,
        subscription,
        availablePlans,
        platformGateway,
        invoices,
        checkoutModal,
        setCheckoutModal,
        preview,
        previewLoading,
        checkoutData,
        paying,
        verifying,
        viewInvoice,
        setViewInvoice,
        loadOverview,
        openPlanCheckout,
        handleCycleChange,
        handleProceedToPay,
        handleVerifyCheckout
    };
}
