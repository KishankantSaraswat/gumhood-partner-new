import React from 'react';
import {
    CheckCircle2,
    Clock,
    XCircle,
    AlertTriangle,
    Loader2,
    RefreshCw,
    ArrowRight,
    Printer,
    Copy,
    Check,
    CreditCard,
    ShieldCheck,
    FileText,
    Calendar,
    Building2
} from 'lucide-react';
import { formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from '@/common';
import { usePaymentStatusLogic } from './paymentStatus.logic';

const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(val || 0));

const formatDateTime = (d) => formatDateTimeDDMMYYYY(d);

const formatDate = (d) => formatDateDDMMYYYY(d);

const STATUS_THEMES = {
    verifying: {
        headerClass: 'bg-theme-gradient',
        badgeClass: 'bg-white/20 text-white border-white/30',
        title: 'Verifying Your Payment...',
        subtitle: 'Confirming your transaction directly with the payment gateway.'
    },
    success: {
        headerClass: 'bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600',
        badgeClass: 'bg-white/20 text-white border-white/30',
        title: 'Payment Successful!',
        subtitle: 'Your GymOS SaaS subscription is now verified and active.'
    },
    pending: {
        headerClass: 'bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600',
        badgeClass: 'bg-white/20 text-white border-white/30',
        title: 'Payment Confirmation Pending',
        subtitle: 'We have not received final confirmation from the gateway yet.'
    },
    failed: {
        headerClass: 'bg-gradient-to-br from-rose-600 via-rose-500 to-red-600',
        badgeClass: 'bg-white/20 text-white border-white/30',
        title: 'Payment Verification Failed',
        subtitle: 'Your payment could not be confirmed or was declined.'
    },
    missing: {
        headerClass: 'bg-gradient-to-br from-slate-700 to-slate-800',
        badgeClass: 'bg-white/20 text-white border-white/30',
        title: 'Transaction Reference Missing',
        subtitle: 'No order or transaction ID was provided in the callback URL.'
    }
};

export const PaymentStatusPage = () => {
    const {
        status,
        checking,
        errorMessage,
        copiedRef,
        txSummary,
        canRetry,
        handleRetryVerify,
        handleCopyReference,
        handlePrintReceipt,
        goToDashboard,
        goToBilling
    } = usePaymentStatusLogic();

    const theme = STATUS_THEMES[status] || STATUS_THEMES.verifying;
    const hasDetails = status !== 'missing' && (txSummary.transactionNo !== '—' || txSummary.amount > 0);

    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b0f1a] flex items-center justify-center p-4 sm:p-6 print:bg-white print:p-0 text-xs">
            <div className="w-full max-w-xl bg-white dark:bg-[#121622] rounded-3xl shadow-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden print:shadow-none print:border-slate-300">
                {/* Status Banner Header */}
                <div className={`${theme.headerClass} px-6 py-7 text-white text-center relative`}>
                    <div className="w-14 h-14 mx-auto mb-3.5 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-lg">
                        {status === 'verifying' && <Loader2 className="w-7 h-7 text-white animate-spin" />}
                        {status === 'success' && <CheckCircle2 className="w-7 h-7 text-white" />}
                        {status === 'pending' && <Clock className="w-7 h-7 text-white" />}
                        {status === 'failed' && <XCircle className="w-7 h-7 text-white" />}
                        {status === 'missing' && <AlertTriangle className="w-7 h-7 text-white" />}
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold border mb-2.5 uppercase tracking-wide bg-white/15 border-white/25 text-white">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>
                            {status === 'success'
                                ? (txSummary.alreadyVerified ? 'Verified Payment' : `Paid via ${txSummary.provider}`)
                                : txSummary.provider}
                        </span>
                    </div>

                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                        {theme.title}
                    </h1>
                    <p className="text-white/90 text-xs mt-1 max-w-md mx-auto">
                        {theme.subtitle}
                    </p>

                    {hasDetails && txSummary.amount > 0 && (
                        <div className="mt-4 pt-3.5 border-t border-white/20 flex flex-col items-center">
                            <span className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                                {status === 'success' ? 'Total Amount Paid' : 'Transaction Amount'}
                            </span>
                            <span className="text-3xl font-black tracking-tight tabular-nums text-white mt-0.5">
                                {formatCurrency(txSummary.amount)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Body Content */}
                <div className="p-5 sm:p-6 space-y-4">
                    {/* Contextual Alert for Pending / Failed / Missing */}
                    {errorMessage && status !== 'success' && status !== 'verifying' && (
                        <div
                            className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                                status === 'pending'
                                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                            }`}
                        >
                            {status === 'pending'
                                ? <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                                : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                            <div className="space-y-1">
                                <p className="font-bold">
                                    {status === 'pending' ? 'Awaiting Gateway Confirmation' : 'Verification Notice'}
                                </p>
                                <p className="leading-relaxed opacity-90">{errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Verifying Skeleton Info */}
                    {status === 'verifying' && (
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-center space-y-2">
                            <p className="font-bold text-slate-800 dark:text-slate-100">
                                Checking gateway status and activating your subscription...
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Please do not close or refresh this window until verification finishes.
                            </p>
                        </div>
                    )}

                    {/* Receipt & Subscription Summary Card */}
                    {hasDetails && (
                        <div className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 overflow-hidden">
                            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="dash-kpi-icon-theme w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                                        <CreditCard className="w-4 h-4 theme-text" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-black text-slate-900 dark:text-white truncate">
                                            {txSummary.planName}
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                                            {txSummary.actionType} • {txSummary.cycles} {txSummary.cycles > 1 ? 'Cycles' : 'Cycle'}
                                            {txSummary.durationDays ? ` (${txSummary.durationDays} days)` : ''}
                                        </p>
                                    </div>
                                </div>
                                {txSummary.invoiceNumber && (
                                    <span className="theme-badge px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0">
                                        {txSummary.invoiceNumber}
                                    </span>
                                )}
                            </div>

                            <div className="p-4 space-y-2.5">
                                {txSummary.companyName && (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                                            <Building2 className="w-3.5 h-3.5" />
                                            Facility
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">
                                            {txSummary.companyName}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-slate-500 dark:text-slate-400">Transaction Reference</span>
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate tabular-nums">
                                            {txSummary.transactionNo}
                                        </span>
                                        {txSummary.transactionNo !== '—' && (
                                            <button
                                                type="button"
                                                onClick={handleCopyReference}
                                                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer print:hidden"
                                                title="Copy reference number"
                                            >
                                                {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {txSummary.gatewayOrderId && txSummary.gatewayOrderId !== '—' && (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">Gateway Order / Link ID</span>
                                        <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                                            {txSummary.gatewayOrderId}
                                        </span>
                                    </div>
                                )}

                                {txSummary.gatewayPaymentId && (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">Gateway Payment ID</span>
                                        <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                                            {txSummary.gatewayPaymentId}
                                        </span>
                                    </div>
                                )}

                                {(txSummary.completedAt || txSummary.createdAt) && (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">Date & Time</span>
                                        <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                                            {formatDateTime(txSummary.completedAt || txSummary.createdAt)}
                                        </span>
                                    </div>
                                )}

                                {status === 'success' && txSummary.expiryDate && (
                                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-200/70 dark:border-white/10">
                                        <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                                            Plan Valid Until
                                        </span>
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                                            {formatDate(txSummary.expiryDate)}
                                        </span>
                                    </div>
                                )}

                                {txSummary.baseAmount !== null && txSummary.taxAmount !== null && (
                                    <div className="pt-2.5 mt-1 border-t border-slate-200/80 dark:border-white/10 space-y-1.5">
                                        <div className="flex items-center justify-between gap-3 text-slate-500 dark:text-slate-400">
                                            <span>Plan Subtotal</span>
                                            <span className="tabular-nums font-medium">{formatCurrency(txSummary.baseAmount)}</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3 text-slate-500 dark:text-slate-400">
                                            <span>GST ({txSummary.taxPercent}%)</span>
                                            <span className="tabular-nums font-medium">{formatCurrency(txSummary.taxAmount)}</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3 font-black text-slate-900 dark:text-white pt-1">
                                            <span>Total Paid</span>
                                            <span className="theme-text tabular-nums">{formatCurrency(txSummary.amount)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Action Footer */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
                        {status === 'success' ? (
                            <>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={goToBilling}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                                    >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>View Billing</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handlePrintReceipt}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        <span>Print Receipt</span>
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={goToDashboard}
                                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl btn-theme-primary font-bold shadow-md cursor-pointer ml-auto"
                                >
                                    <span>Go to Dashboard</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={goToBilling}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                                >
                                    <span>Back to Plan & Billing</span>
                                </button>
                                {canRetry && (
                                    <button
                                        type="button"
                                        onClick={handleRetryVerify}
                                        disabled={checking}
                                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl btn-theme-primary font-bold shadow-md disabled:opacity-60 cursor-pointer ml-auto"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                                        <span>{checking ? 'Checking Gateway...' : 'Re-check Payment Status'}</span>
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentStatusPage;
