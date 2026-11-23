import React, { useState } from 'react';
import {
    FileText, Plus, Search, Filter, Download, ArrowRight,
    CheckCircle2, Clock, AlertCircle, RefreshCw, ChevronLeft,
    ChevronRight, MoreVertical, CreditCard, Receipt, Eye,
    Printer, Coins, Wallet, Sparkles, Building2, User, Edit2, Pencil
} from 'lucide-react';
import { useInvoicesLogic, INVOICE_TABS, PERIOD_OPTIONS } from './invoices.logic';
import CreateInvoiceModal from './components/CreateInvoiceModal';
import RecordPaymentModal from './components/RecordPaymentModal';
import CreditNoteModal from './components/CreditNoteModal';
import InvoicePreviewModal from './components/InvoicePreviewModal';

/**
 * Screen 2: Invoices & Receipts Management Page
 * Displays KPI strip, tabs, rich table listing, quick actions, monthly summary & download reports
 */
export const InvoicesPage = ({ gym }) => {

    const {
        activeTab,
        setActiveTab,
        period,
        setPeriod,
        memberFilter,
        setMemberFilter,
        invoiceTypeFilter,
        setInvoiceTypeFilter,
        statusFilter,
        setStatusFilter,
        paymentModeFilter,
        setPaymentModeFilter,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage,
        pageData,
        invoices,
        totalInvoicesCount,
        totalPages,
        loading,
        error,
        selectedInvoiceIds,
        toggleSelectAll,
        toggleSelectRow,

        // Modals
        showCreateModal,
        setShowCreateModal,
        invoiceToEdit,
        setInvoiceToEdit,
        isViewOnlyModal,
        setIsViewOnlyModal,
        showPaymentModal,
        setShowPaymentModal,
        selectedInvoiceForPayment,
        setSelectedInvoiceForPayment,
        showCreditNoteModal,
        setShowCreditNoteModal,
        selectedInvoiceForCreditNote,
        setSelectedInvoiceForCreditNote,
        selectedInvoicePreview,
        setSelectedInvoicePreview,
        showPreviewModal,
        setShowPreviewModal,

        // Operations
        handleRecordPayment,
        handleCreateCreditNote,
        handleExport,
        refetch
    } = useInvoicesLogic({ gym });

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        const num = Number(val);
        return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const kpi = pageData?.kpiCards || {};
    const tabsCount = pageData?.tabs || {};
    const monthlySummary = pageData?.invoiceSummaryThisMonth || {};

    const [activeRowMenuId, setActiveRowMenuId] = useState(null);

    return (
        <div className="space-y-4 animate-fade-in select-none pb-12">
            {/* ─── 1. Page Header ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-xl px-4 py-3 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                <div>
                    <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        <span>Invoices & Receipts</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        Create, manage and track invoices, payment receipts and outstanding dues.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={loading}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-2xs"
                        title="Refresh"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowCreateModal(true)}
                        className="btn-theme-primary px-4 py-2 rounded-xl font-black text-xs active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create Invoice</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* ─── 2. Top Metric KPI Strip (6 Cards) ─── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* 1. Total Invoices */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Invoices</span>
                        <div className="w-7 h-7 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                            <FileText className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.totalInvoices?.count ?? totalInvoicesCount}
                        </h3>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {kpi.totalInvoices?.growth || 'Active invoices'}
                        </div>
                    </div>
                </div>

                {/* 2. Paid Invoices */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Paid Invoices</span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.paidInvoices?.count ?? 0}
                        </h3>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {kpi.paidInvoices?.percentage || 'Settled'}
                        </div>
                    </div>
                </div>

                {/* 3. Unpaid Invoices */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Unpaid Invoices</span>
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.unpaidInvoices?.count ?? 0}
                        </h3>
                        <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-1">
                            {formatCurrency(kpi.unpaidInvoices?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* 4. Partially Paid */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Partially Paid</span>
                        <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
                            <Coins className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.partiallyPaid?.count ?? 0}
                        </h3>
                        <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400 mt-1">
                            {formatCurrency(kpi.partiallyPaid?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* 5. Total Receipts */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Receipts</span>
                        <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <Receipt className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.totalReceipts?.count ?? 0}
                        </h3>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {formatCurrency(kpi.totalReceipts?.amount ?? 0)} collected
                        </div>
                    </div>
                </div>

                {/* 6. Credit Notes */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Credit Notes</span>
                        <div className="w-7 h-7 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                            <CreditCard className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.creditNotes?.count ?? 0}
                        </h3>
                        <div className="text-[10px] font-bold text-slate-400 mt-1">
                            {formatCurrency(kpi.creditNotes?.amount ?? 0)} (adjustments)
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 3. Navigation Tabs Strip ─── */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-2">
                <div className="flex flex-wrap items-center gap-1.5">
                    {INVOICE_TABS.map((tab) => {
                        const isActive = activeTab === tab.id;
                        const count = tabsCount[tab.id] ?? (tab.id === 'all' ? totalInvoicesCount : 0);

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setCurrentPage(1);
                                }}
                                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    isActive
                                        ? 'theme-gradient-bg shadow-xs font-black'
                                        : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/70 dark:border-white/5'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-black ${
                                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Create Invoice Action Pill */}
                <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="btn-theme-primary px-4 py-1.5 rounded-xl font-black text-xs active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Invoice</span>
                </button>
            </div>

            {/* ─── 4. Main Two-Column Layout: Table (9 cols) + Sidebar Panels (3 cols) ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* 4A. Invoices Table & Filter Toolbar (9 cols) */}
                <div className="lg:col-span-9 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden">
                    {/* Filter Controls Bar */}
                    <div className="p-3 border-b border-slate-100 dark:border-white/10 flex flex-wrap items-center gap-2 text-xs">
                        {/* Period select */}
                        <select
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-focus-ring"
                        >
                            {(pageData?.filters?.periods || PERIOD_OPTIONS).map(p => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>

                        {/* Member select */}
                        <select
                            value={memberFilter}
                            onChange={(e) => setMemberFilter(e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-focus-ring"
                        >
                            <option value="All Members">All Members</option>
                            {(pageData?.filters?.members || []).map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>

                        {/* Invoice Types Filter */}
                        <select
                            value={invoiceTypeFilter}
                            onChange={(e) => setInvoiceTypeFilter(e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300"
                        >
                            <option value="All Invoice Types">All Invoice Types</option>
                            <option value="Membership">Membership</option>
                            <option value="Renewal">Renewal</option>
                            <option value="Product">Product</option>
                            <option value="Add-on">Add-on</option>
                            <option value="Service">Service</option>
                        </select>

                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300"
                        >
                            <option value="All Status">All Status</option>
                            <option value="Paid">Paid</option>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Partial">Partial</option>
                            <option value="Draft">Draft</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>

                        {/* Payment Modes Filter */}
                        <select
                            value={paymentModeFilter}
                            onChange={(e) => setPaymentModeFilter(e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300"
                        >
                            <option value="All Payment Modes">All Payment Modes</option>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                            <option value="Net Banking">Net Banking</option>
                            <option value="Gateway">Gateway</option>
                        </select>

                        {/* Search Input */}
                        <div className="relative flex-1 min-w-[160px]">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search invoice, member..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-medium text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                    <th className="py-2.5 px-3 w-8">
                                        <input
                                            type="checkbox"
                                            checked={invoices.length > 0 && selectedInvoiceIds.size === invoices.length}
                                            onChange={() => toggleSelectAll(invoices)}
                                            className="rounded theme-checkbox cursor-pointer"
                                        />
                                    </th>
                                    <th className="py-2.5 px-2">Invoice / Receipt No.</th>
                                    <th className="py-2.5 px-2">Member</th>
                                    <th className="py-2.5 px-2">Type / Method</th>
                                    <th className="py-2.5 px-2">Date</th>
                                    <th className="py-2.5 px-2">Due / Ref</th>
                                    <th className="py-2.5 px-2 text-right">Amount</th>
                                    <th className="py-2.5 px-2 text-right">Paid</th>
                                    <th className="py-2.5 px-2 text-right">Due</th>
                                    <th className="py-2.5 px-2 text-center">Status</th>
                                    <th className="py-2.5 px-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {loading ? (
                                    <tr>
                                        <td colSpan={11} className="py-12 text-center text-slate-400">
                                            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                            <span className="font-bold">Loading live invoices...</span>
                                        </td>
                                    </tr>
                                ) : invoices.length > 0 ? (
                                    invoices.map((inv) => {
                                        const isSelected = selectedInvoiceIds.has(inv.id);
                                        const isPaid = inv.status === 'Paid';
                                        const isPartial = inv.status === 'Partial';
                                        const isUnpaid = inv.status === 'Unpaid';
                                        const memberInitial = (inv.member?.avatar || inv.member?.name || 'M').charAt(0).toUpperCase();

                                        return (
                                            <tr key={inv.id} className={`hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors ${isSelected ? 'theme-bg-soft' : ''}`}>
                                                <td className="py-3 px-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => toggleSelectRow(inv.id)}
                                                        className="rounded theme-checkbox cursor-pointer"
                                                    />
                                                </td>
                                                <td className="py-3 px-2">
                                                    <span 
                                                        onClick={() => {
                                                            setInvoiceToEdit(inv);
                                                            setIsViewOnlyModal(true);
                                                            setShowCreateModal(true);
                                                        }}
                                                        className="font-black theme-text hover:underline cursor-pointer"
                                                    >
                                                        {inv.invoiceNo}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full theme-badge font-bold flex items-center justify-center text-[10px] shrink-0 border">
                                                            {memberInitial}
                                                        </div>
                                                        <div>
                                                            <div className="font-extrabold text-slate-900 dark:text-white leading-tight">{inv.member?.name || 'Member'}</div>
                                                            <div className="text-[10px] text-slate-400 font-medium">{inv.member?.phone}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-white/10">
                                                        {inv.invoiceType || 'Standard'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-slate-500 font-medium">{inv.invoiceDate}</td>
                                                <td className="py-3 px-2 text-slate-500 font-medium">{inv.dueDate}</td>
                                                <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">{formatCurrency(inv.amount)}</td>
                                                <td className="py-3 px-2 text-right font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(inv.paid)}</td>
                                                <td className={`py-3 px-2 text-right font-black ${Number(inv.due || 0) > 0 ? 'text-rose-500' : 'text-slate-400'}`}>
                                                    {formatCurrency(inv.due)}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                                        isPaid
                                                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                            : isPartial
                                                                ? 'bg-sky-500/10 text-sky-600 border-sky-500/20'
                                                                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setInvoiceToEdit(inv);
                                                                setIsViewOnlyModal(true);
                                                                setShowCreateModal(true);
                                                            }}
                                                            className="p-1 rounded-lg text-slate-400 theme-hover-soft transition-colors"
                                                            title="View Details"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setInvoiceToEdit(inv);
                                                                setIsViewOnlyModal(false);
                                                                setShowCreateModal(true);
                                                            }}
                                                            className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                                                            title="Edit Invoice"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5" />
                                                        </button>

                                                        {Number(inv.due || 0) > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedInvoiceForPayment(inv);
                                                                    setShowPaymentModal(true);
                                                                }}
                                                                className="px-2 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 font-extrabold text-[10px] border border-emerald-500/20 cursor-pointer"
                                                                title="Record Payment"
                                                            >
                                                                Pay
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedInvoiceForCreditNote(inv);
                                                                setShowCreditNoteModal(true);
                                                            }}
                                                            className="p-1 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                                                            title="Credit Note"
                                                        >
                                                            <CreditCard className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={11} className="py-12 text-center text-slate-400">
                                            <FileText className="w-8 h-8 mx-auto mb-1 opacity-50" />
                                            <span className="font-bold">No invoices found for this selection</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Bar */}
                    <div className="p-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs text-slate-500">
                        <span>Showing {invoices.length} of {totalInvoicesCount} invoices</span>
                        <div className="flex items-center gap-1 font-bold">
                            <button
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 disabled:opacity-40"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 py-1 rounded-lg theme-bg-solid font-black text-xs">
                                {currentPage}
                            </span>
                            <span className="text-slate-400">of {totalPages}</span>
                            <button
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 disabled:opacity-40"
                            >
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 4B. Sidebar Panels: Quick Actions, Summary & Download Reports (3 cols) */}
                <div className="lg:col-span-3 space-y-4">
                    {/* Quick Actions Panel */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                            Quick Actions
                        </h3>
                        <div className="space-y-1.5">
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft text-slate-700 dark:text-slate-200 transition-all font-bold text-xs cursor-pointer group"
                            >
                                <span className="flex items-center gap-2">
                                    <Plus className="w-3.5 h-3.5 theme-text" />
                                    <span>Create Invoice</span>
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                            </button>

                            <button
                                onClick={() => {
                                    if (invoices.length > 0) {
                                        setSelectedInvoiceForPayment(invoices[0]);
                                        setShowPaymentModal(true);
                                    } else {
                                        alert('No invoice selected');
                                    }
                                }}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-all font-bold text-xs cursor-pointer group"
                            >
                                <span className="flex items-center gap-2">
                                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Record Payment</span>
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                            </button>

                            <button
                                onClick={() => handleExport('pdf')}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-sky-50 dark:hover:bg-sky-950/20 text-slate-700 dark:text-slate-200 hover:text-sky-600 transition-all font-bold text-xs cursor-pointer group"
                            >
                                <span className="flex items-center gap-2">
                                    <Receipt className="w-3.5 h-3.5 text-sky-600" />
                                    <span>Generate Receipt</span>
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                            </button>

                            <button
                                onClick={() => {
                                    if (invoices.length > 0) {
                                        setSelectedInvoiceForCreditNote(invoices[0]);
                                        setShowCreditNoteModal(true);
                                    } else {
                                        alert('No invoice selected');
                                    }
                                }}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 hover:text-amber-600 transition-all font-bold text-xs cursor-pointer group"
                            >
                                <span className="flex items-center gap-2">
                                    <FileText className="w-3.5 h-3.5 text-amber-600" />
                                    <span>Create Credit Note</span>
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </div>
                    </div>

                    {/* Invoice Summary */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                            Invoice Summary{' '}
                            <span className="text-[10px] text-slate-400 normal-case">
                                ({PERIOD_OPTIONS.find(p => p.value === period)?.label || period.replace('_', ' ')})
                            </span>
                        </h3>
                        <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Total Invoiced
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(monthlySummary.totalInvoiced ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Total Collected
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(monthlySummary.totalCollected ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Outstanding Due
                                </span>
                                <span className="font-black text-rose-500 text-[11px]">{formatCurrency(monthlySummary.outstandingDue ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                    <Coins className="w-3.5 h-3.5 theme-text shrink-0" /> Partial Payments
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(monthlySummary.partialPayments ?? 0)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Download Reports Panel */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                            Download Reports
                        </h3>
                        <div className="space-y-1.5">
                            <button
                                onClick={() => handleExport('pdf')}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <FileText className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Invoice Register (PDF)</span>
                                </span>
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => handleExport('excel')}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <FileText className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Invoice Register (Excel)</span>
                                </span>
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => handleExport('dues')}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Outstanding Dues Report</span>
                                </span>
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 5. Modals ─── */}
            <CreateInvoiceModal
                isOpen={showCreateModal}
                invoiceToEdit={invoiceToEdit}
                isReadOnly={isViewOnlyModal}
                onClose={() => {
                    setShowCreateModal(false);
                    setInvoiceToEdit(null);
                    setIsViewOnlyModal(false);
                }}
                onSuccess={() => refetch()}
                gym={gym}
            />

            <RecordPaymentModal
                isOpen={showPaymentModal}
                invoice={selectedInvoiceForPayment}
                onClose={() => {
                    setShowPaymentModal(false);
                    setSelectedInvoiceForPayment(null);
                }}
                onSuccess={() => refetch()}
                onRecordPayment={handleRecordPayment}
            />

            <CreditNoteModal
                isOpen={showCreditNoteModal}
                invoice={selectedInvoiceForCreditNote}
                onClose={() => {
                    setShowCreditNoteModal(false);
                    setSelectedInvoiceForCreditNote(null);
                }}
                onSuccess={() => refetch()}
                onCreateCreditNote={handleCreateCreditNote}
            />

            <InvoicePreviewModal
                isOpen={showPreviewModal}
                invoice={selectedInvoicePreview}
                onClose={() => {
                    setShowPreviewModal(false);
                    setSelectedInvoicePreview(null);
                }}
                gym={gym}
            />
        </div>
    );
};

export default InvoicesPage;

