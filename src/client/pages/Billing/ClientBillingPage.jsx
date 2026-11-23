import React, { useMemo } from 'react';
import {
    RefreshCw, CreditCard, GitBranch, Users, Dumbbell, Check, ExternalLink, X, Printer, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { PageTabs, DataTable } from '@/common';
import { CLIENT_BILLING_TABS, useClientBillingLogic } from './clientBilling.logic';

const WIDTH_STEPS = [
    'w-0', 'w-[10%]', 'w-[20%]', 'w-[30%]', 'w-[40%]', 'w-[50%]',
    'w-[60%]', 'w-[70%]', 'w-[80%]', 'w-[90%]', 'w-full'
];

const getUsageBarClass = (percent, unlimited) => {
    if (unlimited) return 'w-1/4';
    const pct = Math.max(0, Math.min(100, Number(percent || 0)));
    const idx = Math.min(WIDTH_STEPS.length - 1, Math.round(pct / 10));
    return WIDTH_STEPS[idx];
};

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const ClientBillingPage = ({ onSubscriptionUpdated }) => {
    const {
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
    } = useClientBillingLogic({ onSubscriptionUpdated });

    const invoiceColumns = useMemo(() => [
        {
            key: 'actions',
            title: 'Receipt',
            align: 'center',
            width: '90px',
            render: (row) => (
                <button
                    type="button"
                    onClick={() => setViewInvoice(row)}
                    className="px-2.5 py-1 rounded-lg border border-theme-light bg-theme-light text-theme-primary hover:brightness-95 text-xs font-semibold cursor-pointer transition-all"
                >
                    View
                </button>
            )
        },
        {
            key: 'invoiceNo',
            title: 'Invoice No.',
            align: 'left',
            render: (row) => (
                <div>
                    <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">{row.invoiceNo}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{row.invoiceType}</div>
                </div>
            )
        },
        {
            key: 'issuedAt',
            title: 'Date',
            align: 'left',
            render: (row) => (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                    {row.issuedAt ? new Date(row.issuedAt).toLocaleDateString('en-IN') : '—'}
                </span>
            )
        },
        {
            key: 'totalAmount',
            title: 'Total (Incl. GST)',
            align: 'right',
            render: (row) => (
                <span className="font-bold text-xs text-slate-900 dark:text-white">{formatCurrency(row.totalAmount)}</span>
            )
        },
        {
            key: 'paymentMode',
            title: 'Payment Mode',
            align: 'left',
            render: (row) => (
                <span className="text-xs capitalize text-slate-600 dark:text-slate-300">
                    {String(row.paymentMode || 'pending').replace('_', ' ')}
                </span>
            )
        },
        {
            key: 'status',
            title: 'Status',
            align: 'left',
            render: (row) => (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                    row.status === 'paid'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                }`}>
                    {row.status}
                </span>
            )
        }
    ], [setViewInvoice]);

    const usageItems = [
        { key: 'branches', label: 'Gym Branches', icon: GitBranch, metric: subscription?.usage?.branches },
        { key: 'staffUsers', label: 'Staff Users', icon: Users, metric: subscription?.usage?.staffUsers },
        { key: 'members', label: 'Active Members', icon: Users, metric: subscription?.usage?.members },
        { key: 'membershipPlans', label: 'Membership Plans', icon: Dumbbell, metric: subscription?.usage?.membershipPlans }
    ];

    const currentPlanObj = availablePlans.find((p) => p.id === subscription?.plan?.id) || null;

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 w-full">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <PageTabs
                    items={CLIENT_BILLING_TABS}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    layoutId="client-billing-page-tabs"
                />
                <button
                    type="button"
                    onClick={loadOverview}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                </button>
            </div>

            {activeTab === 'overview' && (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2.5 pr-0.5">
                    {/* Active Plan Summary Card */}
                    <div className="p-3.5 rounded-2xl common-surface flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Current Subscription Plan</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                                    subscription?.effectiveStatus === 'active'
                                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                                        : subscription?.effectiveStatus === 'grace'
                                            ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                                            : 'bg-theme-light text-theme-primary border-theme-light'
                                }`}>
                                    {(subscription?.effectiveStatus || 'active').replace('_', ' ')}
                                </span>
                            </div>
                            <h2 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                                {subscription?.plan?.name || (subscription?.isLegacyUnassigned ? 'Standard Legacy Plan' : 'No Active Plan')}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {subscription?.expiryDate
                                    ? `Valid until ${new Date(subscription.expiryDate).toLocaleDateString('en-IN')} • ${subscription.daysRemaining ?? 0} days remaining`
                                    : 'No expiry limit applied yet.'}
                                {subscription?.inGracePeriod && ` (Grace period active: ${subscription.graceDaysRemaining} days remaining)`}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {platformGateway?.configured ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                    <span>Online Payment Ready ({platformGateway.displayName || platformGateway.provider})</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    <span>Offline settlement mode — contact Admin</span>
                                </span>
                            )}
                            {currentPlanObj && (
                                <button
                                    type="button"
                                    onClick={() => openPlanCheckout(currentPlanObj, 'renew')}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl btn-theme-primary text-xs font-bold cursor-pointer"
                                >
                                    <CreditCard className="w-3.5 h-3.5" />
                                    <span>Renew Current Plan</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Live Quota Usage Strip */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {usageItems.map((item) => {
                            const Icon = item.icon;
                            const m = item.metric || { used: 0, limit: null, unlimited: true, percent: 0, exceeded: false };
                            const limitLabel = m.exceeded ? (m.used > m.limit ? 'Over limit' : 'At limit') : null;
                            return (
                                <div key={item.key} className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        <span>{item.label}</span>
                                        <div className="w-7 h-7 rounded-lg bg-theme-light text-theme-primary flex items-center justify-center shrink-0">
                                            <Icon className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-2">
                                        <div className="text-base font-black text-slate-900 dark:text-white">
                                            {m.used} <span className="text-xs font-semibold text-slate-400">/ {m.unlimited ? 'Unlimited' : m.limit}</span>
                                        </div>
                                        {limitLabel && (
                                            <span className="px-1.5 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-[10px] font-bold">
                                                {limitLabel}
                                            </span>
                                        )}
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                                        <div className={`h-full rounded-full transition-all ${m.exceeded ? 'bg-rose-500' : 'bg-theme-gradient'} ${getUsageBarClass(m.percent, m.unlimited)}`} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Available Plans Comparison */}
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200">
                                Available SaaS Plans & Upgrades
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                            {availablePlans.map((plan) => {
                                const isCurrent = subscription?.plan?.id === plan.id;
                                const taxLabel = Number(plan.taxPercent ?? 18);
                                return (
                                    <div
                                        key={plan.id}
                                        className={`p-3.5 rounded-2xl border flex flex-col justify-between bg-white dark:bg-[#121622] shadow-xs ${
                                            isCurrent
                                                ? 'border-theme-primary ring-1 ring-theme-primary'
                                                : 'border-slate-200/90 dark:border-white/10'
                                        }`}
                                    >
                                        <div className="space-y-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{plan.name}</h4>
                                                    <p className="text-[11px] text-slate-400">{plan.tagline || `${plan.duration} days validity`}</p>
                                                </div>
                                                {isCurrent && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-light text-theme-primary border border-theme-light shrink-0">
                                                        Current
                                                    </span>
                                                )}
                                            </div>

                                            <div>
                                                <span className="text-xl font-black text-slate-900 dark:text-white">
                                                    {formatCurrency(plan.pricing?.totalPayable ?? plan.price)}
                                                </span>
                                                <span className="text-[11px] text-slate-400 ml-1">
                                                    / {plan.duration} days (incl. {taxLabel}% GST)
                                                </span>
                                            </div>

                                            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                                                <li className="flex items-center gap-2">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    <span>Branches: {plan.maxBranches === null ? 'Unlimited' : plan.maxBranches}</span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    <span>Staff Users: {plan.maxStaffUsers === null ? 'Unlimited' : plan.maxStaffUsers}</span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    <span>Members: {plan.maxMembers === null ? 'Unlimited' : plan.maxMembers}</span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    <span>{plan.includedMenusCount || 0} Modules Included</span>
                                                </li>
                                            </ul>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => openPlanCheckout(plan)}
                                            className={`mt-3 w-full py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                                isCurrent
                                                    ? 'btn-theme-primary'
                                                    : 'bg-theme-light text-theme-primary border border-theme-light hover:brightness-95 dark:bg-white/10 dark:text-white dark:border-white/10 dark:hover:bg-white/15'
                                            }`}
                                        >
                                            {isCurrent ? 'Renew Plan' : (subscription?.plan ? 'Switch / Upgrade' : 'Select Plan')}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'invoices' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    <DataTable
                        tableId="client-platform-invoices"
                        columns={invoiceColumns}
                        data={invoices}
                        loading={loading}
                        emptyMessage="No platform subscription invoices found."
                        showSno={true}
                    />
                </div>
            )}

            {/* Self-Service Checkout & Verification Modal */}
            {checkoutModal.isOpen && checkoutModal.targetPlan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs">
                    <div className="w-full max-w-lg bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden text-xs">
                        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                                    <CreditCard className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                        {checkoutModal.actionType === 'renew' ? 'Renew' : 'Upgrade to'} {checkoutModal.targetPlan.name}
                                    </h3>
                                    <p className="text-[11px] text-slate-400">Powered by Dynamic Platform Gateway</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCheckoutModal({ isOpen: false, targetPlan: null, actionType: 'renew', cycles: '1' })}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Billing Cycles</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="12"
                                    value={checkoutModal.cycles}
                                    onChange={(e) => handleCycleChange(e.target.value)}
                                    className="w-28 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                />
                            </div>

                            {preview && (
                                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500 dark:text-slate-400">Plan Price ({preview.totalDays} days)</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(preview.baseAmount)}</span>
                                    </div>
                                    {preview.prorationCredit > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                            <span>Unused Plan Credit</span>
                                            <span>-{formatCurrency(preview.prorationCredit)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                        <span>GST ({preview.taxPercent}%)</span>
                                        <span>{formatCurrency(preview.taxAmount)}</span>
                                    </div>
                                    <div className="flex justify-between pt-1.5 border-t border-slate-200 dark:border-white/10 text-sm font-black text-slate-900 dark:text-white">
                                        <span>Net Payable</span>
                                        <span className="text-theme-primary">{formatCurrency(preview.netPayable)}</span>
                                    </div>
                                </div>
                            )}

                            {checkoutData && !checkoutData.instantActivated && (
                                <div className="p-4 rounded-xl border border-theme-light bg-theme-light space-y-3 text-center">
                                    <p className="font-bold text-theme-primary">
                                        Transaction Ready • {checkoutData.transactionNo}
                                    </p>
                                    {checkoutData.qrCode && (
                                        <img src={checkoutData.qrCode} alt="Payment QR" className="w-40 h-40 mx-auto rounded-xl bg-white p-1 border border-slate-200" />
                                    )}
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        {checkoutData.paymentLink && (
                                            <a
                                                href={checkoutData.paymentLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-theme-primary font-bold"
                                            >
                                                <span>Open Payment Link</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleVerifyCheckout()}
                                            disabled={verifying}
                                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition-colors"
                                        >
                                            {verifying ? 'Verifying...' : "I've Paid — Verify Now"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 flex justify-end gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setCheckoutModal({ isOpen: false, targetPlan: null, actionType: 'renew', cycles: '1' })}
                                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                            {!checkoutData && (
                                <button
                                    type="button"
                                    onClick={handleProceedToPay}
                                    disabled={paying || previewLoading}
                                    className="px-5 py-1.5 rounded-xl btn-theme-primary font-bold disabled:opacity-50 cursor-pointer"
                                >
                                    {paying ? 'Initiating...' : 'Proceed to Pay'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Printable GST Invoice Modal */}
            {viewInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs">
                    <div className="w-full max-w-md bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 p-6 space-y-4 text-xs shadow-2xl">
                        <div className="flex justify-between items-start border-b border-slate-100 dark:border-white/10 pb-3">
                            <div>
                                <h3 className="text-base font-black text-slate-900 dark:text-white">Platform Tax Invoice</h3>
                                <p className="font-mono text-slate-500 dark:text-slate-400">{viewInvoice.invoiceNo}</p>
                            </div>
                            <button type="button" onClick={() => setViewInvoice(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-1.5 text-slate-700 dark:text-slate-200">
                            {(viewInvoice.lineItemsJson || []).map((li, i) => (
                                <div key={i} className="flex justify-between">
                                    <span>{li.description}</span>
                                    <span className="font-semibold">{formatCurrency(li.amount)}</span>
                                </div>
                            ))}
                            <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                <span>GST ({viewInvoice.taxPercent}%)</span>
                                <span>{formatCurrency(viewInvoice.taxAmount)}</span>
                            </div>
                            <div className="flex justify-between font-black text-sm text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-white/10">
                                <span>Total Paid</span>
                                <span className="text-theme-primary">{formatCurrency(viewInvoice.paidAmount)}</span>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl btn-theme-primary font-bold cursor-pointer">
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print</span>
                            </button>
                            <button type="button" onClick={() => setViewInvoice(null)} className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientBillingPage;
