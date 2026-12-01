import React, { useState, useEffect } from 'react';
import { Shield, Lock, Hourglass, Check, Loader2, ExternalLink, CreditCard, AlertTriangle } from 'lucide-react';
import billingService from '../../../services/billing.service';

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const SubscriptionOverlay = ({ gym, company, subscription: initialSub, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState(null);

    const [subData, setSubData] = useState(initialSub || null);
    const [plans, setPlans] = useState([]);
    const [selectedPlanId, setSelectedPlanId] = useState(initialSub?.plan?.id || '');
    const [platformGateway, setPlatformGateway] = useState({ configured: false });
    const [preview, setPreview] = useState(null);
    const [checkoutData, setCheckoutData] = useState(null);

    useEffect(() => {
        const originalStyle = window.getComputedStyle(document.body).overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, []);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            setLoading(true);
            try {
                const res = await billingService.getOverview();
                if (!mounted) return;
                setSubData(res.subscription || initialSub || null);
                setPlans(res.availablePlans || []);
                setPlatformGateway(res.platformGateway || { configured: false });

                const defaultId = res.subscription?.plan?.id || res.availablePlans?.[0]?.id || '';
                setSelectedPlanId(defaultId);
                if (defaultId) {
                    const prevRes = await billingService.previewPlanAction({
                        targetPlanId: defaultId,
                        actionType: res.subscription?.plan?.id === defaultId ? 'renew' : 'new',
                        cycles: 1
                    });
                    if (mounted) setPreview(prevRes.preview || null);
                }
            } catch (err) {
                if (mounted) setError(err.message || 'Unable to load subscription billing details.');
            } finally {
                if (mounted) setLoading(false);
            }
        };
        load();
        return () => { mounted = false; };
    }, [initialSub]);

    const handleSelectPlan = async (planId) => {
        setSelectedPlanId(planId);
        setCheckoutData(null);
        setError(null);
        try {
            const actionType = subData?.plan?.id === planId ? 'renew' : (subData?.plan?.id ? 'upgrade' : 'new');
            const prevRes = await billingService.previewPlanAction({
                targetPlanId: planId,
                actionType,
                cycles: 1
            });
            setPreview(prevRes.preview || null);
        } catch (err) {
            setError(err.message);
        }
    };

    const verifyPayment = async (payload) => {
        setVerifying(true);
        setError(null);
        try {
            const verifyRes = await billingService.verifyCheckout(payload);
            try { sessionStorage.removeItem('pending_saas_payment'); } catch (_) {}
            if (onPaymentSuccess) onPaymentSuccess(verifyRes);
        } catch (err) {
            setError(err.message || 'Payment not confirmed yet. Please wait a moment and try Verify again.');
        } finally {
            setVerifying(false);
        }
    };

    const handlePayNow = async () => {
        if (!selectedPlanId) return;
        setPaying(true);
        setError(null);
        try {
            const actionType = subData?.plan?.id === selectedPlanId ? 'renew' : (subData?.plan?.id ? 'upgrade' : 'new');
            const returnUrl = `${window.location.origin}/payment/status`;
            const res = await billingService.initiateCheckout({
                targetPlanId: selectedPlanId,
                actionType,
                cycles: 1,
                returnUrl
            });

            if (res.instantActivated) {
                if (onPaymentSuccess) onPaymentSuccess();
                return;
            }

            if (res.provider === 'razorpay' && res.keyId && window.Razorpay) {
                const primaryHex = getComputedStyle(document.documentElement).getPropertyValue('--app-primary').trim() || '#f97316';
                const rzp = new window.Razorpay({
                    key: res.keyId,
                    amount: Math.round(Number(res.amount) * 100),
                    currency: res.currency || 'INR',
                    name: 'AI GymOS Platform',
                    description: `Subscription for ${company?.name || gym?.name || 'Partner'}`,
                    order_id: res.gatewayOrderId,
                    handler: async (response) => {
                        await verifyPayment({
                            transactionNo: res.transactionNo,
                            gatewayOrderId: response.razorpay_order_id || res.gatewayOrderId,
                            gatewayPaymentId: response.razorpay_payment_id,
                            gatewaySignature: response.razorpay_signature
                        });
                    },
                    theme: { color: primaryHex }
                });
                rzp.on('payment.failed', (errRes) => {
                    setError(errRes?.error?.description || 'Payment failed');
                });
                rzp.open();
            }

            try {
                sessionStorage.setItem('pending_saas_payment', JSON.stringify({
                    transactionNo: res.transactionNo,
                    gatewayOrderId: res.gatewayOrderId,
                    provider: res.provider,
                    amount: res.amount,
                    planName: activePlan?.name || preview?.targetPlan?.name || 'Subscription Plan',
                    durationDays: preview?.totalDays || activePlan?.duration || 30,
                    cycles: 1,
                    actionType,
                    initiatedAt: Date.now()
                }));
            } catch (_) {}

            setCheckoutData(res);
        } catch (err) {
            setError(err.message || 'Could not initiate payment checkout.');
        } finally {
            setPaying(false);
        }
    };

    const status = subData?.effectiveStatus || gym?.subscriptionStatus || 'expired';
    const isExpired = status === 'expired';
    const activePlan = plans.find((p) => p.id === selectedPlanId) || subData?.plan;

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
            <div className="bg-white dark:bg-[#121622] w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-white/10 flex flex-col md:flex-row max-h-[90vh]">
                {/* Left Brand Panel */}
                <div className="md:w-2/5 bg-theme-gradient p-8 text-white flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-5 border border-white/30">
                        {isExpired ? <Hourglass className="w-7 h-7 text-white" /> : <Lock className="w-7 h-7 text-white" />}
                    </div>
                    <h2 className="text-2xl font-black mb-2">
                        {status === 'pending_payment'
                            ? 'Activation Payment Due'
                            : status === 'suspended'
                                ? 'Account Suspended'
                                : 'Subscription Expired'}
                    </h2>
                    <p className="text-white/85 text-xs leading-relaxed max-w-[240px]">
                        {company?.name || gym?.name || 'Your gym'} requires an active SaaS plan to resume operational modules.
                    </p>
                    <div className="mt-6 flex items-center gap-2 text-white/75 text-[11px] font-bold">
                        <Shield className="w-4 h-4" />
                        <span>AI GymOS Platform Billing</span>
                    </div>
                </div>

                {/* Right Checkout Panel */}
                <div className="md:w-3/5 p-6 sm:p-8 flex flex-col overflow-y-auto space-y-4">
                    {loading ? (
                        <div className="py-16 text-center text-slate-400 text-xs">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-theme-primary" />
                            Loading your subscription details...
                        </div>
                    ) : (
                        <>
                            <div>
                                <span className="text-[11px] font-bold text-slate-400 block mb-1">Select Plan to Activate / Renew</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {plans.map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => handleSelectPlan(p.id)}
                                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                                selectedPlanId === p.id
                                                    ? 'border-theme-primary bg-theme-light'
                                                    : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                                            }`}
                                        >
                                            <div className="font-bold text-xs text-slate-900 dark:text-white">{p.name}</div>
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {formatCurrency(p.pricing?.totalPayable ?? p.price)} / {p.duration}d
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {activePlan && preview && (
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5 text-xs">
                                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                                        <span>{activePlan.name} ({preview.totalDays} days)</span>
                                        <span>{formatCurrency(preview.baseAmount)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                        <span>GST ({preview.taxPercent}%)</span>
                                        <span>{formatCurrency(preview.taxAmount)}</span>
                                    </div>
                                    <div className="flex justify-between pt-1.5 border-t border-slate-200 dark:border-white/10 text-base font-black text-slate-900 dark:text-white">
                                        <span>Net Payable</span>
                                        <span className="text-theme-primary">{formatCurrency(preview.netPayable)}</span>
                                    </div>
                                </div>
                            )}

                            {!platformGateway?.configured && (
                                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>Online payment gateway is not configured by Platform Admin yet. Please pay via bank/UPI and ask Admin to activate your plan.</span>
                                </div>
                            )}

                            {checkoutData && !checkoutData.instantActivated && (
                                <div className="p-4 rounded-xl border border-theme-light bg-theme-light text-center space-y-3 text-xs">
                                    <p className="font-bold text-theme-primary">
                                        Order Created • {checkoutData.transactionNo}
                                    </p>
                                    {checkoutData.qrCode && (
                                        <img src={checkoutData.qrCode} alt="Payment QR" className="w-36 h-36 mx-auto rounded-xl bg-white p-1 border border-slate-200" />
                                    )}
                                    <div className="flex flex-wrap justify-center gap-2">
                                        {checkoutData.paymentLink && (
                                            <a
                                                href={checkoutData.paymentLink}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-theme-primary font-bold"
                                            >
                                                <span>Pay Online</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => verifyPayment({
                                                transactionNo: checkoutData.transactionNo,
                                                gatewayOrderId: checkoutData.gatewayOrderId
                                            })}
                                            disabled={verifying}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition-colors"
                                        >
                                            <Check className="w-3.5 h-3.5" />
                                            <span>{verifying ? 'Verifying...' : "I've Paid — Verify Now"}</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 text-rose-600 text-xs font-semibold">
                                    {error}
                                </div>
                            )}

                            <div className="mt-auto pt-3 border-t border-slate-100 dark:border-white/10 flex justify-end">
                                <button
                                    type="button"
                                    onClick={handlePayNow}
                                    disabled={paying || !selectedPlanId || !platformGateway?.configured || status === 'suspended'}
                                    className="w-full py-3 rounded-xl btn-theme-primary font-bold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    <span>{paying ? 'Creating Payment Order...' : `Pay ${formatCurrency(preview?.netPayable)} & Activate Plan`}</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SubscriptionOverlay;
