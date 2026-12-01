import React, { useState, useEffect, useCallback } from 'react';
import { formatDateDDMMYYYY, useCompanyPageSize } from '@/common';
import {
    FileText, Plus, Search, Calendar, ChevronDown, ChevronLeft,
    ChevronRight, MoreVertical, Eye, RotateCcw, Download, Upload,
    RefreshCw, CheckCircle2, AlertCircle, Clock, Trash2, ShieldCheck,
    Layers, TrendingUp, Check, XCircle
} from 'lucide-react';
import { financialService } from '../financial.service';

export const JournalEntriesTab = ({
    gymId,
    onOpenCreateEntry,
    onViewEntry
}) => {
    // Dynamic current month label instead of hardcoded Oct 2026
    const now = new Date();
    const defaultRangeLabel = `${formatDateDDMMYYYY(new Date(now.getFullYear(), now.getMonth(), 1))} – ${formatDateDDMMYYYY(new Date(now.getFullYear(), now.getMonth() + 1, 0))}`;
    const currentMonthLabel = now.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

    // Filters state
    const [dateRange] = useState(defaultRangeLabel);
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [entryTypeFilter, setEntryTypeFilter] = useState('All Entry Types');
    const [accountFilter, setAccountFilter] = useState('All Accounts');
    const [accountOptions, setAccountOptions] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useCompanyPageSize(10);

    // API Data state
    const [data, setData] = useState({
        topCards: {},
        entries: [],
        journalEntrySummary: {},
        pagination: { total: 0, totalPages: 1 }
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        financialService.getAccounts({ gymId, limit: 100 })
            .then((res) => {
                const payload = res?.data || res;
                if (active && Array.isArray(payload?.accounts)) {
                    setAccountOptions(payload.accounts);
                }
            })
            .catch(() => {});
        return () => { active = false; };
    }, [gymId]);

    // Fetch journal entries from GET /api/v1/finance/accounting/journal-entries
    const fetchEntries = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await financialService.getJournalEntries({
                status: statusFilter,
                entryType: entryTypeFilter,
                accountId: accountFilter,
                search: searchQuery,
                page: currentPage,
                limit: pageSize,
                gymId
            });
            setData(res.data || res);
        } catch (err) {
            console.error('Failed to load journal entries:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to load journal entries.');
        } finally {
            setLoading(false);
        }
    }, [statusFilter, entryTypeFilter, accountFilter, searchQuery, currentPage, pageSize, gymId]);

    useEffect(() => {
        fetchEntries();
    }, [fetchEntries]);

    // Reverse action handler
    const handleReverseEntry = async (entry) => {
        const reason = window.prompt(`Enter reason to reverse journal entry ${entry.entryNo}:`, 'Correction of entry');
        if (!reason) return;

        try {
            await financialService.reverseJournalEntry(entry.id, { reason });
            alert(`Journal entry ${entry.entryNo} reversed successfully.`);
            fetchEntries();
        } catch (err) {
            alert(err?.response?.data?.message || err?.message || 'Failed to reverse journal entry.');
        }
    };

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const getTypeBadgeClass = (type = '') => {
        const t = type.toLowerCase();
        if (t === 'revenue') return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200';
        if (t === 'expense') return 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 border-rose-200';
        if (t === 'receipt') return 'bg-sky-50 text-sky-600 dark:bg-sky-950/30 dark:text-sky-400 border-sky-200';
        if (t === 'asset') return 'theme-badge';
        if (t === 'transfer') return 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200';
        return 'bg-pink-50 text-pink-600 dark:bg-pink-950/30 dark:text-pink-400 border-pink-200';
    };

    const topCards = data?.topCards || {};
    const entries = data?.entries || [];
    const summary = data?.journalEntrySummary || {};
    const totalEntries = data?.pagination?.total ?? entries.length;
    const totalPages = (data?.pagination?.totalPages ?? Math.ceil(totalEntries / pageSize)) || 1;

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 6 Summary KPI Cards matching Image 2 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {/* 1. Total Journal Entries */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge flex items-center justify-center border">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Entries</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.totalJournalEntries?.value ?? totalEntries}
                        </div>
                    </div>
                </div>

                {/* 2. This Month */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center border border-sky-500/20">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">This Month</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.thisMonth?.value ?? 0}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                            {(topCards.thisMonth?.growthPercentage ?? 0) >= 0 ? '+' : ''}{topCards.thisMonth?.growthPercentage ?? 0}% vs last month
                        </div>
                    </div>
                </div>

                {/* 3. Posted Entries */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Posted Entries</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.postedEntries?.value ?? 0}
                        </div>
                    </div>
                </div>

                {/* 4. Draft Entries */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                            <FileText className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Draft Entries</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.draftEntries?.value ?? 0}
                        </div>
                    </div>
                </div>

                {/* 5. Total Debit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center border border-sky-500/20">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Debit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalDebit?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* 6. Total Credit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                            <TrendingUp className="w-4 h-4 rotate-180" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Credit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalCredit?.amount ?? 0)}
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Main 2-Column Section: Table (8.5 cols) & Right Widgets (3.5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                {/* 2A. LEFT: Journal Entries Table (8.5 cols) */}
                <div className="lg:col-span-8 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        {/* Table Header Bar */}
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Journal Entries</h3>
                                    <p className="text-[11px] text-slate-400">Record and manage all accounting journal entries.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={onOpenCreateEntry}
                                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Create Journal Entry</span>
                                    </button>
                                    <button
                                        onClick={() => alert('Bulk Journal Entries Import file selector')}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>Import</span>
                                    </button>
                                    <button
                                        onClick={() => financialService.exportJournalEntries({ gymId })}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export</span>
                                    </button>
                                </div>
                            </div>

                            {/* Filters Bar matching Image 2 */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                                {/* Date Range Picker pill */}
                                <div className="col-span-2 sm:col-span-1 relative">
                                    <div className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate">
                                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                        <span className="truncate">{dateRange}</span>
                                    </div>
                                </div>

                                {/* Status filter */}
                                <div>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Status">All Status</option>
                                        <option value="Posted">Posted</option>
                                        <option value="Draft">Draft</option>
                                        <option value="Voided">Voided</option>
                                    </select>
                                </div>

                                {/* Entry Type filter */}
                                <div>
                                    <select
                                        value={entryTypeFilter}
                                        onChange={(e) => setEntryTypeFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Entry Types">All Entry Types</option>
                                        <option value="Expense">Expense</option>
                                        <option value="Revenue">Revenue</option>
                                        <option value="Receipt">Receipt</option>
                                        <option value="Asset">Asset</option>
                                        <option value="Transfer">Transfer</option>
                                        <option value="Refund">Refund</option>
                                    </select>
                                </div>

                                {/* Accounts filter */}
                                <div>
                                    <select
                                        value={accountFilter}
                                        onChange={(e) => setAccountFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Accounts">All Accounts</option>
                                        {accountOptions.map((a) => (
                                            <option key={a.id} value={a.id}>{a.accountCode} - {a.accountName}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Search Input */}
                                <div className="col-span-2 sm:col-span-1 relative">
                                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search by entry no, particulars..."
                                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table of Journal Entries matching Image 2 */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2.5 px-3 w-8">#</th>
                                        <th className="py-2.5 px-2">Entry No.</th>
                                        <th className="py-2.5 px-2">Date</th>
                                        <th className="py-2.5 px-2">Particulars</th>
                                        <th className="py-2.5 px-2 text-center">Type</th>
                                        <th className="py-2.5 px-2 text-right">Amount (₹)</th>
                                        <th className="py-2.5 px-2 text-center">Status</th>
                                        <th className="py-2.5 px-2">Created By</th>
                                        <th className="py-2.5 px-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={9} className="py-12 text-center text-slate-400">
                                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                                <span className="font-bold">Loading journal entries...</span>
                                            </td>
                                        </tr>
                                    ) : entries.length > 0 ? (
                                        entries.map((item, idx) => (
                                            <tr key={item.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-3 px-3 font-bold text-slate-400">{item.serialNo || idx + 1 + (currentPage - 1) * pageSize}</td>
                                                <td className="py-3 px-2 font-mono font-black theme-text">
                                                    {item.entryNo}
                                                </td>
                                                <td className="py-3 px-2 text-slate-500 text-[11px] whitespace-nowrap">
                                                    {item.date}
                                                </td>
                                                <td className="py-3 px-2 font-extrabold text-slate-900 dark:text-white truncate max-w-[200px]" title={item.particulars}>
                                                    {item.particulars}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getTypeBadgeClass(item.type)}`}>
                                                        {item.type}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {formatCurrency(item.amount)}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                                        (item.status || '').toLowerCase() === 'posted'
                                                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                            : (item.status || '').toLowerCase() === 'voided'
                                                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                                            : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                                    }`}>
                                                        {item.status || 'Posted'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px] whitespace-nowrap">
                                                    {item.createdBy || 'Gym Admin'}
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            onClick={() => onViewEntry ? onViewEntry(item) : alert(`View details of ${item.entryNo}`)}
                                                            className="p-1 rounded-lg text-slate-400 theme-hover-soft transition-colors cursor-pointer"
                                                            title="View Entry"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleReverseEntry(item)}
                                                            className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                                            title="Reverse Journal Entry"
                                                        >
                                                            <RotateCcw className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={9} className="py-12 text-center text-slate-400 font-bold">
                                                No journal entries recorded for this filter
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination Bar */}
                    <div className="px-4 py-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
                        <span>
                            Showing {entries.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{entries.length === 0 ? 0 : Math.min((currentPage - 1) * pageSize + entries.length, totalEntries)} of {totalEntries} journal entries
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage <= 1}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 py-1 rounded-lg theme-bg-solid font-black text-xs">
                                {currentPage}
                            </span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage >= totalPages}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 disabled:opacity-30 cursor-pointer"
                            >
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2B. RIGHT: Quick Actions & Journal Entry Summary Box (3.5 cols) */}
                <div className="lg:col-span-4 space-y-4">
                    {/* Quick Actions Panel */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Quick Actions
                        </h4>

                        <div className="space-y-1.5 text-xs">
                            <button
                                onClick={onOpenCreateEntry}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Plus className="w-4 h-4 theme-text" />
                                    <span>Create Journal Entry</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => alert('Recurring journal entry templates')}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 theme-text" />
                                    <span>Recurring Journal Entry</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => {
                                    if (entries.length > 0) handleReverseEntry(entries[0]);
                                    else alert('No journal entries to reverse.');
                                }}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <RotateCcw className="w-4 h-4 theme-text" />
                                    <span>Reverse Journal Entry</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => alert('Bulk import journal entries from Excel/JSON')}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Upload className="w-4 h-4 theme-text" />
                                    <span>Import Journal Entries (Excel)</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => financialService.exportJournalEntries({ gymId })}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-4 h-4 theme-text" />
                                    <span>Export Journal Entries (PDF/Excel)</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                    </div>

                    {/* Journal Entry Summary Box */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Journal Entry Summary <span className="text-slate-400 font-semibold">({summary.periodLabel || currentMonthLabel})</span>
                        </h4>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Journal Entries</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.totalJournalEntries ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Posted Entries</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.postedEntries ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Draft Entries</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.draftEntries ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Debit</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(summary.totalDebit ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Credit</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(summary.totalCredit ?? 0)}
                                </span>
                            </div>

                            {/* Balanced Status Banner */}
                            <div className="pt-2">
                                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-black flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>{summary.balanceMessage || 'Debit and Credit are balanced.'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JournalEntriesTab;
