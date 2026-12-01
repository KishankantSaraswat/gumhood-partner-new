import React, { useMemo } from 'react';
import {
    RefreshCw,
    CreditCard,
    GitBranch,
    Users,
    Dumbbell,
    Check,
    ExternalLink,
    X,
    Printer,
    ShieldCheck,
    AlertTriangle,
    Crown,
    Sparkles,
    Lock,
    Loader2,
    Minus,
    Plus,
    Calendar,
    Layers
} from 'lucide-react';
import { PageTabs, DataTable, formatDateDDMMYYYY } from '@/common';
import { CLIENT_BILLING_TABS, useClientBillingLogic } from './clientBilling.logic';

const WIDTH_STEPS = [
    'w-0', 'w-[10%]', 'w-[20%]', 'w-[30%]', 'w-[40%]', 'w-[50%]',
    'w-[60%]', 'w-[70%]', 'w-[80%]', 'w-[90%]', 'w-full'
];

const CYCLE_PRESETS = [1, 3, 6, 12];

const getUsageBarClass = (percent, unlimited) => {
    if (unlimited) return 'w-1/4';
    const pct = Math.max(0, Math.min(100, Number(percent || 0)));
    const idx = Math.min(WIDTH_STEPS.length - 1, Math.round(pct / 10));
    return WIDTH_STEPS[idx];
};

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const formatDisplayDate = (ts) => formatDateDDMMYYYY(ts);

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
                    {formatDisplayDate(row.issuedAt)}
                </span>
            )
        },
        {
            key: 'totalAmount',
            title: 'Total (Incl. GST)',
            align: 'right',
            render: (row) => (
                <span className="font-bold text-xs text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(row.totalAmount)}
                </span>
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
            align: 'center',
            render: (row) => (
                <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                        row.status === 'paid'
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                            : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                    }`}
                >
                    <span className={`w-1.5 h-1.5 rounded-full ${row.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {row.status}
                </span>
            )
        }
    ], [setViewInvoice]);

    const usageItems = [
        {
            key: 'branches',
            label: 'Gym Branches',
            icon: GitBranch,
            iconClass: 'dash-kpi-icon-theme',
            cardClass: 'dash-kpi-theme',
            metric: subscription?.usage?.branches
        },
        {
            key: 'staffUsers',
            label: 'Staff Users',
            icon: Users,
            iconClass: 'dash-kpi-icon-blue',
            cardClass: 'dash-kpi-blue',
            metric: subscription?.usage?.staffUsers
        },
        {
            key: 'members',
            label: 'Active Members',
            icon: Users,
            iconClass: 'dash-kpi-icon-purple',
            cardClass: 'dash-kpi-purple',
            metric: subscription?.usage?.members
        },
        {
            key: 'membershipPlans',
            label: 'Membership Plans',
            icon: Dumbbell,
            iconClass: 'dash-kpi-icon-amber',
            cardClass: 'dash-kpi-amber',
            metric: subscription?.usage?.membershipPlans
        }
    ];

    const currentPlanObj = availablePlans.find((p) => p.id === subscription?.plan?.id) || null;
    const numericCycles = Math.min(12, Math.max(1, parseInt(checkoutModal.cycles || '1', 10) || 1));

    const closeCheckoutModal = () => {
        if (paying || verifying) return;
        setCheckoutModal({ isOpen: false, targetPlan: null, actionType: 'renew', cycles: '1' });
    };

    const estimatedExtendedDate = useMemo(() => {
        if (!preview?.totalDays) return null;
        const base =
            checkoutModal.actionType === 'renew' &&
            subscription?.expiryDate &&
            new Date(subscription.expiryDate).getTime() > Date.now()
                ? new Date(subscription.expiryDate)
                : new Date();
        const next = new Date(base.getTime() + Number(preview.totalDays) * 86400000);
        return formatDisplayDate(next);
    }, [preview?.totalDays, checkoutModal.actionType, subscription?.expiryDate]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 w-full pb-2.5 select-none animate-fade-in">
            {/* Top Tabs & Refresh */}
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                </button>
            </div>

            {activeTab === 'overview' && (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2.5 pr-0.5">
                    {/* Active Plan Summary Card */}
                    <div className="dash-kpi-card dash-kpi-theme flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl dash-kpi-icon-theme flex items-center justify-center shrink-0">
                                <Crown className="w-5 h-5 text-white" />
                            </div>
                            <div className="space-y-0.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                        Current Subscription Plan
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                                            subscription?.effectiveStatus === 'active'
                                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                                                : subscription?.effectiveStatus === 'grace'
                                                    ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                                                    : 'bg-theme-light text-theme-primary border-theme-light'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                                subscription?.effectiveStatus === 'active'
                                                    ? 'bg-emerald-500'
                                                    : subscription?.effectiveStatus === 'grace'
                                                        ? 'bg-amber-500'
                                                        : 'bg-theme-primary'
                                            }`}
                                        />
                                        {(subscription?.effectiveStatus || 'active').replace('_', ' ')}
                                    </span>
                                </div>
                                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug truncate">
                                    {subscription?.plan?.name || (subscription?.isLegacyUnassigned ? 'Standard Legacy Plan' : 'No Active Plan')}
                                </h2>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                    {subscription?.expiryDate ? (
                                        <>
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="w-3.5 h-3.5 theme-text" />
                                                Valid until <strong className="text-slate-700 dark:text-slate-200">{formatDisplayDate(subscription.expiryDate)}</strong>
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold theme-badge border">
                                                {subscription.daysRemaining ?? 0} days remaining
                                            </span>
                                        </>
                                    ) : (
                                        <span>No expiry limit applied yet.</span>
                                    )}
                                    {subscription?.inGracePeriod && (
                                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                            (Grace period active: {subscription.graceDaysRemaining} days remaining)
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {platformGateway?.configured ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                    <span>Online Payment Ready ({platformGateway.displayName || platformGateway.provider})</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] font-bold text-amber-700 dark:text-amber-400">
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
                                <div key={item.key} className={`dash-kpi-card ${item.cardClass} space-y-2`}>
                                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                        <span>{item.label}</span>
                                        <div className={`w-7 h-7 rounded-lg ${item.iconClass} flex items-center justify-center shrink-0`}>
                                            <Icon className="w-3.5 h-3.5 text-white" />
                                        </div>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-2">
                                        <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                                            {m.used}{' '}
                                            <span className="text-xs font-semibold text-slate-400">
                                                / {m.unlimited ? 'Unlimited' : m.limit}
                                            </span>
                                        </div>
                                        {limitLabel ? (
                                            <span className="px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-[10px] font-bold">
                                                {limitLabel}
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                                                {m.unlimited ? 'Unlimited' : `${Math.round(Number(m.percent || 0))}%`}
                                            </span>
                                        )}
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-white/10 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                m.exceeded ? 'bg-rose-500' : 'bg-theme-gradient'
                                            } ${getUsageBarClass(m.percent, m.unlimited)}`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Available Plans Comparison */}
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-xs font-extrabold tracking-wide text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 theme-text" />
                                <span>Available SaaS Plans & Upgrades</span>
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                            {availablePlans.map((plan) => {
                                const isCurrent = subscription?.plan?.id === plan.id;
                                const taxLabel = Number(plan.taxPercent ?? 18);
                                return (
                                    <div
                                        key={plan.id}
                                        className={`p-4 rounded-2xl border flex flex-col justify-between bg-white dark:bg-[#121622] shadow-xs transition-all hover:shadow-md ${
                                            isCurrent
                                                ? 'border-theme-primary ring-1 ring-theme-primary'
                                                : 'border-slate-200/90 dark:border-white/10'
                                        }`}
                                    >
                                        <div className="space-y-2.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h4 className="text-sm font-black text-slate-900 dark:text-white">{plan.name}</h4>
                                                    <p className="text-[11px] text-slate-400">{plan.tagline || `${plan.duration} days validity`}</p>
                                                </div>
                                                {isCurrent && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold theme-badge border shrink-0">
                                                        Current Plan
                                                    </span>
                                                )}
                                            </div>

                                            <div className="pb-2 border-b border-slate-100 dark:border-white/5">
                                                <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                                                    {formatCurrency(plan.pricing?.totalPayable ?? plan.price)}
                                                </span>
                                                <span className="text-[11px] text-slate-400 ml-1.5">
                                                    / {plan.duration} days (incl. {taxLabel}% GST)
                                                </span>
                                            </div>

                                            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                                                <li className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </span>
                                                    <span>Branches: <strong className="text-slate-800 dark:text-slate-100">{plan.maxBranches === null ? 'Unlimited' : plan.maxBranches}</strong></span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </span>
                                                    <span>Staff Users: <strong className="text-slate-800 dark:text-slate-100">{plan.maxStaffUsers === null ? 'Unlimited' : plan.maxStaffUsers}</strong></span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </span>
                                                    <span>Members: <strong className="text-slate-800 dark:text-slate-100">{plan.maxMembers === null ? 'Unlimited' : plan.maxMembers}</strong></span>
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </span>
                                                    <span><strong className="text-slate-800 dark:text-slate-100">{plan.includedMenusCount || 0}</strong> Modules Included</span>
                                                </li>
                                            </ul>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => openPlanCheckout(plan)}
                                            className={`mt-3.5 w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                <div
                    onClick={closeCheckoutModal}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden text-xs animate-modal-in"
                    >
                        {/* Modal Header */}
                        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-white/10 theme-panel-tint flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl dash-kpi-icon-theme flex items-center justify-center shrink-0">
                                    <CreditCard className="w-4 h-4 text-white" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                                            {checkoutModal.actionType === 'renew' ? 'Renew' : 'Upgrade to'} {checkoutModal.targetPlan.name}
                                        </h3>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold theme-badge border">
                                            {checkoutModal.actionType === 'renew' ? 'Renewal' : 'Upgrade'}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                        <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                                        <span className="truncate">
                                            Secured via {platformGateway?.displayName || platformGateway?.provider || 'Dynamic Platform Gateway'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeCheckoutModal}
                                disabled={paying || verifying}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
                                title="Close modal"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-5 space-y-4">
                            {/* Plan Snapshot Strip */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10">
                                <div className="flex items-center gap-1.5">
                                    <GitBranch className="w-3.5 h-3.5 theme-text shrink-0" />
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Branches: <strong className="text-slate-800 dark:text-slate-100">{checkoutModal.targetPlan.maxBranches ?? '∞'}</strong>
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5 theme-text shrink-0" />
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Staff: <strong className="text-slate-800 dark:text-slate-100">{checkoutModal.targetPlan.maxStaffUsers ?? '∞'}</strong>
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Dumbbell className="w-3.5 h-3.5 theme-text shrink-0" />
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Members: <strong className="text-slate-800 dark:text-slate-100">{checkoutModal.targetPlan.maxMembers ?? '∞'}</strong>
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Layers className="w-3.5 h-3.5 theme-text shrink-0" />
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Modules: <strong className="text-slate-800 dark:text-slate-100">{checkoutModal.targetPlan.includedMenusCount || 0}</strong>
                                    </span>
                                </div>
                            </div>

                            {/* Interactive Billing Cycles Selector */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor="billing-cycles-input" className="font-bold text-slate-700 dark:text-slate-200">
                                        Billing Cycles
                                    </label>
                                    <span className="text-[11px] font-medium text-slate-400">
                                        {checkoutModal.targetPlan.duration || 30} days / cycle
                                        {estimatedExtendedDate ? ` • Valid till ${estimatedExtendedDate}` : ''}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    {/* Quick Preset Pills */}
                                    <div className="flex items-center p-1 bg-slate-100/90 dark:bg-white/5 rounded-xl border border-slate-200/70 dark:border-white/10 gap-0.5">
                                        {CYCLE_PRESETS.map((preset) => {
                                            const isSelected = numericCycles === preset;
                                            return (
                                                <button
                                                    key={preset}
                                                    type="button"
                                                    disabled={Boolean(checkoutData) || paying}
                                                    onClick={() => handleCycleChange(preset)}
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                                        isSelected
                                                            ? 'dash-filter-pill-active font-black'
                                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                                                    }`}
                                                >
                                                    {preset} {preset === 1 ? 'Cycle' : 'Cycles'}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Stepper Control */}
                                    <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] overflow-hidden">
                                        <button
                                            type="button"
                                            disabled={numericCycles <= 1 || Boolean(checkoutData) || paying}
                                            onClick={() => handleCycleChange(numericCycles - 1)}
                                            className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                            title="Decrease cycles"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <input
                                            id="billing-cycles-input"
                                            type="number"
                                            min="1"
                                            max="12"
                                            disabled={Boolean(checkoutData) || paying}
                                            value={checkoutModal.cycles}
                                            onChange={(e) => handleCycleChange(e.target.value)}
                                            className="w-12 py-1 text-center font-black text-xs bg-transparent text-slate-900 dark:text-white border-x border-slate-200 dark:border-white/10 tabular-nums disabled:opacity-50"
                                        />
                                        <button
                                            type="button"
                                            disabled={numericCycles >= 12 || Boolean(checkoutData) || paying}
                                            onClick={() => handleCycleChange(numericCycles + 1)}
                                            className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                            title="Increase cycles"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Itemized Pricing Breakdown Card */}
                            <div className="rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 overflow-hidden">
                                {previewLoading ? (
                                    <div className="p-5 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        <Loader2 className="w-4 h-4 animate-spin theme-text" />
                                        <span>Calculating plan pricing & GST...</span>
                                    </div>
                                ) : preview ? (
                                    <>
                                        <div className="p-3.5 space-y-2">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-slate-500 dark:text-slate-400">
                                                    Plan Price ({numericCycles} × {checkoutModal.targetPlan.duration || 30} days = {preview.totalDays} days)
                                                </span>
                                                <span className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                                                    {formatCurrency(preview.baseAmount)}
                                                </span>
                                            </div>
                                            {preview.prorationCredit > 0 && (
                                                <div className="flex items-center justify-between gap-3 text-emerald-600 dark:text-emerald-400 font-semibold">
                                                    <span>Unused Plan Credit</span>
                                                    <span className="tabular-nums">-{formatCurrency(preview.prorationCredit)}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between gap-3 text-slate-500 dark:text-slate-400">
                                                <span>GST ({preview.taxPercent}%)</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                                                    {formatCurrency(preview.taxAmount)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="px-3.5 py-2.5 theme-panel-tint border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                                            <span className="text-xs font-black text-slate-900 dark:text-white">
                                                Net Payable
                                            </span>
                                            <span className="text-base sm:text-lg font-black theme-text tabular-nums">
                                                {formatCurrency(preview.netPayable)}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="p-4 text-center text-xs text-slate-400">
                                        Select billing cycles to view pricing breakdown.
                                    </div>
                                )}
                            </div>

                            {/* Active Checkout Payment Links / QR */}
                            {checkoutData && !checkoutData.instantActivated && (
                                <div className="p-4 rounded-xl border border-theme-light bg-theme-light space-y-3 text-center">
                                    <p className="font-bold text-theme-primary">
                                        Transaction Ready • <span className="font-mono">{checkoutData.transactionNo}</span>
                                    </p>
                                    {checkoutData.qrCode && (
                                        <img
                                            src={checkoutData.qrCode}
                                            alt="Payment QR"
                                            className="w-40 h-40 mx-auto rounded-xl bg-white p-1.5 border border-slate-200 shadow-xs"
                                        />
                                    )}
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        {checkoutData.paymentLink && (
                                            <a
                                                href={checkoutData.paymentLink}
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
                                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition-colors disabled:opacity-50"
                                        >
                                            {verifying ? 'Verifying...' : "I've Paid — Verify Now"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                                <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
                                <span>Instant activation • GST invoice included</span>
                            </span>
                            <div className="flex items-center gap-2 ml-auto">
                                <button
                                    type="button"
                                    onClick={closeCheckoutModal}
                                    disabled={paying || verifying}
                                    className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-40"
                                >
                                    Cancel
                                </button>
                                {!checkoutData && (
                                    <button
                                        type="button"
                                        onClick={handleProceedToPay}
                                        disabled={paying || previewLoading}
                                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl btn-theme-primary font-bold disabled:opacity-50 cursor-pointer"
                                    >
                                        {paying ? (
                                            <>
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span>Initiating...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard className="w-3.5 h-3.5" />
                                                <span>
                                                    Proceed to Pay{preview ? ` ${formatCurrency(preview.netPayable)}` : ''}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Printable GST Invoice Modal */}
            {viewInvoice && (
                <div
                    onClick={() => setViewInvoice(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden text-xs shadow-2xl animate-modal-in"
                    >
                        <div className="px-5 py-3.5 theme-panel-tint border-b border-slate-200/80 dark:border-white/10 flex justify-between items-start">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white">Platform Tax Invoice</h3>
                                <p className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                                    {viewInvoice.invoiceNo}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setViewInvoice(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3 text-slate-700 dark:text-slate-200">
                            <div className="space-y-2">
                                {(viewInvoice.lineItemsJson || []).map((li, i) => (
                                    <div key={i} className="flex justify-between gap-4">
                                        <span>{li.description}</span>
                                        <span className="font-bold tabular-nums">{formatCurrency(li.amount)}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between gap-4 text-slate-500 dark:text-slate-400">
                                    <span>GST ({viewInvoice.taxPercent}%)</span>
                                    <span className="font-semibold tabular-nums">{formatCurrency(viewInvoice.taxAmount)}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center font-black text-sm text-slate-900 dark:text-white pt-3 border-t border-dashed border-slate-200 dark:border-white/10">
                                <span>Total Paid</span>
                                <span className="text-base theme-text tabular-nums">{formatCurrency(viewInvoice.paidAmount)}</span>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setViewInvoice(null)}
                                    className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                >
                                    Close
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl btn-theme-primary font-bold cursor-pointer"
                                >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>Print</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientBillingPage;
