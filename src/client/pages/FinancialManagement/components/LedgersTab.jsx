import React, { useState, useEffect, useCallback } from 'react';
import {
    BookOpen, Calendar, Search, RefreshCw, Printer, Download,
    CheckCircle2, ChevronLeft, ChevronRight, Layers, ArrowRight,
    Wallet, TrendingUp, Info
} from 'lucide-react';
import { financialService } from '../financial.service';

export const LedgersTab = ({ gymId, onNavigateTab }) => {
    const now = new Date();
    const defaultStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const defaultEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    const defaultRangeLabel = `${new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} – ${new Date(now.getFullYear(), now.getMonth() + 1, 0).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}`;

    const [selectedAccountCode, setSelectedAccountCode] = useState('1010');
    const [accountOptions, setAccountOptions] = useState([]);
    const [dateRange] = useState(defaultRangeLabel);
    const [entryTypeFilter, setEntryTypeFilter] = useState('All Entry Types');
    const [sourceFilter, setSourceFilter] = useState('All Sources');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);

    const [data, setData] = useState({
        topCards: {},
        ledgerInformation: {},
        transactions: [],
        totals: {},
        pagination: { total: 0, totalPages: 1 }
    });
    const [loading, setLoading] = useState(false);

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

    const fetchLedger = useCallback(async () => {
        setLoading(true);
        try {
            const res = await financialService.getLedgerStatement({
                accountCode: selectedAccountCode,
                startDate: defaultStart,
                endDate: defaultEnd,
                entryType: entryTypeFilter,
                source: sourceFilter,
                search: searchQuery,
                page: currentPage,
                limit: pageSize,
                gymId
            });
            setData(res.data || res);
        } catch (err) {
            console.warn('Failed to load ledger statement:', err);
        } finally {
            setLoading(false);
        }
    }, [selectedAccountCode, defaultStart, defaultEnd, entryTypeFilter, sourceFilter, searchQuery, currentPage, pageSize, gymId]);

    useEffect(() => {
        fetchLedger();
    }, [fetchLedger]);

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '—';
        return '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const getSourceBadgeClass = (src = '') => {
        const s = src.toLowerCase();
        if (s === 'opening') return 'theme-badge border';
        if (s === 'collection') return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 border-emerald-200';
        if (s === 'expense') return 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 border-rose-200';
        if (s === 'transfer') return 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 border-amber-200';
        if (s === 'sales') return 'bg-sky-50 text-sky-600 dark:bg-sky-950/30 border-sky-200';
        return 'bg-pink-50 text-pink-600 dark:bg-pink-950/30 border-pink-200';
    };

    const topCards = data?.topCards || {};
    const ledgerInfo = data?.ledgerInformation || {};
    const transactions = data?.transactions || [];
    const tableTotals = data?.tableTotals || data?.totals || {};
    const totalTransactions = data?.pagination?.total ?? transactions.length;
    const totalPages = (data?.pagination?.totalPages ?? Math.ceil(totalTransactions / pageSize)) || 1;

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 5 Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {/* Selected Ledger */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge flex items-center justify-center border">
                            <BookOpen className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Selected Ledger</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-base font-black text-slate-900 dark:text-white truncate">
                            {topCards.selectedLedger?.name || topCards.selectedLedger?.accountName || ledgerInfo.accountName || '-'}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400">
                            A/C: {topCards.selectedLedger?.accountCode || ledgerInfo.accountCode || selectedAccountCode}
                        </div>
                    </div>
                </div>

                {/* Opening Balance */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center border border-sky-500/20">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Opening Balance</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.openingBalance?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Total Debits */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Debits</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalDebits?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Total Credits */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                            <CheckCircle2 className="w-4 h-4 rotate-180" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Credits</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalCredits?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Closing Balance */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge flex items-center justify-center border">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Closing Balance</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black theme-text">
                            {formatCurrency(topCards.closingBalance?.amount ?? 0)}
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Main 2-Column Section: Table (8 cols) & Right Ledger Info + Quick Actions (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 2A. LEFT: Ledger Statement Table */}
                <div className="lg:col-span-8 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Ledger: {ledgerInfo.accountName || selectedAccountCode}</h3>
                                    <p className="text-[11px] text-slate-400">Detailed transactions for the selected account.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={selectedAccountCode}
                                        onChange={(e) => {
                                            setSelectedAccountCode(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold text-slate-700 dark:text-slate-300 theme-focus-ring cursor-pointer"
                                    >
                                        {accountOptions.length > 0 ? accountOptions.map((a) => (
                                            <option key={a.id} value={a.accountCode}>{a.accountCode} - {a.accountName}</option>
                                        )) : (
                                            <option value={selectedAccountCode}>{selectedAccountCode} - {ledgerInfo.accountName || 'Cash in Hand'}</option>
                                        )}
                                    </select>
                                    <button
                                        onClick={() => window.print()}
                                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        <span>Print Ledger</span>
                                    </button>
                                    <button
                                        onClick={() => alert('Exporting Ledger to Excel')}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export</span>
                                    </button>
                                </div>
                            </div>

                            {/* Filters Bar */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                <div className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate">
                                    <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span className="truncate">{dateRange}</span>
                                </div>
                                <div>
                                    <select
                                        value={entryTypeFilter}
                                        onChange={(e) => setEntryTypeFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Entry Types">All Entry Types</option>
                                        <option value="Receipt">Receipt</option>
                                        <option value="Expense">Expense</option>
                                        <option value="Transfer">Transfer</option>
                                        <option value="Journal">Journal</option>
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={sourceFilter}
                                        onChange={(e) => setSourceFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Sources">All Sources</option>
                                        <option value="Opening">Opening</option>
                                        <option value="Collection">Collection</option>
                                        <option value="Expense">Expense</option>
                                        <option value="Transfer">Transfer</option>
                                        <option value="Sales">Sales</option>
                                        <option value="Journal">Journal</option>
                                    </select>
                                </div>
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search by particulars, ref..."
                                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Statement Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2.5 px-3 w-8">#</th>
                                        <th className="py-2.5 px-2">Date</th>
                                        <th className="py-2.5 px-2">Entry No.</th>
                                        <th className="py-2.5 px-2">Particulars</th>
                                        <th className="py-2.5 px-2 text-center">Source</th>
                                        <th className="py-2.5 px-2 text-right">Debit (₹)</th>
                                        <th className="py-2.5 px-2 text-right">Credit (₹)</th>
                                        <th className="py-2.5 px-3 text-right">Balance (₹)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-slate-400">
                                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                                <span className="font-bold">Loading ledger transactions...</span>
                                            </td>
                                        </tr>
                                    ) : transactions.length > 0 ? (
                                        transactions.map((row, idx) => (
                                            <tr key={row.entryNo || idx} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-3 px-3 font-bold text-slate-400">{row.serialNo || idx + 1 + (currentPage - 1) * pageSize}</td>
                                                <td className="py-3 px-2 text-slate-500 text-[11px] whitespace-nowrap">{row.date}</td>
                                                <td className="py-3 px-2 font-mono font-black theme-text">{row.entryNo}</td>
                                                <td className="py-3 px-2 font-extrabold text-slate-900 dark:text-white truncate max-w-[200px]" title={row.particulars}>
                                                    {row.particulars}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getSourceBadgeClass(row.source)}`}>
                                                        {row.source}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {row.debit ? formatCurrency(row.debit) : '—'}
                                                </td>
                                                <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {row.credit ? formatCurrency(row.credit) : '—'}
                                                </td>
                                                <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                                                    {formatCurrency(row.balance)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-slate-400 font-bold">
                                                No ledger transactions found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Bottom Total Row */}
                        <div className="p-3.5 theme-panel-tint border-t flex items-center justify-between text-xs font-black">
                            <span className="text-slate-900 dark:text-white text-sm">Totals</span>
                            <div className="flex items-center gap-6">
                                <span className="text-slate-900 dark:text-white text-sm">
                                    {formatCurrency(tableTotals.totalDebit ?? 0)}
                                </span>
                                <span className="text-slate-900 dark:text-white text-sm">
                                    {formatCurrency(tableTotals.totalCredit ?? 0)}
                                </span>
                                <span className="theme-text text-sm">
                                    {formatCurrency(tableTotals.closingBalance ?? 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Pagination Bar */}
                    <div className="px-4 py-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
                        <span>Showing 1–{Math.min(pageSize, transactions.length)} of {totalTransactions} ledger transactions</span>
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

                {/* 2B. RIGHT: Ledger Information & Quick Actions */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 theme-text" />
                            <span>Ledger Information</span>
                        </h4>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Account Name</span>
                                <span className="font-black text-slate-900 dark:text-white">{ledgerInfo.accountName}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Account Code</span>
                                <span className="font-mono font-black text-slate-900 dark:text-white">{ledgerInfo.accountCode}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Account Group</span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-sky-50 text-sky-600 border border-sky-200">
                                    {ledgerInfo.accountGroup}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Account Type</span>
                                <span className="font-bold text-slate-700 dark:text-slate-300">{ledgerInfo.accountType}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Status</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                                    {ledgerInfo.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions Panel */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Quick Actions
                        </h4>

                        <div className="space-y-1.5 text-xs">
                            <button
                                onClick={() => onNavigateTab ? onNavigateTab('chart-of-accounts') : null}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Layers className="w-4 h-4 theme-text" />
                                    <span>View Account Details</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => onNavigateTab ? onNavigateTab('journal-entries') : null}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 theme-text" />
                                    <span>Create Journal Entry</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={fetchLedger}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <RefreshCw className="w-4 h-4 theme-text" />
                                    <span>Reconcile Ledger</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => window.print()}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-4 h-4 theme-text" />
                                    <span>Download Statement (PDF)</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => alert('Exporting to Excel')}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-4 h-4 theme-text" />
                                    <span>Export to Excel</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                    </div>

                    {/* About Ledger Information Box */}
                    <div className="p-3.5 rounded-2xl theme-panel-tint border space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 theme-text font-black">
                            <Info className="w-4 h-4" />
                            <span>About Ledger</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                            {data?.aboutLedger || 'The ledger shows all debit and credit transactions for the selected account within the chosen period, along with the running balance.'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LedgersTab;
