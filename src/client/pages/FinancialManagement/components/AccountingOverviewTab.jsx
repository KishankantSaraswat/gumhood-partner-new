import React from 'react';
import { formatDateDDMMYYYY } from '@/common';
import {
    TrendingUp, ArrowUpRight, Scale, BookOpen, Layers,
    FileText, Building2, BarChart3, Plus, Download,
    CheckCircle2, Clock, Calendar, RefreshCw, ChevronRight,
    PieChart as PieIcon, ArrowRight, ShieldCheck, Sparkles,
    CircleDollarSign, ArrowUp
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    Tooltip, PieChart, Pie, Cell, CartesianGrid
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';

export const AccountingOverviewTab = ({
    data,
    loading,
    error,
    onNavigateTab,
    onOpenAddAccount,
    onRefetch,
    financialYear
}) => {
    const { isDark, currentThemeConfig } = useTheme();
    const primaryColor = currentThemeConfig?.primary || '#f59e0b';

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    // Format Date: e.g. "2026-11-07T07:40:18.877Z" => "Oct 27, 2026"
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return String(dateStr);
            return formatDateDDMMYYYY(d, String(dateStr));
        } catch (_) {
            return String(dateStr);
        }
    };

    // Resolving data from backend response structure:
    // Backend returns summaryCards: { totalRevenue, totalExpenses, grossProfit, netProfit, currentBalance }
    // Or fallback to kpiCards
    const summaryCards = data?.summaryCards || data?.kpiCards || {};
    
    // Revenue
    const revVal = summaryCards.totalRevenue?.amount ?? summaryCards.totalRevenue?.value ?? 0;
    const revGrowth = summaryCards.totalRevenue?.growthPercentage !== undefined 
        ? `${summaryCards.totalRevenue.growthPercentage >= 0 ? '+' : ''}${summaryCards.totalRevenue.growthPercentage}% vs last month`
        : (summaryCards.totalRevenue?.growth || '');

    // Expenses
    const expVal = summaryCards.totalExpenses?.amount ?? summaryCards.totalExpenses?.value ?? 0;
    const expGrowth = summaryCards.totalExpenses?.growthPercentage !== undefined 
        ? `${summaryCards.totalExpenses.growthPercentage >= 0 ? '+' : ''}${summaryCards.totalExpenses.growthPercentage}% vs last month`
        : (summaryCards.totalExpenses?.growth || '');

    // Gross Profit
    const gpVal = summaryCards.grossProfit?.amount ?? summaryCards.grossProfit?.value ?? 0;
    const gpMargin = summaryCards.grossProfit?.marginPercentage !== undefined 
        ? `Margin: ${summaryCards.grossProfit.marginPercentage}%`
        : (summaryCards.grossProfit?.margin || '');

    // Net Profit
    const npVal = summaryCards.netProfit?.amount ?? summaryCards.netProfit?.value ?? 0;
    const npGrowth = summaryCards.netProfit?.growthPercentage !== undefined 
        ? `${summaryCards.netProfit.growthPercentage >= 0 ? '+' : ''}${summaryCards.netProfit.growthPercentage}% vs last month`
        : (summaryCards.netProfit?.growth || '');

    // Current Balance
    const cbVal = summaryCards.currentBalance?.amount ?? summaryCards.currentBalance?.value ?? 0;
    const cbSubtitle = summaryCards.currentBalance?.subtitle || 'Cash + Bank Accounts';

    // Chart Data (6 months bar chart)
    const rawIncomeVsExp = data?.incomeVsExpenses?.data || data?.incomeVsExpenses || [];
    const chartData = Array.isArray(rawIncomeVsExp) ? rawIncomeVsExp : [];

    // Expenses by Category (Donut chart)
    const rawCategories = data?.expensesByCategory?.categories || data?.expensesByCategory || [];
    const expensesByCategory = Array.isArray(rawCategories) ? rawCategories : [];
    const catPeriodLabel = data?.expensesByCategory?.periodLabel || financialYear || 'Selected Period';
    const catTotalVal = data?.expensesByCategory?.total ?? expVal;

    // Recent Journal Entries
    const rawJournals = data?.recentJournalEntries || [];
    const recentJournalEntries = Array.isArray(rawJournals) ? rawJournals : [];

    // Account Balances (Top Accounts)
    const balances = data?.accountBalances || data?.topAccountBalances || {};
    const cashVal = balances.cashInHand?.amount ?? balances.cashInHand ?? 0;
    const bankVal = balances.bankAccounts?.amount ?? balances.bankAccounts ?? 0;
    const arVal = balances.accountsReceivable?.amount ?? balances.accountsReceivable ?? 0;
    const apVal = balances.accountsPayable?.amount ?? balances.accountsPayable ?? 0;

    // Financial Period
    const period = data?.financialPeriod || {};
    const periodDisplay = period.displayRange || period.range || '-';
    const periodStatus = period.status || 'Active';

    const CATEGORY_COLORS = [primaryColor, '#38bdf8', '#34d399', '#fb923c', '#eab308', '#ec4899'];

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 5 Metric KPI Cards matching Image 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {/* 1. Total Revenue */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between transition-all hover:shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Revenue</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(revVal)}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                            <ArrowUp className="w-3 h-3" />
                            <span>{revGrowth}</span>
                        </div>
                    </div>
                </div>

                {/* 2. Total Expenses */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between transition-all hover:shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Expenses</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(expVal)}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                            <ArrowUp className="w-3 h-3" />
                            <span>{expGrowth}</span>
                        </div>
                    </div>
                </div>

                {/* 3. Gross Profit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between transition-all hover:shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl theme-badge flex items-center justify-center border">
                            <BarChart3 className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Gross Profit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(gpVal)}
                        </div>
                        <div className="text-[10px] font-extrabold theme-text mt-1">
                            {gpMargin}
                        </div>
                    </div>
                </div>

                {/* 4. Net Profit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between transition-all hover:shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-500 dark:text-sky-400 flex items-center justify-center border border-sky-500/20">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Net Profit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(npVal)}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                            <ArrowUp className="w-3 h-3" />
                            <span>{npGrowth}</span>
                        </div>
                    </div>
                </div>

                {/* 5. Current Balance */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between transition-all hover:shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
                            <Scale className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Current Balance</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(cbVal)}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400 mt-1">
                            {cbSubtitle}
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Charts Row: Income vs Expenses (5 cols), Expenses by Category (4 cols), Quick Actions (3 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 2A. Income vs Expenses Bar Chart (5 cols) */}
                <div className="lg:col-span-5 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                        <div className="flex items-center gap-3">
                            <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-tight">Income vs Expenses</h3>
                            <div className="flex items-center gap-2.5 text-[11px]">
                                <span className="flex items-center gap-1 font-bold theme-text">
                                    <span className="w-2 h-2 rounded-full theme-dot"></span> Income
                                </span>
                                <span className="flex items-center gap-1 font-bold text-sky-400">
                                    <span className="w-2 h-2 rounded-full bg-sky-400"></span> Expenses
                                </span>
                            </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/5 text-[10px] font-bold text-slate-500 border border-slate-200/60 dark:border-white/5">
                            Last 6 Months
                        </span>
                    </div>

                    <div className="h-56 mt-3">
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff10' : '#0000000d'} />
                                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: isDark ? '#1a1f2e' : '#ffffff',
                                            borderRadius: '12px',
                                            border: 'none',
                                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                        }}
                                        formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                                    />
                                    <Bar dataKey="income" fill={primaryColor} radius={[6, 6, 0, 0]} maxBarSize={18} />
                                    <Bar dataKey="expenses" fill="#38bdf8" radius={[6, 6, 0, 0]} maxBarSize={18} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                                No income vs expense data recorded
                            </div>
                        )}
                    </div>
                </div>

                {/* 2B. Expenses by Category Donut Chart (4 cols) */}
                <div className="lg:col-span-4 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="pb-2 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <div>
                            <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-tight">
                                Expenses by Category <span className="text-slate-400 font-semibold">({catPeriodLabel})</span>
                            </h3>
                            <p className="text-[10px] text-slate-400">Breakdown of operational and capital costs</p>
                        </div>
                    </div>

                    <div className="py-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Donut Chart */}
                        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                            {expensesByCategory.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={expensesByCategory}
                                            dataKey="amount"
                                            nameKey="name"
                                            innerRadius={38}
                                            outerRadius={60}
                                            paddingAngle={3}
                                        >
                                            {expensesByCategory.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color || CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="w-28 h-28 rounded-full border-4 border-dashed border-slate-200 dark:border-white/10 flex items-center justify-center text-[10px] text-slate-400">
                                    No data
                                </div>
                            )}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-xs font-black text-slate-900 dark:text-white">
                                    {formatCurrency(catTotalVal)}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400">Total</span>
                            </div>
                        </div>

                        {/* Category List */}
                        <div className="flex-1 space-y-1.5 text-xs w-full max-h-44 overflow-y-auto pr-1">
                            {expensesByCategory.map((cat, idx) => (
                                <div key={idx} className="flex items-center justify-between text-[11px]">
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{ backgroundColor: cat.color || CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                                        />
                                        <span className="font-bold text-slate-600 dark:text-slate-300 truncate max-w-[85px]">{cat.name}</span>
                                        <span className="text-[10px] text-slate-400 font-semibold">{cat.percentage ?? 0}%</span>
                                    </div>
                                    <span className="font-black text-slate-900 dark:text-white">
                                        {formatCurrency(cat.amount)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2C. Quick Actions (3 cols) */}
                <div className="lg:col-span-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        Quick Actions
                    </h4>

                    <div className="space-y-1.5 text-xs">
                        <button
                            onClick={() => onNavigateTab('journal-entries')}
                            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                        >
                            <span className="flex items-center gap-2">
                                <Plus className="w-4 h-4 theme-text" />
                                <span>Create Journal Entry</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>

                        <button
                            onClick={onOpenAddAccount}
                            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                        >
                            <span className="flex items-center gap-2">
                                <Layers className="w-4 h-4 theme-text" />
                                <span>Add / Manage Accounts</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>

                        <button
                            onClick={() => onNavigateTab('reports')}
                            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                        >
                            <span className="flex items-center gap-2">
                                <FileText className="w-4 h-4 theme-text" />
                                <span>Generate Financial Report</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>

                        <button
                            onClick={() => onNavigateTab('reports')}
                            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer shadow-2xs"
                        >
                            <span className="flex items-center gap-2">
                                <Download className="w-4 h-4 theme-text" />
                                <span>Export Reports (PDF / Excel)</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                    </div>
                </div>
            </div>

            {/* 3. Middle Row: Key Financial Reports (6 cols) & Recent Journal Entries (6 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 3A. Key Financial Reports (6 cols) */}
                <div className="lg:col-span-6 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                        <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Key Financial Reports</h3>
                        <button
                            onClick={() => onNavigateTab('reports')}
                            className="text-xs font-bold theme-text hover:underline flex items-center gap-1 cursor-pointer"
                        >
                            <span>View All Reports</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                        {/* Report 1: Profit & Loss */}
                        <div
                            onClick={() => onNavigateTab('profit-loss')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                                <TrendingUp className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Profit & Loss</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Income, expenses and net profit</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>

                        {/* Report 2: Balance Sheet */}
                        <div
                            onClick={() => onNavigateTab('balance-sheet')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                                <Layers className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Balance Sheet</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Assets, liabilities and equity position</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>

                        {/* Report 3: Trial Balance */}
                        <div
                            onClick={() => onNavigateTab('trial-balance')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
                                <Scale className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Trial Balance</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Check debit & credit balances</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>

                        {/* Report 4: Account Ledger */}
                        <div
                            onClick={() => onNavigateTab('ledgers')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                                <BookOpen className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Account Ledger</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Detailed transactions by account</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>

                        {/* Report 5: Expense Report */}
                        <div
                            onClick={() => onNavigateTab('reports')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0 border border-rose-500/20">
                                <PieIcon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Expense Report</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Category-wise and vendor-wise expenses</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>

                        {/* Report 6: Revenue Report */}
                        <div
                            onClick={() => onNavigateTab('reports')}
                            className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 transition-all cursor-pointer flex items-start gap-2.5 shadow-2xs"
                        >
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                <BarChart3 className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Revenue Report</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight truncate">Membership, product and service revenue</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                        </div>
                    </div>
                </div>

                {/* 3B. Recent Journal Entries (6 cols) */}
                <div className="lg:col-span-6 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Recent Journal Entries</h3>
                            <button
                                onClick={() => onNavigateTab('journal-entries')}
                                className="text-xs font-bold theme-text hover:underline flex items-center gap-1 cursor-pointer"
                            >
                                <span>View All</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="overflow-x-auto mt-2">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2 px-2">#</th>
                                        <th className="py-2 px-2">Date</th>
                                        <th className="py-2 px-2">Particulars</th>
                                        <th className="py-2 px-2 text-right">Debit (₹)</th>
                                        <th className="py-2 px-2 text-right">Credit (₹)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {recentJournalEntries.length > 0 ? (
                                        recentJournalEntries.map((je, idx) => (
                                            <tr key={je.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-2.5 px-2 font-mono font-bold theme-text">{je.entryNo || `#${idx + 1}`}</td>
                                                <td className="py-2.5 px-2 text-slate-500 text-[11px] whitespace-nowrap">
                                                    {je.formattedDate || formatDate(je.date)}
                                                </td>
                                                <td className="py-2.5 px-2 font-bold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">{je.particulars}</td>
                                                <td className="py-2.5 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {Number(je.debit) > 0 ? Number(je.debit).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                                                </td>
                                                <td className="py-2.5 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {Number(je.credit) > 0 ? Number(je.credit).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-slate-400 font-bold">
                                                No recent journal entries found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Bottom Row: Account Balances (8 cols) & Financial Period (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 4A. Account Balances (Top Accounts) (8 cols) */}
                <div className="lg:col-span-8 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                        <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Account Balances <span className="text-slate-400 font-normal normal-case">(Top Accounts)</span>
                        </h3>
                        <button
                            onClick={() => onNavigateTab('chart-of-accounts')}
                            className="text-xs font-bold theme-text hover:underline flex items-center gap-1 cursor-pointer"
                        >
                            <span>View Chart of Accounts</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                        {/* Cash in Hand */}
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-2xs">
                            <div className="w-8 h-8 rounded-lg theme-badge flex items-center justify-center mb-2 border">
                                <CircleDollarSign className="w-4 h-4" />
                            </div>
                            <div className="text-[11px] font-bold text-slate-400">Cash in Hand</div>
                            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                {formatCurrency(cashVal)}
                            </div>
                        </div>

                        {/* Bank Accounts */}
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-2xs">
                            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center mb-2 border border-sky-500/20">
                                <Building2 className="w-4 h-4" />
                            </div>
                            <div className="text-[11px] font-bold text-slate-400">Bank Accounts</div>
                            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                {formatCurrency(bankVal)}
                            </div>
                        </div>

                        {/* Accounts Receivable */}
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-2xs">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2 border border-emerald-500/20">
                                <Layers className="w-4 h-4" />
                            </div>
                            <div className="text-[11px] font-bold text-slate-400">Accounts Receivable</div>
                            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                {formatCurrency(arVal)}
                            </div>
                        </div>

                        {/* Accounts Payable */}
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-2xs">
                            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center mb-2 border border-rose-500/20">
                                <Layers className="w-4 h-4" />
                            </div>
                            <div className="text-[11px] font-bold text-slate-400">Accounts Payable</div>
                            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                {formatCurrency(apVal)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4B. Financial Period (4 cols) */}
                <div className="lg:col-span-4 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="pb-3 border-b border-slate-100 dark:border-white/5">
                        <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Financial Period</h3>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-between mt-3 shadow-2xs">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl theme-badge flex items-center justify-center border">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="text-xs font-black text-slate-900 dark:text-white">{period.name || 'Financial Period'}</div>
                                <div className="text-[11px] text-slate-400 font-semibold">{periodDisplay}</div>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-black text-[10px] tracking-wider uppercase">
                            {periodStatus}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountingOverviewTab;
