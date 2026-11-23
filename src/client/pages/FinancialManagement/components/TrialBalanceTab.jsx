import React, { useState, useEffect, useCallback } from 'react';
import {
    Scale, Calendar, Search, RefreshCw, Printer, Download,
    CheckCircle2, ChevronLeft, ChevronRight, Layers, ArrowRight
} from 'lucide-react';
import { financialService } from '../financial.service';

export const TrialBalanceTab = ({ gymId, onNavigateTab }) => {
    const todayIso = new Date().toISOString().split('T')[0];
    const [asOfDate, setAsOfDate] = useState(todayIso);
    const [groupFilter, setGroupFilter] = useState('All Account Groups');
    const [typeFilter, setTypeFilter] = useState('All Account Types');
    const [accountFilter, setAccountFilter] = useState('All Accounts');
    const [accountOptions, setAccountOptions] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(50);

    const [data, setData] = useState({
        topCards: {},
        accounts: [],
        tableTotals: {},
        trialBalanceSummary: {},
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

    const fetchTrialBalance = useCallback(async () => {
        setLoading(true);
        try {
            const res = await financialService.getTrialBalance({
                asOfDate,
                group: groupFilter,
                type: typeFilter,
                account: accountFilter,
                search: searchQuery,
                page: currentPage,
                limit: pageSize,
                gymId
            });
            setData(res.data || res);
        } catch (err) {
            console.warn('Failed to load trial balance:', err);
        } finally {
            setLoading(false);
        }
    }, [asOfDate, groupFilter, typeFilter, accountFilter, searchQuery, currentPage, pageSize, gymId]);

    useEffect(() => {
        fetchTrialBalance();
    }, [fetchTrialBalance]);

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '—';
        return '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const getGroupBadgeClass = (grp = '') => {
        const g = grp.toLowerCase();
        if (g.includes('asset')) return 'bg-sky-50 text-sky-600 dark:bg-sky-950/30 dark:text-sky-400 border border-sky-200';
        if (g.includes('liabilit')) return 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200';
        if (g.includes('equity')) return 'theme-badge border';
        if (g.includes('income')) return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200';
        return 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200';
    };

    const topCards = data?.topCards || {};
    const accounts = data?.accounts || [];
    const tableTotals = data?.tableTotals || {};
    const summary = data?.trialBalanceSummary || {};
    const totalCount = data?.pagination?.total ?? accounts.length;
    const totalPages = (data?.pagination?.totalPages ?? Math.ceil(totalCount / pageSize)) || 1;

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 5 Summary Cards matching Image 1 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {/* Total Accounts */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                            <Scale className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Accounts</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.totalAccounts?.value ?? totalCount}
                        </div>
                    </div>
                </div>

                {/* Total Debit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Debit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalDebit?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Total Credit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                            <CheckCircle2 className="w-4 h-4 rotate-180" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Credit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalCredit?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Difference */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Difference</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.difference?.formatted || '₹0.00'}
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 uppercase">
                            {topCards.difference?.statusBadge || 'Balanced'}
                        </span>
                    </div>
                </div>

                {/* As of Date */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge flex items-center justify-center border">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">As of Date</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {topCards.asOfDate?.date || asOfDate}
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Main 2-Column Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 2A. LEFT: Trial Balance Table */}
                <div className="lg:col-span-8 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Trial Balance</h3>
                                    <p className="text-[11px] text-slate-400">A summary of all ledger balances to verify the arithmetic accuracy of accounts.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                        <input
                                            type="date"
                                            value={asOfDate}
                                            onChange={(e) => {
                                                setAsOfDate(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            className="bg-transparent text-xs font-bold focus:outline-none"
                                        />
                                    </label>
                                    <button
                                        onClick={fetchTrialBalance}
                                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                                        <span>Generate</span>
                                    </button>
                                    <button
                                        onClick={() => window.print()}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        <span>Print</span>
                                    </button>
                                    <button
                                        onClick={() => alert('Exporting Trial Balance')}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export</span>
                                    </button>
                                </div>
                            </div>

                            {/* Filters Bar */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                <div>
                                    <select
                                        value={groupFilter}
                                        onChange={(e) => setGroupFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Account Groups">All Account Groups</option>
                                        <option value="Assets">Assets</option>
                                        <option value="Liabilities">Liabilities</option>
                                        <option value="Equity">Equity</option>
                                        <option value="Income">Income</option>
                                        <option value="Expenses">Expenses</option>
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Account Types">All Account Types</option>
                                        <option value="Current Asset">Current Asset</option>
                                        <option value="Non-Current Asset">Non-Current Asset</option>
                                        <option value="Current Liability">Current Liability</option>
                                        <option value="Operating Income">Operating Income</option>
                                        <option value="Operating Expense">Operating Expense</option>
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={accountFilter}
                                        onChange={(e) => setAccountFilter(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="All Accounts">All Accounts</option>
                                        {accountOptions.map((a) => (
                                            <option key={a.id} value={a.accountCode}>{a.accountCode} {a.accountName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search by code or name..."
                                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2.5 px-3 w-8">#</th>
                                        <th className="py-2.5 px-2">Account Code</th>
                                        <th className="py-2.5 px-2">Account Name</th>
                                        <th className="py-2.5 px-2 text-center">Account Group</th>
                                        <th className="py-2.5 px-2">Account Type</th>
                                        <th className="py-2.5 px-3 text-right">Debit (₹)</th>
                                        <th className="py-2.5 px-3 text-right">Credit (₹)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-slate-400">
                                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                                <span className="font-bold">Loading trial balance...</span>
                                            </td>
                                        </tr>
                                    ) : accounts.length > 0 ? (
                                        accounts.map((acc, idx) => (
                                            <tr key={acc.accountCode || idx} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-3 px-3 font-bold text-slate-400">{acc.serialNo || idx + 1 + (currentPage - 1) * pageSize}</td>
                                                <td className="py-3 px-2 font-mono font-black text-slate-900 dark:text-white">{acc.accountCode}</td>
                                                <td className="py-3 px-2 font-extrabold text-slate-900 dark:text-white">{acc.accountName}</td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${getGroupBadgeClass(acc.accountGroup)}`}>
                                                        {acc.accountGroup}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 font-bold text-slate-600 dark:text-slate-400">{acc.accountType}</td>
                                                <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                                                    {acc.debit ? formatCurrency(acc.debit) : '—'}
                                                </td>
                                                <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                                                    {acc.credit ? formatCurrency(acc.credit) : '—'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                                                No accounts matching trial balance criteria
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Bottom Total Row */}
                        <div className="p-3.5 theme-panel-tint border-t flex items-center justify-between text-xs font-black">
                            <span className="text-slate-900 dark:text-white text-sm">Total</span>
                            <div className="flex items-center gap-8">
                                <span className="text-slate-900 dark:text-white text-sm">
                                    {formatCurrency(tableTotals.totalDebit ?? 0)}
                                </span>
                                <span className="theme-text text-sm">
                                    {formatCurrency(tableTotals.totalCredit ?? 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Pagination Bar */}
                    <div className="px-4 py-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
                        <span>Showing 1–{Math.min(pageSize, accounts.length)} of {totalCount} accounts</span>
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

                {/* 2B. RIGHT: Trial Balance Summary & Quick Actions (3.5 cols) */}
                <div className="lg:col-span-4 space-y-4">
                    {/* Trial Balance Summary Widget matching Image 1 */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Trial Balance Summary
                        </h4>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Accounts</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.totalAccounts ?? totalCount}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Accounts with Debit Balance</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.accountsWithDebitBalance ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Accounts with Credit Balance</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.accountsWithCreditBalance ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Debit</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.totalDebit || formatCurrency(tableTotals.totalDebit || topCards.totalDebit?.amount || 0)}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Credit</span>
                                <span className="font-black text-slate-900 dark:text-white">{summary.totalCredit || formatCurrency(tableTotals.totalCredit || topCards.totalCredit?.amount || 0)}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Difference</span>
                                <span className="font-black text-emerald-600">{summary.difference || topCards.difference?.formatted || '₹0.00'}</span>
                            </div>

                            {/* Verification Banner */}
                            <div className="pt-2">
                                <div className={`p-2.5 rounded-xl border text-[11px] font-black flex items-center gap-2 ${
                                    (summary.isBalanced ?? topCards.difference?.isBalanced ?? true)
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                        : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                                }`}>
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>{summary.bannerMessage || (topCards.difference?.isBalanced !== false ? 'Trial Balance is Balanced. Total Debit equals Total Credit.' : 'Trial Balance is Unbalanced. Discrepancy detected.')}</span>
                                </div>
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
                                onClick={() => onNavigateTab ? onNavigateTab('ledgers') : null}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Layers className="w-4 h-4 theme-text" />
                                    <span>View Account Ledger</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => onNavigateTab ? onNavigateTab('chart-of-accounts') : null}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Scale className="w-4 h-4 theme-text" />
                                    <span>Drill Down by Group</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => window.print()}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Printer className="w-4 h-4 theme-text" />
                                    <span>Print Trial Balance</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => alert('Exporting Trial Balance to Excel')}
                                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-4 h-4 theme-text" />
                                    <span>Export Trial Balance (PDF/Excel)</span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrialBalanceTab;
