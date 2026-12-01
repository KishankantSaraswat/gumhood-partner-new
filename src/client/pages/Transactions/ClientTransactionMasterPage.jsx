import React, { useMemo } from 'react';
import {
    Wallet,
    ArrowDownLeft,
    ArrowUpRight,
    Receipt,
    RefreshCw,
    Download,
    Search,
    Mail,
    MessageCircle,
    Copy,
    Check,
    Eye,
    X,
    AlertCircle,
    Landmark,
    HelpCircle,
    Calendar,
    RotateCcw,
    Clock,
    ShieldCheck,
    ExternalLink
} from 'lucide-react';
import { DataTable, formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from '@/common';
import {
    useClientTransactionLogic,
    TRANSACTION_TABS,
    TRANSACTION_PERIODS
} from './transaction.logic';

export const ClientTransactionMasterPage = ({ gym }) => {
    const {
        loading,
        refreshing,
        error,
        kpiStats,
        filteredTransactions,
        paginatedTransactions,
        activeTab,
        setActiveTab,
        periodFilter,
        setPeriodFilter,
        searchTerm,
        setSearchTerm,
        sortKey,
        sortDirection,
        handleSort,
        currentPage,
        setCurrentPage,
        totalPages,
        pageSize,
        setPageSize,
        selectedTxn,
        setSelectedTxn,
        showSupportModal,
        setShowSupportModal,
        copiedId,
        handleCopyId,
        handleResetFilters,
        fetchTransactions,
        handleExportCSV
    } = useClientTransactionLogic({ gym });

    const formatDateTime = (dateStr) => {
        if (!dateStr) return { date: '-', time: '-' };
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return { date: '-', time: '-' };
        return {
            date: formatDateDDMMYYYY(d, '-'),
            time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
        };
    };

    const getTabCount = (tabId) => {
        if (tabId === 'all') return kpiStats.totalCount;
        if (tabId === 'credit') return kpiStats.creditCount;
        if (tabId === 'debit') return kpiStats.debitCount;
        if (tabId === 'completed') return kpiStats.completedCount;
        if (tabId === 'pending') return kpiStats.pendingCount;
        return 0;
    };

    const getStatusBadgeClasses = (status) => {
        const s = String(status || '').toLowerCase();
        if (s === 'completed' || s === 'success') {
            return {
                pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25',
                dot: 'bg-emerald-500'
            };
        }
        if (s === 'failed' || s === 'rejected' || s === 'cancelled') {
            return {
                pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/25',
                dot: 'bg-rose-500'
            };
        }
        return {
            pill: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/25',
            dot: 'bg-amber-500 animate-pulse'
        };
    };

    const hasActiveFilters = activeTab !== 'all' || periodFilter !== 'all' || Boolean(searchTerm.trim());

    const columns = useMemo(
        () => [
            {
                key: 'reason',
                title: 'Transaction & Reason',
                align: 'left',
                sortable: true,
                render: (row) => {
                    const isCredit = row.type === 'Credit';
                    return (
                        <div className="flex items-center gap-2.5 py-0.5">
                            <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                                    isCredit
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                }`}
                            >
                                {isCredit ? (
                                    <ArrowDownLeft className="w-3.5 h-3.5" />
                                ) : (
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="font-bold text-xs text-slate-900 dark:text-white leading-tight truncate max-w-md">
                                    {row.reason}
                                </p>
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                                    {row.paymentMode}
                                </span>
                            </div>
                        </div>
                    );
                }
            },
            {
                key: 'displayRef',
                title: 'Reference / Order ID',
                align: 'left',
                width: '175px',
                render: (row) => (
                    <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate max-w-[130px]">
                            {row.displayRef}
                        </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCopyId(row.displayRef);
                            }}
                            className="p-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                            title="Copy Reference ID"
                        >
                            {copiedId === row.displayRef ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                                <Copy className="w-3 h-3" />
                            )}
                        </button>
                    </div>
                )
            },
            {
                key: 'createdAt',
                title: 'Date & Time',
                align: 'left',
                sortable: true,
                width: '145px',
                render: (row) => {
                    const { date, time } = formatDateTime(row.createdAt);
                    return (
                        <div className="whitespace-nowrap">
                            <p className="font-bold text-xs text-slate-800 dark:text-slate-200">{date}</p>
                            <p className="text-[10px] text-slate-400 font-semibold">{time}</p>
                        </div>
                    );
                }
            },
            {
                key: 'status',
                title: 'Status',
                align: 'center',
                sortable: true,
                width: '125px',
                render: (row) => {
                    const badge = getStatusBadgeClasses(row.status);
                    return (
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.pill}`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            <span>{row.status}</span>
                        </span>
                    );
                }
            },
            {
                key: 'amount',
                title: 'Amount',
                align: 'right',
                sortable: true,
                width: '130px',
                render: (row) => {
                    const isCredit = row.type === 'Credit';
                    return (
                        <span
                            className={`text-xs sm:text-sm font-black tracking-tight tabular-nums whitespace-nowrap ${
                                isCredit
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                            }`}
                        >
                            {isCredit ? '+' : '-'}₹{row.amount.toLocaleString('en-IN')}
                        </span>
                    );
                }
            },
            {
                key: 'actions',
                title: 'Receipt',
                align: 'center',
                width: '80px',
                render: (row) => (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTxn(row);
                        }}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 hover:border-theme-primary hover:text-theme-primary text-slate-500 dark:text-slate-400 transition-all cursor-pointer"
                        title="View Transaction Voucher"
                    >
                        <Eye className="w-3.5 h-3.5" />
                    </button>
                )
            }
        ],
        [copiedId, handleCopyId, setSelectedTxn]
    );

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 w-full pb-2.5 select-none animate-fade-in">
            {/* Row 1: 4 Compact Gradient KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
                {/* 1. Wallet Balance */}
                <div className="kpi-card-emerald p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                Wallet Balance
                            </span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Live
                            </span>
                        </div>
                        <h3
                            className={`text-xl sm:text-2xl font-black mt-1 tracking-tight tabular-nums ${
                                kpiStats.netBalance >= 0
                                    ? 'kpi-stat-emerald'
                                    : 'text-rose-600 dark:text-rose-400'
                            }`}
                        >
                            ₹{kpiStats.netBalance.toLocaleString('en-IN')}
                        </h3>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            Net available balance
                        </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl kpi-badge-emerald flex items-center justify-center shrink-0">
                        <Wallet className="w-4 h-4 text-white" />
                    </div>
                </div>

                {/* 2. Gross Credits */}
                <div className="dash-kpi-card dash-kpi-blue flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                            Gross Credits
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 tracking-tight tabular-nums">
                            +₹{kpiStats.totalCredit.toLocaleString('en-IN')}
                        </h3>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {kpiStats.creditCount} credit {kpiStats.creditCount === 1 ? 'entry' : 'entries'}
                        </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl dash-kpi-icon-blue flex items-center justify-center shrink-0">
                        <ArrowDownLeft className="w-4 h-4 text-white" />
                    </div>
                </div>

                {/* 3. Total Payouts */}
                <div className="dash-kpi-card dash-kpi-rose flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                            Total Payouts
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-1 tracking-tight tabular-nums">
                            -₹{kpiStats.totalDebit.toLocaleString('en-IN')}
                        </h3>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {kpiStats.debitCount} payout {kpiStats.debitCount === 1 ? 'entry' : 'entries'}
                        </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl dash-kpi-icon-rose flex items-center justify-center shrink-0">
                        <ArrowUpRight className="w-4 h-4 text-white" />
                    </div>
                </div>

                {/* 4. Logged Entries */}
                <div className="dash-kpi-card dash-kpi-amber flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                            Logged Entries
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 mt-1 tracking-tight tabular-nums">
                            {kpiStats.totalCount}
                        </h3>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {kpiStats.completedCount} completed • {kpiStats.pendingCount} pending
                        </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl dash-kpi-icon-amber flex items-center justify-center shrink-0">
                        <Receipt className="w-4 h-4 text-white" />
                    </div>
                </div>
            </div>

            {/* Row 2: Unified Compact Filter & Action Toolbar */}
            <div className="shrink-0 bg-white/95 dark:bg-[#121622]/90 px-3 py-2 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                {/* Left: Segmented Category Tabs */}
                <div className="flex flex-wrap items-center p-1 bg-slate-100/90 dark:bg-white/5 rounded-xl border border-slate-200/70 dark:border-white/10 gap-0.5">
                    {TRANSACTION_TABS.map((tab) => {
                        const isActive = activeTab === tab.id;
                        const count = getTabCount(tab.id);
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                                    isActive
                                        ? 'dash-filter-pill-active font-black'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                                        isActive
                                            ? 'bg-white/25 text-white'
                                            : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Right: Search, Period, Support Desk, Export, Refresh */}
                <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                    <div className="relative w-48 sm:w-56">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search reason, ref ID, mode..."
                            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 placeholder-slate-400"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                                title="Clear search"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    <div className="relative flex items-center">
                        <Calendar className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
                        <select
                            aria-label="Filter transactions by period"
                            value={periodFilter}
                            onChange={(e) => setPeriodFilter(e.target.value)}
                            className="pl-8 pr-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-[#161a26] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                            {TRANSACTION_PERIODS.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowSupportModal(true)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all cursor-pointer"
                        title="Settlement & Banking Support Desk"
                    >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Support Desk</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleExportCSV}
                        disabled={filteredTransactions.length === 0}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 font-bold text-xs hover:border-theme-primary hover:text-theme-primary transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Export filtered ledger as CSV"
                    >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Export CSV</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => fetchTransactions(true)}
                        disabled={refreshing || loading}
                        className="w-8 h-8 rounded-xl header-action-gradient flex items-center justify-center transition-all cursor-pointer disabled:opacity-60 shrink-0"
                        title="Refresh Transactions"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 text-white ${refreshing || loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="shrink-0 flex items-center justify-between p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => fetchTransactions(true)}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] hover:bg-rose-700 transition-colors cursor-pointer"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Row 3: Enterprise DataTable */}
            <DataTable
                tableId="client-transactions-table"
                columns={columns}
                data={paginatedTransactions}
                loading={loading}
                showSno={true}
                emptyMessage={
                    hasActiveFilters
                        ? 'No transactions match your selected filter or search term.'
                        : 'No transaction entries have been recorded for this facility yet.'
                }
                sorting={{
                    sortKey,
                    sortDirection,
                    onSort: handleSort
                }}
                pagination={{
                    currentPage,
                    totalPages,
                    totalRecords: filteredTransactions.length,
                    rowsPerPage: pageSize,
                    rowsPerPageOptions: [10, 25, 50, 100],
                    onPageChange: setCurrentPage,
                    onRowsPerPageChange: setPageSize
                }}
                onRowClick={(row) => setSelectedTxn(row)}
                toolbarExtra={
                    hasActiveFilters ? (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-theme-primary hover:border-theme-primary transition-colors cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset Filters</span>
                        </button>
                    ) : null
                }
            />

            {/* Transaction Receipt / Details Modal */}
            {selectedTxn && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
                    onClick={() => setSelectedTxn(null)}
                >
                    <div
                        className="bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl max-w-md w-full overflow-hidden animate-modal-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-4 py-3 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg theme-bg-soft flex items-center justify-center">
                                    <Receipt className="w-4 h-4 theme-text" />
                                </div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                                    Transaction Voucher
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedTxn(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div className="text-center py-2">
                                <span className="text-[11px] font-bold text-slate-400">
                                    {selectedTxn.type === 'Credit' ? 'Credit Amount' : 'Payout Amount'}
                                </span>
                                <h2
                                    className={`text-3xl font-black mt-0.5 tracking-tight tabular-nums ${
                                        selectedTxn.type === 'Credit'
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                >
                                    {selectedTxn.type === 'Credit' ? '+' : '-'}₹
                                    {selectedTxn.amount.toLocaleString('en-IN')}
                                </h2>
                                {(() => {
                                    const badge = getStatusBadgeClasses(selectedTxn.status);
                                    return (
                                        <span
                                            className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.pill}`}
                                        >
                                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                                            <span>{selectedTxn.status}</span>
                                        </span>
                                    );
                                })()}
                            </div>

                            <div className="border-t border-b border-dashed border-slate-200 dark:border-white/10 py-3 space-y-2.5 text-xs">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Transaction Type</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {selectedTxn.type === 'Credit' ? 'Credit (Inflow)' : 'Debit (Payout)'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Reason / Purpose</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 text-right max-w-[220px] truncate">
                                        {selectedTxn.reason}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Date & Time</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {formatDateTimeDDMMYYYY(selectedTxn.createdAt)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Reference / Order ID</span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                                            {selectedTxn.displayRef}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(selectedTxn.displayRef)}
                                            className="p-0.5 text-slate-400 hover:text-theme-primary cursor-pointer"
                                            title="Copy Reference"
                                        >
                                            {copiedId === selectedTxn.displayRef ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Payment Mode</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {selectedTxn.paymentMode}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400 font-semibold">Internal ID</span>
                                    <span className="font-mono text-[11px] text-slate-500">{selectedTxn.id}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => handleCopyId(selectedTxn.displayRef)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    {copiedId === selectedTxn.displayRef ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                    )}
                                    <span>Copy Reference</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedTxn(null)}
                                    className="flex-1 py-2 rounded-xl btn-theme-primary font-bold text-xs cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Support Desk & Settlement Info Modal */}
            {showSupportModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
                    onClick={() => setShowSupportModal(false)}
                >
                    <div
                        className="bg-white dark:bg-[#121622] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl max-w-lg w-full overflow-hidden animate-modal-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="theme-panel-tint px-5 py-3.5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="dash-kpi-icon-theme w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                                    <Landmark className="w-4 h-4 theme-text" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                                            Settlement & Support Helpdesk
                                        </h3>
                                        <span className="theme-badge px-2 py-0.5 rounded-full text-[10px] font-bold">
                                            Partner Desk
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                        Payout cycles, bank updates & settlement assistance
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowSupportModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                                title="Close modal"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-5 space-y-3.5 text-xs">
                            {/* Scope Chips */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                    Payout Cycles
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                    Bank / IFSC Updates
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                    Revenue Settlements
                                </span>
                            </div>

                            {/* Direct Support Channels */}
                            <div className="space-y-2.5">
                                <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                                            <Mail className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <p className="font-extrabold text-slate-900 dark:text-white">
                                                    Email Partner Support
                                                </p>
                                                <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold">
                                                    Avg. reply &lt; 4 hrs
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                                                    admin@gymshood.com
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyId('admin@gymshood.com')}
                                                    className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                                    title="Copy support email"
                                                >
                                                    {copiedId === 'admin@gymshood.com' ? (
                                                        <Check className="w-3 h-3 text-emerald-500" />
                                                    ) : (
                                                        <Copy className="w-3 h-3" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <a
                                        href="mailto:admin@gymshood.com?subject=Partner%20Settlement%20Request"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors shrink-0 shadow-xs"
                                    >
                                        <span>Send Email</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>

                                <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                            <MessageCircle className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <p className="font-extrabold text-slate-900 dark:text-white">
                                                    WhatsApp Direct Helpdesk
                                                </p>
                                                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                                                    Instant chat
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                                                    +91 70233 40058
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyId('+91 70233 40058')}
                                                    className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                                    title="Copy WhatsApp number"
                                                >
                                                    {copiedId === '+91 70233 40058' ? (
                                                        <Check className="w-3 h-3 text-emerald-500" />
                                                    ) : (
                                                        <Copy className="w-3 h-3" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <a
                                        href="https://api.whatsapp.com/send?phone=917023340058"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shrink-0 shadow-xs"
                                    >
                                        <span>Message</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>

                            {/* Payout Advisory Callout */}
                            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-500/25 flex items-start gap-2.5 text-amber-800 dark:text-amber-300">
                                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                <div className="text-[11px] leading-relaxed">
                                    <p className="font-bold">Payout Schedule Advisory</p>
                                    <p className="mt-0.5 opacity-90">
                                        Settlements follow your facility&apos;s contracted payout schedule. Keep your IFSC and bank account number verified to prevent holdbacks.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3 bg-slate-50/80 dark:bg-white/[0.02] border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>Mon–Sat • 9:00 AM – 7:00 PM IST</span>
                            </span>
                            <button
                                type="button"
                                onClick={() => setShowSupportModal(false)}
                                className="px-4 py-1.5 rounded-xl btn-theme-primary font-bold text-xs cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientTransactionMasterPage;
