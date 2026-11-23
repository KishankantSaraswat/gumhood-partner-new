import React, { useMemo } from 'react';
import {
    RefreshCw, CreditCard, Clock, Mail, Ban, CheckCircle2, X, AlertTriangle
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    ConfirmDialog,
    SearchableSelect,
    sanitizeText
} from '../../../common';
import { SUBSCRIPTION_FILTERS, useSubscriptionsLogic } from './subscriptions.logic';

const STATUS_BADGE = {
    active: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
    trial: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
    grace: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
    expired: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
    pending_payment: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/20',
    suspended: 'bg-slate-100 dark:bg-white/5 text-slate-500 border-slate-200 dark:border-white/10'
};

export const SubscriptionsPage = () => {
    const {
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
    } = useSubscriptionsLogic();

    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Actions',
            align: 'center',
            width: '190px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1">
                    <button
                        type="button"
                        onClick={() => openRenewModal(row)}
                        className="px-2 py-1 rounded-lg bg-theme-light text-theme-primary border border-theme-light hover:brightness-95 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-all"
                        title="Renew, Upgrade or Record Payment"
                    >
                        <CreditCard className="w-3 h-3" />
                        <span>Manage</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => openExtendModal(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-500 cursor-pointer"
                        title="Extend Validity / Quota Override"
                    >
                        <Clock className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSendReminder(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-amber-500 hover:text-amber-500 cursor-pointer"
                        title="Send Expiry Reminder Email"
                    >
                        <Mail className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setConfirmModal({
                                isOpen: true,
                                company: row,
                                targetStatus: row.effectiveStatus === 'suspended' ? 'active' : 'suspended'
                            })
                        }
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        title={row.effectiveStatus === 'suspended' ? 'Reactivate Company' : 'Suspend Company'}
                    >
                        {row.effectiveStatus === 'suspended' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Ban className="w-3.5 h-3.5" />}
                    </button>
                </div>
            )
        },
        {
            key: 'companyName',
            title: 'Gym Company',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="py-0.5">
                    <div className="font-bold text-slate-900 dark:text-white text-xs">{row.companyName}</div>
                    <div className="text-[11px] text-slate-400">{row.companyEmail || row.companyPhone || '—'}</div>
                </div>
            )
        },
        {
            key: 'plan',
            title: 'Plan & Status',
            align: 'left',
            render: (row) => {
                const st = row.effectiveStatus || 'active';
                return (
                    <div className="space-y-1">
                        <div className="text-xs font-bold text-theme-primary">
                            {row.plan?.name || (row.isLegacyUnassigned ? 'Legacy (Unassigned)' : 'No Plan')}
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${STATUS_BADGE[st] || STATUS_BADGE.active}`}>
                            {st.replace('_', ' ')}
                        </span>
                    </div>
                );
            }
        },
        {
            key: 'expiryDate',
            title: 'Validity & Expiry',
            align: 'left',
            render: (row) => (
                <div className="text-xs">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {row.expiryDate ? new Date(row.expiryDate).toLocaleDateString('en-IN') : 'No expiry set'}
                    </div>
                    {row.inGracePeriod && (
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            Grace: {row.graceDaysRemaining}d left
                        </span>
                    )}
                    {!row.inGracePeriod && row.daysOverdue > 0 && (
                        <span className="text-[11px] font-bold text-rose-500">
                            Overdue by {row.daysOverdue}d
                        </span>
                    )}
                    {!row.inGracePeriod && row.daysRemaining !== null && row.daysOverdue === 0 && (
                        <span className={`text-[11px] font-semibold ${row.daysRemaining <= 7 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                            {row.daysRemaining} days left
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'usage',
            title: 'Live Quota Usage',
            align: 'left',
            render: (row) => {
                const u = row.usage || {};
                const pill = (label, metric) => (
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                        metric?.exceeded
                            ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 border-rose-200 dark:border-rose-500/30'
                            : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                    }`}>
                        {label}: {metric?.used ?? 0}/{metric?.unlimited ? '∞' : (metric?.limit ?? '∞')}
                    </span>
                );
                return (
                    <div className="flex flex-wrap gap-1">
                        {pill('Br', u.branches)}
                        {pill('Staff', u.staffUsers)}
                        {pill('Mem', u.members)}
                    </div>
                );
            }
        },
        {
            key: 'lifetimePaid',
            title: 'Total Collected',
            align: 'right',
            sortable: true,
            render: (row) => (
                <div className="text-right">
                    <div className="font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                        ₹{Number(row.lifetimePaid || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-400">
                        {row.lastPaymentAt ? new Date(row.lastPaymentAt).toLocaleDateString('en-IN') : 'No payments'}
                    </div>
                </div>
            )
        }
    ], [openRenewModal, openExtendModal, handleSendReminder, setConfirmModal]);

    const filterTabItems = useMemo(
        () => SUBSCRIPTION_FILTERS.map((f) => ({
            id: f.key,
            label: f.label,
            count: summary[f.key] ?? 0
        })),
        [summary]
    );

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 w-full">
            {/* Filter Pills Strip matching PageTabs */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <PageTabs
                    items={filterTabItems}
                    activeTab={activeFilter}
                    onTabChange={(key) => {
                        setActiveFilter(key);
                        pagination.resetPagination();
                    }}
                    layoutId="admin-subscriptions-filter-tabs"
                />

                <button
                    type="button"
                    onClick={loadData}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                </button>
            </div>

            <div className="shrink-0">
                <FilterPanel
                    title="Search & Plan Filter"
                    onApply={loadData}
                    onReset={() => {
                        setSearchText('');
                        setPlanFilter('all');
                        setActiveFilter('all');
                    }}
                >
                    <input
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Search gym company, email or phone..."
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                    />
                    <SearchableSelect
                        options={[
                            { value: 'all', label: 'All SaaS Plans' },
                            ...plans.map((p) => ({ value: String(p.id), label: `${p.name} (₹${p.price})` }))
                        ]}
                        value={String(planFilter)}
                        onChange={(val) => setPlanFilter(val || 'all')}
                        placeholder="Filter by Plan"
                    />
                </FilterPanel>
            </div>

            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <DataTable
                    tableId="admin-subscriptions-table"
                    columns={columns}
                    data={paginatedSubscriptions}
                    loading={loading}
                    emptyMessage="No companies match this filter."
                    showSno={true}
                    sorting={{ sortKey, sortDirection, onSort: handleSort }}
                    pagination={{
                        currentPage: pagination.currentPage,
                        totalPages: Math.ceil(subscriptions.length / pagination.rowsPerPage) || 1,
                        totalRecords: subscriptions.length,
                        rowsPerPage: pagination.rowsPerPage,
                        onPageChange: pagination.handlePageChange,
                        onRowsPerPageChange: pagination.handleRowsPerPageChange,
                        rowsPerPageOptions: [15, 25, 50]
                    }}
                />
            </div>

            {/* Renew / Upgrade / Collect Offline Payment Modal */}
            {renewModal.isOpen && renewModal.company && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
                    <form
                        onSubmit={handleSubmitRenew}
                        className="w-full max-w-2xl bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                                    <CreditCard className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                        Manage Subscription • {renewModal.company.companyName}
                                    </h3>
                                    <p className="text-[11px] text-slate-400">
                                        Assign, renew, upgrade or record offline payment from client
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setRenewModal({ isOpen: false, company: null })}
                                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 overflow-y-auto space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Action Type</label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'renew', label: 'Renew Current / Collect Payment' },
                                            { value: 'upgrade', label: 'Upgrade Plan (with Proration Credit)' },
                                            { value: 'downgrade', label: 'Downgrade / Switch Plan' },
                                            { value: 'new', label: 'Assign Plan & Record Payment' },
                                            { value: 'trial', label: 'Start Free Trial Period' },
                                            { value: 'pending_payment', label: 'Assign Plan (Lock until Client Pays Online)' }
                                        ]}
                                        value={renewForm.actionType}
                                        onChange={(v) => handleRenewFormChange('actionType', v || 'renew')}
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">SaaS Plan</label>
                                    <SearchableSelect
                                        options={plans.map((p) => ({
                                            value: String(p.id),
                                            label: `${p.name} — ₹${p.price} / ${p.duration}d`
                                        }))}
                                        value={renewForm.targetPlanId}
                                        onChange={(v) => handleRenewFormChange('targetPlanId', v || '')}
                                    />
                                </div>
                            </div>

                            {renewForm.actionType !== 'trial' && (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Billing Cycles</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={renewForm.cycles}
                                            onChange={(e) => handleRenewFormChange('cycles', e.target.value)}
                                            className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Manual Discount (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={renewForm.manualDiscount}
                                            onChange={(e) => handleRenewFormChange('manualDiscount', e.target.value)}
                                            className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                        />
                                    </div>
                                    {renewForm.actionType !== 'pending_payment' && (
                                        <div>
                                            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Payment Mode</label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'upi', label: 'UPI / QR' },
                                                    { value: 'bank_transfer', label: 'Bank Transfer / NEFT' },
                                                    { value: 'cash', label: 'Cash' },
                                                    { value: 'cheque', label: 'Cheque' },
                                                    { value: 'online_gateway', label: 'Online Gateway (Manual)' }
                                                ]}
                                                value={renewForm.paymentMode}
                                                onChange={(v) => handleRenewFormChange('paymentMode', v || 'upi')}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {renewPreview && (
                                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-1.5">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500 dark:text-slate-400">Base Price ({renewPreview.totalDays} days)</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{renewPreview.baseAmount}</span>
                                    </div>
                                    {renewPreview.planDiscount + renewPreview.manualDiscount > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                            <span>Discounts</span>
                                            <span>-₹{renewPreview.planDiscount + renewPreview.manualDiscount}</span>
                                        </div>
                                    )}
                                    {renewPreview.prorationCredit > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                            <span>Unused Plan Proration Credit</span>
                                            <span>-₹{renewPreview.prorationCredit}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                        <span>GST ({renewPreview.taxPercent}%)</span>
                                        <span>₹{renewPreview.taxAmount}</span>
                                    </div>
                                    <div className="flex justify-between pt-1.5 border-t border-slate-200 dark:border-white/10 font-bold text-sm text-slate-900 dark:text-white">
                                        <span>Net Payable</span>
                                        <span className="text-theme-primary">₹{renewPreview.netPayable}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400">
                                        Validity: {new Date(renewPreview.startDate).toLocaleDateString('en-IN')} → {new Date(renewPreview.endDate).toLocaleDateString('en-IN')}
                                    </p>
                                    {renewPreview.quotaWarnings?.length > 0 && (
                                        <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-start gap-1.5 text-[11px]">
                                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                            <div>{renewPreview.quotaWarnings.join(' ')}</div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {!['trial', 'pending_payment'].includes(renewForm.actionType) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Amount Collected (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={renewForm.amountPaid}
                                            onChange={(e) => handleRenewFormChange('amountPaid', e.target.value)}
                                            className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">UTR / Reference No.</label>
                                        <input
                                            type="text"
                                            value={renewForm.referenceNo}
                                            onChange={(e) => handleRenewFormChange('referenceNo', sanitizeText(e.target.value))}
                                            placeholder="Optional receipt/UTR ID"
                                            className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-4">
                                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={renewForm.syncRights}
                                        onChange={(e) => handleRenewFormChange('syncRights', e.target.checked)}
                                        className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                    />
                                    <span>Sync plan modules to company rights</span>
                                </label>
                                {renewForm.syncRights && (
                                    <label className="inline-flex items-center gap-2 font-semibold text-theme-primary cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={renewForm.forceSyncRights}
                                            onChange={(e) => handleRenewFormChange('forceSyncRights', e.target.checked)}
                                            className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                        />
                                        <span>Overwrite custom company overrides</span>
                                    </label>
                                )}
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Remarks / Notes</label>
                                <input
                                    type="text"
                                    value={renewForm.notes}
                                    onChange={(e) => handleRenewFormChange('notes', sanitizeText(e.target.value))}
                                    placeholder="Invoice or settlement remark..."
                                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                />
                            </div>
                        </div>

                        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setRenewModal({ isOpen: false, company: null })}
                                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionSubmitting || previewLoading}
                                className="px-5 py-1.5 rounded-xl btn-theme-primary text-xs font-bold disabled:opacity-50 cursor-pointer"
                            >
                                {actionSubmitting ? 'Processing...' : 'Confirm & Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Extend Validity & Custom Quota Override Modal */}
            {extendModal.isOpen && extendModal.company && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
                    <form
                        onSubmit={handleSubmitExtendAndQuotas}
                        className="w-full max-w-lg bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden text-xs"
                    >
                        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                        Extend Validity & Quotas • {extendModal.company.companyName}
                                    </h3>
                                    <p className="text-[11px] text-slate-400">Grant bonus days or override quota limits</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setExtendModal({ isOpen: false, company: null })}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Extend Expiry (Days)</label>
                                    <input
                                        type="number"
                                        value={extendForm.extendDays}
                                        onChange={(e) => setExtendForm({ ...extendForm, extendDays: e.target.value })}
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Add Grace Days</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={extendForm.extendGraceDays}
                                        onChange={(e) => setExtendForm({ ...extendForm, extendGraceDays: e.target.value })}
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <p className="font-bold text-slate-700 dark:text-slate-200 mb-2">
                                    Custom Quota Overrides (Leave blank = use plan limit, -1 = Unlimited)
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { key: 'maxBranches', label: 'Max Branches' },
                                        { key: 'maxStaffUsers', label: 'Max Staff' },
                                        { key: 'maxMembers', label: 'Max Members' },
                                        { key: 'maxMembershipPlans', label: 'Max Plans' }
                                    ].map((q) => (
                                        <div key={q.key}>
                                            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">{q.label}</label>
                                            <input
                                                type="number"
                                                placeholder="Use plan default"
                                                value={extendForm[q.key]}
                                                onChange={(e) => setExtendForm({ ...extendForm, [q.key]: e.target.value })}
                                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 flex justify-end gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setExtendModal({ isOpen: false, company: null })}
                                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionSubmitting}
                                className="px-5 py-1.5 rounded-xl btn-theme-primary font-bold disabled:opacity-50 cursor-pointer"
                            >
                                {actionSubmitting ? 'Saving...' : 'Apply Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmDialog
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, company: null, targetStatus: 'suspended' })}
                onConfirm={handleToggleSuspend}
                loading={actionSubmitting}
                title={confirmModal.targetStatus === 'suspended' ? 'Suspend Company Access?' : 'Reactivate Company Access?'}
                message={`Confirm changing subscription status of "${confirmModal.company?.companyName}" to "${confirmModal.targetStatus}".`}
                confirmText="Confirm"
                cancelText="Cancel"
                type={confirmModal.targetStatus === 'suspended' ? 'danger' : 'info'}
            />
        </div>
    );
};

export default SubscriptionsPage;
