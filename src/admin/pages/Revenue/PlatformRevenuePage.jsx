import React, { useMemo } from 'react';
import {
    RefreshCw, Plus, Trash2, Eye, IndianRupee, TrendingUp, AlertCircle, Building2, X, Printer
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    ConfirmDialog,
    SearchableSelect,
    sanitizeText
} from '../../../common';
import { REVENUE_TABS, INITIAL_MANUAL_ENTRY, usePlatformRevenueLogic } from './platformRevenue.logic';

const WIDTH_STEP_CLASSES = [
    'w-[4%]', 'w-[12%]', 'w-[20%]', 'w-[28%]', 'w-[36%]',
    'w-[45%]', 'w-[54%]', 'w-[63%]', 'w-[72%]', 'w-[82%]', 'w-[91%]', 'w-full'
];

const getBarWidthClass = (value, max) => {
    if (!max || value <= 0) return 'w-0';
    const ratio = Math.min(1, value / max);
    const idx = Math.min(WIDTH_STEP_CLASSES.length - 1, Math.floor(ratio * (WIDTH_STEP_CLASSES.length - 1)));
    return WIDTH_STEP_CLASSES[idx];
};

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const PlatformRevenuePage = () => {
    const {
        activeTab,
        setActiveTab,
        loading,
        summary,
        entries,
        entriesTotal,
        invoices,
        invoicesTotal,
        companies,
        fromDate,
        setFromDate,
        toDate,
        setToDate,
        filterCompanyId,
        setFilterCompanyId,
        filterPaymentMode,
        setFilterPaymentMode,
        searchText,
        setSearchText,
        ledgerPagination,
        invoicePagination,
        manualModalOpen,
        setManualModalOpen,
        manualForm,
        setManualForm,
        manualErrors,
        setManualErrors,
        submitting,
        voidModal,
        setVoidModal,
        viewInvoice,
        setViewInvoice,
        collectModal,
        setCollectModal,
        maxMonthlyRevenue,
        loadAll,
        handleSubmitManualEntry,
        handleConfirmVoid,
        handleCollectInvoice
    } = usePlatformRevenueLogic();

    const kpis = summary?.kpis || {};
    const counts = summary?.counts || {};

    const ledgerColumns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            align: 'center',
            width: '70px',
            render: (row) => (
                <button
                    type="button"
                    disabled={row.isVoided}
                    onClick={() => setVoidModal({ isOpen: true, entry: row, reason: '' })}
                    className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 disabled:opacity-30 cursor-pointer"
                    title="Void Entry"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            )
        },
        {
            key: 'entryNo',
            title: 'Entry No',
            align: 'left',
            render: (row) => (
                <div>
                    <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">{row.entryNo}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{String(row.entryType || '').replace('_', ' ')}</div>
                </div>
            )
        },
        {
            key: 'company',
            title: 'Company',
            align: 'left',
            render: (row) => (
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {row.company?.name || 'General Platform'}
                </div>
            )
        },
        {
            key: 'amount',
            title: 'Amount & GST',
            align: 'right',
            render: (row) => (
                <div className="text-right">
                    <div className={`font-bold text-xs ${row.direction === 'debit' ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {row.direction === 'debit' ? '-' : '+'}{formatCurrency(row.amount)}
                    </div>
                    <div className="text-[10px] text-slate-400">Tax: {formatCurrency(row.taxAmount)}</div>
                </div>
            )
        },
        {
            key: 'paymentMode',
            title: 'Mode & Ref',
            align: 'left',
            render: (row) => (
                <div className="text-xs">
                    <div className="font-semibold capitalize text-slate-700 dark:text-slate-300">
                        {String(row.paymentMode || '').replace('_', ' ')}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">{row.referenceNo || '—'}</div>
                </div>
            )
        },
        {
            key: 'receivedAt',
            title: 'Date & Notes',
            align: 'left',
            render: (row) => (
                <div className="text-xs">
                    <div className="text-slate-700 dark:text-slate-300">
                        {row.receivedAt ? new Date(row.receivedAt).toLocaleDateString('en-IN') : '—'}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[200px]">{row.notes || '—'}</div>
                </div>
            )
        }
    ], [setVoidModal]);

    const invoiceColumns = useMemo(() => [
        {
            key: 'actions',
            title: 'Actions',
            align: 'center',
            width: '130px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setViewInvoice(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-theme-primary hover:bg-theme-light cursor-pointer transition-colors"
                        title="View Invoice"
                    >
                        <Eye className="w-3.5 h-3.5" />
                    </button>
                    {Number(row.balanceDue) > 0 && row.status !== 'void' && (
                        <button
                            type="button"
                            onClick={() =>
                                setCollectModal({
                                    isOpen: true,
                                    invoice: row,
                                    amount: String(row.balanceDue),
                                    paymentMode: 'bank_transfer',
                                    referenceNo: ''
                                })
                            }
                            className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 text-[10px] font-bold cursor-pointer"
                        >
                            Collect Due
                        </button>
                    )}
                </div>
            )
        },
        {
            key: 'invoiceNo',
            title: 'Invoice No',
            align: 'left',
            render: (row) => (
                <div>
                    <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">{row.invoiceNo}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{row.invoiceType}</div>
                </div>
            )
        },
        {
            key: 'company',
            title: 'Company',
            align: 'left',
            render: (row) => (
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {row.company?.name || '—'}
                </span>
            )
        },
        {
            key: 'totalAmount',
            title: 'Total / Paid',
            align: 'right',
            render: (row) => (
                <div className="text-right text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">{formatCurrency(row.totalAmount)}</div>
                    <div className="text-[10px] text-slate-400">Paid: {formatCurrency(row.paidAmount)}</div>
                </div>
            )
        },
        {
            key: 'balanceDue',
            title: 'Balance',
            align: 'right',
            render: (row) => (
                <span className={`font-bold text-xs ${Number(row.balanceDue) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {formatCurrency(row.balanceDue)}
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
    ], [setViewInvoice, setCollectModal]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 w-full">
            {/* Top Toolbar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <PageTabs
                    items={REVENUE_TABS}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    layoutId="admin-revenue-page-tabs"
                />
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setManualForm(INITIAL_MANUAL_ENTRY);
                            setManualErrors({});
                            setManualModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-theme-primary text-xs font-bold cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Manual Revenue</span>
                    </button>
                    <button
                        type="button"
                        onClick={loadAll}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="shrink-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">Total Lifetime Earnings</span>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                            {formatCurrency(kpis.totalLifetimeEarnings)}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            Net excl. GST: {formatCurrency(kpis.totalNetRevenue)}
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <IndianRupee className="w-4 h-4" />
                    </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">This Month Revenue</span>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                            {formatCurrency(kpis.thisMonthRevenue)}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            MoM Change: {kpis.momGrowthPercent ?? 0}% • Today: {formatCurrency(kpis.todayRevenue)}
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                        <TrendingUp className="w-4 h-4" />
                    </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">MRR & Projected ARR</span>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                            {formatCurrency(kpis.mrr)} <span className="text-xs font-normal text-slate-400">/mo</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                            ARR: {formatCurrency(kpis.projectedArr)} • Active Paid: {counts.activePaid || 0}
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                    </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">Pending Dues & Expiring</span>
                        <div className="text-lg font-black text-amber-600 dark:text-amber-400 mt-0.5">
                            {formatCurrency(kpis.pendingDues)}
                        </div>
                        <p className="text-[11px] text-slate-400">
                            Expiring ≤ 15d: {counts.expiring15Days || 0} • Expired: {counts.expired || 0}
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-4 h-4" />
                    </div>
                </div>
            </div>

            {activeTab === 'analytics' && (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                        {/* Monthly Trend */}
                        <div className="lg:col-span-2 p-3.5 rounded-2xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Monthly Earnings Trend (12 Months)</h4>
                            {(summary?.monthlyTrend || []).length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-6 text-center">No revenue collected yet.</p>
                            ) : (
                                <div className="space-y-2">
                                    {summary.monthlyTrend.map((m) => (
                                        <div key={m.monthKey} className="flex items-center gap-3 text-xs">
                                            <span className="w-14 text-slate-500 dark:text-slate-400 font-mono text-[11px] shrink-0">{m.label}</span>
                                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                                                <div className={`h-full bg-theme-gradient rounded-full transition-all ${getBarWidthClass(m.revenue, maxMonthlyRevenue)}`} />
                                            </div>
                                            <span className="w-24 text-right font-bold text-slate-800 dark:text-slate-200">
                                                {formatCurrency(m.revenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Revenue by Plan & Payment Mode */}
                        <div className="space-y-2.5">
                            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Revenue by SaaS Plan</h4>
                                {(summary?.byPlan || []).map((p) => (
                                    <div key={p.planId} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-white/5 last:border-0">
                                        <div>
                                            <div className="font-semibold text-slate-800 dark:text-slate-200">{p.planName}</div>
                                            <div className="text-[10px] text-slate-400">{p.subscribers} subscriptions</div>
                                        </div>
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(p.totalRevenue)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Top Paying Companies</h4>
                                {(summary?.topCompanies || []).length === 0 ? (
                                    <p className="text-xs text-slate-400 italic">No company payments yet.</p>
                                ) : summary.topCompanies.map((c) => (
                                    <div key={c.companyId} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-white/5 last:border-0">
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[160px]">{c.companyName}</span>
                                        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(c.totalPaid)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {(activeTab === 'ledger' || activeTab === 'invoices') && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    <div className="shrink-0">
                        <FilterPanel
                            title="Filters"
                            onApply={loadAll}
                            onReset={() => {
                                setFilterCompanyId('all');
                                setFilterPaymentMode('all');
                                setFromDate('');
                                setToDate('');
                                setSearchText('');
                            }}
                        >
                            <input
                                type="text"
                                placeholder="Search entry / invoice / ref..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                            />
                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'All Companies' },
                                    ...companies.map((c) => ({ value: String(c.id), label: c.name }))
                                ]}
                                value={String(filterCompanyId)}
                                onChange={(v) => setFilterCompanyId(v || 'all')}
                                placeholder="Company"
                            />
                            {activeTab === 'ledger' && (
                                <SearchableSelect
                                    options={[
                                        { value: 'all', label: 'All Payment Modes' },
                                        { value: 'online_gateway', label: 'Online Gateway' },
                                        { value: 'upi', label: 'UPI' },
                                        { value: 'bank_transfer', label: 'Bank Transfer' },
                                        { value: 'cash', label: 'Cash' }
                                    ]}
                                    value={filterPaymentMode}
                                    onChange={(v) => setFilterPaymentMode(v || 'all')}
                                />
                            )}
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input"
                            />
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input"
                            />
                        </FilterPanel>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        {activeTab === 'ledger' ? (
                            <DataTable
                                tableId="admin-platform-revenue-ledger"
                                columns={ledgerColumns}
                                data={entries}
                                loading={loading}
                                emptyMessage="No revenue entries recorded yet."
                                showSno={true}
                                pagination={{
                                    currentPage: ledgerPagination.currentPage,
                                    totalPages: Math.ceil(entriesTotal / ledgerPagination.rowsPerPage) || 1,
                                    totalRecords: entriesTotal,
                                    rowsPerPage: ledgerPagination.rowsPerPage,
                                    onPageChange: ledgerPagination.handlePageChange,
                                    onRowsPerPageChange: ledgerPagination.handleRowsPerPageChange,
                                    rowsPerPageOptions: [15, 25, 50]
                                }}
                            />
                        ) : (
                            <DataTable
                                tableId="admin-platform-invoices-table"
                                columns={invoiceColumns}
                                data={invoices}
                                loading={loading}
                                emptyMessage="No platform GST invoices generated yet."
                                showSno={true}
                                pagination={{
                                    currentPage: invoicePagination.currentPage,
                                    totalPages: Math.ceil(invoicesTotal / invoicePagination.rowsPerPage) || 1,
                                    totalRecords: invoicesTotal,
                                    rowsPerPage: invoicePagination.rowsPerPage,
                                    onPageChange: invoicePagination.handlePageChange,
                                    onRowsPerPageChange: invoicePagination.handleRowsPerPageChange,
                                    rowsPerPageOptions: [15, 25, 50]
                                }}
                            />
                        )}
                    </div>
                </div>
            )}

            {/* Add Manual Revenue Modal */}
            {manualModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
                    <form
                        onSubmit={handleSubmitManualEntry}
                        className="w-full max-w-lg bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden text-xs"
                    >
                        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-light text-theme-primary border border-theme-light flex items-center justify-center shrink-0">
                                    <IndianRupee className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Record Manual Revenue / Adjustment</h3>
                                    <p className="text-[11px] text-slate-400">Log setup fees, add-ons, credits, or offline adjustments</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setManualModalOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Company (Optional)</label>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'General Platform Revenue' },
                                        ...companies.map((c) => ({ value: String(c.id), label: c.name }))
                                    ]}
                                    value={manualForm.companyId}
                                    onChange={(v) => setManualForm({ ...manualForm, companyId: v || '' })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Entry Type</label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'manual_income', label: 'Manual Income' },
                                            { value: 'setup_fee', label: 'Onboarding / Setup Fee' },
                                            { value: 'addon_fee', label: 'Add-on / Custom Feature Fee' },
                                            { value: 'refund', label: 'Refund' },
                                            { value: 'adjustment', label: 'Ledger Adjustment' }
                                        ]}
                                        value={manualForm.entryType}
                                        onChange={(v) => setManualForm({
                                            ...manualForm,
                                            entryType: v || 'manual_income',
                                            direction: v === 'refund' ? 'debit' : manualForm.direction
                                        })}
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Direction</label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'credit', label: 'Credit (+ Income)' },
                                            { value: 'debit', label: 'Debit (- Refund/Deduction)' }
                                        ]}
                                        value={manualForm.direction}
                                        onChange={(v) => setManualForm({ ...manualForm, direction: v || 'credit' })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Total Amount (₹) *</label>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={manualForm.amount}
                                        onChange={(e) => {
                                            setManualForm({ ...manualForm, amount: e.target.value });
                                            setManualErrors({});
                                        }}
                                        placeholder="0.00"
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                    />
                                    {manualErrors.amount && <p className="text-rose-500 text-[10px] mt-0.5">{manualErrors.amount}</p>}
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Included GST (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={manualForm.taxPercent}
                                        onChange={(e) => setManualForm({ ...manualForm, taxPercent: e.target.value })}
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Received Date</label>
                                    <input
                                        type="date"
                                        value={manualForm.receivedAt}
                                        onChange={(e) => setManualForm({ ...manualForm, receivedAt: e.target.value })}
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Payment Mode</label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'bank_transfer', label: 'Bank Transfer / NEFT' },
                                            { value: 'upi', label: 'UPI' },
                                            { value: 'cash', label: 'Cash' },
                                            { value: 'cheque', label: 'Cheque' },
                                            { value: 'adjustment', label: 'Adjustment' }
                                        ]}
                                        value={manualForm.paymentMode}
                                        onChange={(v) => setManualForm({ ...manualForm, paymentMode: v || 'bank_transfer' })}
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Reference / UTR No.</label>
                                    <input
                                        type="text"
                                        value={manualForm.referenceNo}
                                        onChange={(e) => setManualForm({ ...manualForm, referenceNo: sanitizeText(e.target.value) })}
                                        placeholder="Optional UTR / receipt"
                                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Notes</label>
                                <input
                                    type="text"
                                    value={manualForm.notes}
                                    onChange={(e) => setManualForm({ ...manualForm, notes: sanitizeText(e.target.value) })}
                                    placeholder="Description or ledger remark..."
                                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                />
                            </div>

                            {manualForm.companyId && manualForm.direction === 'credit' && (
                                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={manualForm.createInvoice}
                                        onChange={(e) => setManualForm({ ...manualForm, createInvoice: e.target.checked })}
                                        className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                    />
                                    <span>Also generate Platform GST Invoice</span>
                                </label>
                            )}
                        </div>

                        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/10 flex justify-end gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setManualModalOpen(false)}
                                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="px-5 py-1.5 rounded-xl btn-theme-primary font-bold disabled:opacity-50 cursor-pointer">
                                {submitting ? 'Saving...' : 'Save Entry'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Collect Invoice Balance Modal */}
            {collectModal.isOpen && collectModal.invoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
                    <form onSubmit={handleCollectInvoice} className="w-full max-w-md bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl p-5 space-y-3 text-xs">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Collect Balance • {collectModal.invoice.invoiceNo}
                        </h3>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Amount (₹)</label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                max={collectModal.invoice.balanceDue}
                                value={collectModal.amount}
                                onChange={(e) => setCollectModal({ ...collectModal, amount: e.target.value })}
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                            />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Payment Mode</label>
                            <SearchableSelect
                                options={[
                                    { value: 'bank_transfer', label: 'Bank Transfer / NEFT' },
                                    { value: 'upi', label: 'UPI' },
                                    { value: 'cash', label: 'Cash' }
                                ]}
                                value={collectModal.paymentMode}
                                onChange={(v) => setCollectModal({ ...collectModal, paymentMode: v || 'bank_transfer' })}
                            />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Reference No.</label>
                            <input
                                type="text"
                                value={collectModal.referenceNo}
                                onChange={(e) => setCollectModal({ ...collectModal, referenceNo: sanitizeText(e.target.value) })}
                                placeholder="Optional UTR / receipt ref"
                                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setCollectModal({ isOpen: false, invoice: null, amount: '', paymentMode: 'bank_transfer', referenceNo: '' })}
                                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="px-4 py-1.5 rounded-xl btn-theme-primary font-bold disabled:opacity-50 cursor-pointer">
                                Confirm Collection
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* View Invoice Receipt Modal */}
            {viewInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
                    <div className="w-full max-w-lg bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-4 text-xs">
                        <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/10 pb-3">
                            <div>
                                <h3 className="text-base font-black text-slate-900 dark:text-white">Tax Invoice</h3>
                                <p className="font-mono text-slate-500 dark:text-slate-400">{viewInvoice.invoiceNo}</p>
                            </div>
                            <button type="button" onClick={() => setViewInvoice(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-slate-400">Billed To</p>
                                <p className="font-bold text-slate-900 dark:text-white">{viewInvoice.company?.name}</p>
                                <p className="text-slate-500 dark:text-slate-400">{viewInvoice.company?.email}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-slate-400">Issued Date</p>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">
                                    {new Date(viewInvoice.issuedAt).toLocaleDateString('en-IN')}
                                </p>
                                <p className="font-bold text-emerald-600 dark:text-emerald-400 uppercase mt-0.5">{viewInvoice.status}</p>
                            </div>
                        </div>
                        <div className="border-t border-b border-slate-100 dark:border-white/10 py-3 space-y-1.5 text-slate-700 dark:text-slate-200">
                            {(viewInvoice.lineItemsJson || []).map((li, i) => (
                                <div key={i} className="flex justify-between">
                                    <span>{li.description}</span>
                                    <span className="font-semibold">{formatCurrency(li.amount)}</span>
                                </div>
                            ))}
                            <div className="flex justify-between text-slate-500 dark:text-slate-400 pt-1">
                                <span>Discounts & Proration Credit</span>
                                <span>-{formatCurrency(Number(viewInvoice.discountAmount || 0) + Number(viewInvoice.prorationCredit || 0))}</span>
                            </div>
                            <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                <span>GST ({viewInvoice.taxPercent}%)</span>
                                <span>{formatCurrency(viewInvoice.taxAmount)}</span>
                            </div>
                            <div className="flex justify-between font-black text-sm text-slate-900 dark:text-white pt-1.5 border-t border-slate-100 dark:border-white/10">
                                <span>Total Amount</span>
                                <span className="text-theme-primary">{formatCurrency(viewInvoice.totalAmount)}</span>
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

            <ConfirmDialog
                isOpen={voidModal.isOpen}
                onClose={() => setVoidModal({ isOpen: false, entry: null, reason: '' })}
                onConfirm={handleConfirmVoid}
                loading={submitting}
                title="Void Revenue Entry?"
                message={`Void entry ${voidModal.entry?.entryNo} (${formatCurrency(voidModal.entry?.amount)})? This excludes it from totals cleanly.`}
                confirmText="Void Entry"
                cancelText="Cancel"
                type="danger"
            />
        </div>
    );
};

export default PlatformRevenuePage;
