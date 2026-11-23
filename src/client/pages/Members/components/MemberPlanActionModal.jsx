import React from 'react';
import { createPortal } from 'react-dom';
import {
    X,
    RefreshCw,
    ArrowUpCircle,
    ArrowDownCircle,
    Calendar,
    Percent,
    Receipt,
    AlertTriangle,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { SearchableSelect, ConfirmDialog, StatusBadge } from '@/common';
import { useMemberPlanActionLogic } from '../memberPlanAction.logic';

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const formatDate = (val) => {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const MemberPlanActionModal = ({
    isOpen,
    member,
    initialMode = 'RENEW',
    gymId,
    onSuccess,
    onClose,
    onOpenTaxMaster
}) => {
    const {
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
    } = useMemberPlanActionLogic({ isOpen, member, initialMode, gymId, onSuccess, onClose });

    if (!isOpen) return null;

    const currentPlan = summary?.currentPlan;
    const hasActivePlan = Boolean(currentPlan?.isActive);
    const pricing = preview?.pricing || {};
    const warnings = preview?.warnings || [];

    const submitLabel =
        mode === 'RENEW'
            ? 'Confirm Renewal'
            : mode === 'UPGRADE'
                ? (executionMode === 'SCHEDULED' ? 'Schedule Upgrade' : 'Confirm Upgrade')
                : (executionMode === 'SCHEDULED' ? 'Schedule Downgrade' : 'Confirm Downgrade');

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => !submitting && onClose?.()}
        >
            <div
                className="w-full max-w-3xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between shrink-0">
                    <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            Manage Membership Plan • {member?.name || summary?.member?.name || 'Member'}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Renew, upgrade, or downgrade manually with automatic billing & ledger sync
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {summaryLoading ? (
                    <div className="py-16 flex flex-col items-center justify-center text-center">
                        <RefreshCw className="w-6 h-6 text-orange-500 animate-spin mb-2" />
                        <span className="text-xs text-slate-400">Loading member plan & tax configuration...</span>
                    </div>
                ) : (
                    <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar space-y-3.5 text-xs">
                        {/* Block 1: Current Plan Snapshot */}
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-0.5">
                                <span className="text-[11px] text-slate-400 block">Current Membership</span>
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {currentPlan ? currentPlan.planName : 'No plan assigned yet'}
                                    </span>
                                    {currentPlan && (
                                        <StatusBadge
                                            status={!currentPlan.isExpired}
                                            activeLabel={`${currentPlan.remainingDays} days left`}
                                            inactiveLabel="Expired"
                                        />
                                    )}
                                </div>
                            </div>

                            {currentPlan && (
                                <div className="flex items-center gap-4 text-[11px]">
                                    <div>
                                        <span className="text-slate-400 block">Expiry Date</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {formatDate(currentPlan.expiryDate)}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 block">Unused Credit</span>
                                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(currentPlan.unusedCredit)}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {summary?.scheduledChange && (
                            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                                <Clock className="w-4 h-4 shrink-0 text-amber-500" />
                                <span>
                                    Scheduled {summary.scheduledChange.changeType.toLowerCase()} to{' '}
                                    <strong>{summary.scheduledChange.toPlan?.name}</strong> effective on{' '}
                                    <strong>{formatDate(summary.scheduledChange.effectiveDate)}</strong>.
                                </span>
                            </div>
                        )}

                        {/* Block 2: Mode Tabs & Plan Options */}
                        <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { id: 'RENEW', label: hasActivePlan ? 'Renew Plan' : 'Renew / Assign', icon: RefreshCw },
                                    { id: 'UPGRADE', label: 'Upgrade Plan', icon: ArrowUpCircle },
                                    { id: 'DOWNGRADE', label: 'Downgrade Plan', icon: ArrowDownCircle }
                                ].map((item) => {
                                    const Icon = item.icon;
                                    const active = mode === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => handleModeChange(item.id)}
                                            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                                active
                                                    ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                                                    : 'bg-white dark:bg-[#161a26] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-orange-400'
                                            }`}
                                        >
                                            <Icon className="w-3.5 h-3.5" />
                                            <span>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className={mode === 'RENEW' ? 'sm:col-span-1' : 'sm:col-span-1'}>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                        Target Membership Plan<span className="text-rose-500">*</span>
                                    </label>
                                    <SearchableSelect
                                        options={planOptions}
                                        value={targetPlanId}
                                        onChange={(val) => setTargetPlanId(val || '')}
                                        placeholder="Select membership plan"
                                        searchPlaceholder="Search plan..."
                                    />
                                    {errors.targetPlanId && <p className="text-rose-500 text-[11px] mt-1">{errors.targetPlanId}</p>}
                                </div>

                                {mode === 'RENEW' ? (
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Renewal Cycles
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="12"
                                                value={cycles}
                                                onChange={(e) => setCycles(e.target.value)}
                                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                            />
                                            {errors.cycles && <p className="text-rose-500 text-[11px] mt-1">{errors.cycles}</p>}
                                        </div>
                                        {!hasActivePlan && (
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                    Start Date
                                                </label>
                                                <input
                                                    type="date"
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                                />
                                            </div>
                                        )}
                                        {hasActivePlan && (
                                            <div className="flex items-end pb-2">
                                                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={customExpiryEnabled}
                                                        onChange={(e) => setCustomExpiryEnabled(e.target.checked)}
                                                        className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                                                    />
                                                    <span>Custom expiry</span>
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Effective Timing
                                        </label>
                                        <SearchableSelect
                                            options={
                                                hasActivePlan
                                                    ? [
                                                        { value: 'IMMEDIATE', label: 'Immediate (Effective Today)' },
                                                        { value: 'SCHEDULED', label: `Schedule at Current Expiry (${formatDate(currentPlan.expiryDate)})` }
                                                    ]
                                                    : [{ value: 'IMMEDIATE', label: 'Immediate (Effective Today)' }]
                                            }
                                            value={hasActivePlan ? executionMode : 'IMMEDIATE'}
                                            onChange={(val) => setExecutionMode(val || 'IMMEDIATE')}
                                            disabled={!hasActivePlan}
                                        />
                                    </div>
                                )}
                            </div>

                            {mode === 'RENEW' && customExpiryEnabled && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Custom Expiry Date<span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            value={customExpiryDate}
                                            onChange={(e) => setCustomExpiryDate(e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                        />
                                        {errors.customExpiryDate && <p className="text-rose-500 text-[11px] mt-1">{errors.customExpiryDate}</p>}
                                    </div>
                                </div>
                            )}

                            {mode !== 'RENEW' && hasActivePlan && executionMode === 'IMMEDIATE' && (
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={applyProration}
                                            onChange={(e) => setApplyProration(e.target.checked)}
                                            className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                                        />
                                        <span>Apply prorated unused credit from current plan</span>
                                    </label>

                                    {Number(pricing.excessCredit || 0) > 0 && (
                                        <div className="w-full sm:w-64">
                                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                                Excess Credit Handling ({formatCurrency(pricing.excessCredit)})
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'EXTRA_DAYS', label: 'Convert to extra validity days' },
                                                    { value: 'CREDIT_NOTE', label: 'Issue credit note balance' },
                                                    { value: 'REFUND', label: 'Record refund payout' },
                                                    { value: 'NONE', label: 'Forfeit unused balance' }
                                                ]}
                                                value={excessHandling}
                                                onChange={(val) => setExcessHandling(val || 'EXTRA_DAYS')}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Block 3: Tax Master, Discount & Live Server Breakdown */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                            <div className="lg:col-span-6 space-y-2.5">
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                            <Percent className="w-3.5 h-3.5 text-orange-500" />
                                            <span>Tax Slab (Tax Master)</span>
                                        </label>
                                        {onOpenTaxMaster && (
                                            <button
                                                type="button"
                                                onClick={() => { onClose?.(); onOpenTaxMaster(); }}
                                                className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                                            >
                                                Manage taxes
                                            </button>
                                        )}
                                    </div>
                                    <SearchableSelect
                                        options={taxOptions}
                                        value={taxId}
                                        onChange={(val) => setTaxId(val || '')}
                                        placeholder="Select tax slab"
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-1">
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Discount Type
                                        </label>
                                        <SearchableSelect
                                            options={[
                                                { value: 'FLAT', label: 'Flat (₹)' },
                                                { value: 'PERCENT', label: 'Percent (%)' }
                                            ]}
                                            value={discountType}
                                            onChange={(val) => setDiscountType(val || 'FLAT')}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Manual Discount
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={manualDiscount}
                                            onChange={(e) => setManualDiscount(e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                        />
                                        {errors.manualDiscount && <p className="text-rose-500 text-[11px] mt-1">{errors.manualDiscount}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Live Server Preview Card */}
                            <div className="lg:col-span-6 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-1.5">
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70 dark:border-white/10">
                                    <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                        <Receipt className="w-3.5 h-3.5 text-orange-500" />
                                        <span>Billing Summary</span>
                                    </span>
                                    {previewLoading && <RefreshCw className="w-3.5 h-3.5 text-orange-500 animate-spin" />}
                                </div>

                                {previewError ? (
                                    <p className="text-rose-500 text-[11px] py-2">{previewError}</p>
                                ) : preview ? (
                                    <div className="space-y-1 text-[11px]">
                                        <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                            <span>Plan Base Price ({preview.cycles > 1 ? `${preview.cycles} cycles` : `${preview.totalNewValidityDays} days`})</span>
                                            <span className="font-semibold">{formatCurrency(pricing.planBasePrice)}</span>
                                        </div>
                                        {Number(pricing.planDiscount || 0) > 0 && (
                                            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                                <span>Plan Discount</span>
                                                <span>-{formatCurrency(pricing.planDiscount)}</span>
                                            </div>
                                        )}
                                        {Number(pricing.prorationCredit || 0) > 0 && (
                                            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                                <span>Proration Credit ({preview.currentPlan?.remainingDays}d left)</span>
                                                <span>-{formatCurrency(pricing.prorationCredit)}</span>
                                            </div>
                                        )}
                                        {Number(pricing.manualDiscount || 0) > 0 && (
                                            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                                <span>Manual Discount</span>
                                                <span>-{formatCurrency(pricing.manualDiscount)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                            <span>
                                                {pricing.taxName || 'Tax'} ({Number(pricing.taxRate || 0)}% {pricing.taxCalculationMode === 'INCLUSIVE' ? 'Incl.' : 'Excl.'})
                                            </span>
                                            <span>{formatCurrency(pricing.taxAmount)}</span>
                                        </div>
                                        {Number(pricing.taxAmount || 0) > 0 && (Number(pricing.cgstAmount || 0) > 0 || Number(pricing.igstAmount || 0) > 0) && (
                                            <div className="flex justify-end text-[10px] text-slate-400">
                                                {Number(pricing.igstAmount || 0) > 0
                                                    ? `IGST: ${formatCurrency(pricing.igstAmount)}`
                                                    : `CGST: ${formatCurrency(pricing.cgstAmount)} • SGST: ${formatCurrency(pricing.sgstAmount)}`}
                                            </div>
                                        )}
                                        <div className="pt-1.5 mt-1 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                                            <span className="font-bold text-slate-900 dark:text-white">Net Payable</span>
                                            <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                                                {formatCurrency(pricing.netPayable)}
                                            </span>
                                        </div>
                                        <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                Validity:
                                            </span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                {formatDate(preview.effectiveDate)} → {formatDate(preview.newExpiryDate)}
                                                {preview.extraDaysGranted > 0 ? ` (+${preview.extraDaysGranted} bonus days)` : ''}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-slate-400 text-[11px] py-2">Select a plan to preview pricing & expiry.</p>
                                )}
                            </div>
                        </div>

                        {/* Warnings */}
                        {warnings.length > 0 && (
                            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 space-y-1">
                                {warnings.map((w, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                                        <span>{w}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Block 4: Payment Collection & Audit */}
                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                        Payment Option
                                    </label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'PAID', label: 'Paid in Full' },
                                            { value: 'PARTIAL', label: 'Partial Payment' },
                                            { value: 'UNPAID', label: 'Pay Later (Unpaid Invoice)' },
                                            { value: 'WAIVED', label: 'Complementary (₹0)' }
                                        ]}
                                        value={paymentStatus}
                                        onChange={(val) => setPaymentStatus(val || 'PAID')}
                                    />
                                </div>

                                {paymentStatus === 'PARTIAL' && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Amount Collected Now<span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            step="0.01"
                                            placeholder="Enter amount"
                                            value={amountCollected}
                                            onChange={(e) => setAmountCollected(e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                        />
                                        {errors.amountCollected && <p className="text-rose-500 text-[11px] mt-1">{errors.amountCollected}</p>}
                                    </div>
                                )}

                                {(paymentStatus === 'PAID' || paymentStatus === 'PARTIAL') && Number(pricing.netPayable || 0) > 0 && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Payment Mode
                                        </label>
                                        <SearchableSelect
                                            options={[
                                                { value: 'CASH', label: 'Cash' },
                                                { value: 'UPI', label: 'UPI' },
                                                { value: 'CARD', label: 'Card' },
                                                { value: 'BANK_TRANSFER', label: 'Bank Transfer' }
                                            ]}
                                            value={paymentMode}
                                            onChange={(val) => setPaymentMode(val || 'CASH')}
                                        />
                                    </div>
                                )}

                                {(paymentStatus === 'PAID' || paymentStatus === 'PARTIAL') && Number(pricing.netPayable || 0) > 0 && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                            Reference / UTR No{['UPI', 'CARD', 'BANK_TRANSFER'].includes(paymentMode) && <span className="text-rose-500">*</span>}
                                        </label>
                                        <input
                                            type="text"
                                            placeholder={paymentMode === 'CASH' ? 'Optional receipt ref' : 'UTR / transaction reference'}
                                            value={paymentReference}
                                            onChange={(e) => setPaymentReference(e.target.value)}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                        />
                                        {errors.paymentReference && <p className="text-rose-500 text-[11px] mt-1">{errors.paymentReference}</p>}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                        Reason {(Number(manualDiscount || 0) > 0 || paymentStatus === 'WAIVED' || customExpiryEnabled || (mode === 'DOWNGRADE' && executionMode === 'IMMEDIATE' && Number(pricing.excessCredit || 0) > 0 && excessHandling === 'NONE')) && <span className="text-rose-500">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Reason for renewal, upgrade, downgrade, or discount"
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                    />
                                    {errors.reason && <p className="text-rose-500 text-[11px] mt-1">{errors.reason}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                        Front-desk Notes (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Additional remarks for invoice"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                    />
                                </div>
                            </div>

                            {summary?.member?.status !== 'active' && (
                                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={reactivateMember}
                                        onChange={(e) => setReactivateMember(e.target.checked)}
                                        className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                                    />
                                    <span>Reactivate member status upon completion</span>
                                </label>
                            )}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 flex items-center justify-end gap-2.5 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => executeSubmit(false)}
                        disabled={submitting || summaryLoading || previewLoading || !preview}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{submitting ? 'Processing...' : submitLabel}</span>
                    </button>
                </div>
            </div>

            <ConfirmDialog
                isOpen={confirmReplaceOpen}
                title="Replace Scheduled Plan Change"
                message={`This member already has a scheduled change to "${summary?.scheduledChange?.toPlan?.name || 'another plan'}" on ${formatDate(summary?.scheduledChange?.effectiveDate)}. Replace it with this new scheduled change?`}
                confirmText="Replace Scheduled Change"
                cancelText="Keep Existing"
                type="warning"
                onConfirm={() => executeSubmit(true)}
                onClose={() => setConfirmReplaceOpen(false)}
            />
        </div>,
        document.body
    );
};

export default MemberPlanActionModal;
