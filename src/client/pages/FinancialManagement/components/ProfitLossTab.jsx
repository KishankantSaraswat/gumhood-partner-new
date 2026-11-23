import React, { useState, useEffect, useCallback } from 'react';
import {
    TrendingUp, Calendar, Printer, Download, RefreshCw,
    PieChart as PieIcon, Layers, ChevronDown, ChevronRight,
    ArrowUp, Percent, Sparkles
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    Tooltip, PieChart, Pie, Cell, CartesianGrid
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import { financialService } from '../financial.service';

/**
 * Tab 6: Profit & Loss Statement (Image 3)
 */
export const ProfitLossTab = ({ gymId }) => {
    const { isDark, currentThemeConfig } = useTheme();
    const primaryColor = currentThemeConfig?.primary || '#f59e0b';

    const [frequency, setFrequency] = useState('Monthly');
    const [data, setData] = useState(null);
    const dateRange = data?.period?.display || 'Current Period';
    const [loading, setLoading] = useState(false);

    const [isIncomeOpen, setIsIncomeOpen] = useState(true);
    const [isExpensesOpen, setIsExpensesOpen] = useState(true);
    const [isOtherIncomeOpen, setIsOtherIncomeOpen] = useState(true);
    const [isOtherExpensesOpen, setIsOtherExpensesOpen] = useState(true);

    const fetchPnL = useCallback(async () => {
        setLoading(true);
        try {
            const res = await financialService.getProfitAndLoss({ frequency, gymId });
            setData(res.data || res);
        } catch (err) {
            console.warn('Failed to load P&L statement:', err);
        } finally {
            setLoading(false);
        }
    }, [frequency, gymId]);

    useEffect(() => {
        fetchPnL();
    }, [fetchPnL]);

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const topCards = data?.topCards || {};
    const statement = data?.statement || {};
    const rawTrend = data?.incomeVsExpenses;
    const chartData = Array.isArray(rawTrend)
        ? rawTrend.map((item) => ({
            month: item.month || item.label || '',
            income: Number(item.income ?? 0),
            expenses: Number(item.expenses ?? 0)
        }))
        : (rawTrend?.labels || []).map((lbl, idx) => ({
            month: lbl,
            income: Number(rawTrend?.income?.[idx] || 0),
            expenses: Number(rawTrend?.expenses?.[idx] || 0)
        }));

    const expenseBreakdown = data?.expenseBreakdown?.categories || [];

    const rawInsights = data?.keyInsights;
    const insightByLabel = Array.isArray(rawInsights)
        ? rawInsights.reduce((acc, item) => {
            if (item?.label) acc[item.label] = item;
            return acc;
        }, {})
        : {};
    const keyInsights = Array.isArray(rawInsights)
        ? {
            netProfitMargin: { value: insightByLabel['Net Profit Margin']?.value || topCards.netProfit?.margin || '0%' },
            grossProfit: { amount: insightByLabel['Gross Profit']?.amount ?? topCards.grossProfit?.amount ?? 0 },
            totalExpenses: { amount: insightByLabel['Total Expenses']?.amount ?? topCards.totalExpenses?.amount ?? 0 }
        }
        : {
            netProfitMargin: typeof rawInsights?.netProfitMargin === 'object' ? rawInsights.netProfitMargin : { value: rawInsights?.netProfitMargin || '0%' },
            grossProfit: typeof rawInsights?.grossProfit === 'object' ? rawInsights.grossProfit : { amount: rawInsights?.grossProfit ?? 0 },
            totalExpenses: typeof rawInsights?.totalExpenses === 'object' ? rawInsights.totalExpenses : { amount: rawInsights?.totalExpenses ?? 0 }
        };

    const CATEGORY_COLORS = [primaryColor, '#ec4899', '#10b981', '#0ea5e9', '#38bdf8', '#64748b'];

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 5 KPI Cards matching Image 3 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {/* Total Income */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Income</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalIncome?.amount ?? 0)}
                        </div>
                        {(topCards.totalIncome?.growth || topCards.totalIncome?.trend) && (
                            <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                                {topCards.totalIncome.growth || topCards.totalIncome.trend}
                            </div>
                        )}
                    </div>
                </div>

                {/* Total Expenses */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Expenses</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.totalExpenses?.amount ?? 0)}
                        </div>
                        {(topCards.totalExpenses?.growth || topCards.totalExpenses?.trend) && (
                            <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                                {topCards.totalExpenses.growth || topCards.totalExpenses.trend}
                            </div>
                        )}
                    </div>
                </div>

                {/* Gross Profit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge border flex items-center justify-center">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Gross Profit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.grossProfit?.amount ?? 0)}
                        </div>
                        {topCards.grossProfit?.margin && (
                            <div className="text-[10px] font-extrabold theme-text mt-0.5">
                                {String(topCards.grossProfit.margin).startsWith('Margin') ? topCards.grossProfit.margin : `Margin: ${topCards.grossProfit.margin}`}
                            </div>
                        )}
                    </div>
                </div>

                {/* Net Profit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center border border-sky-500/20">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Net Profit</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(topCards.netProfit?.amount ?? 0)}
                        </div>
                        {topCards.netProfit?.margin && (
                            <div className="text-[10px] font-extrabold text-sky-600 mt-0.5">
                                {String(topCards.netProfit.margin).startsWith('Margin') ? topCards.netProfit.margin : `Margin: ${topCards.netProfit.margin}`}
                            </div>
                        )}
                    </div>
                </div>

                {/* Profitability */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl theme-badge border flex items-center justify-center">
                            <Percent className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Profitability</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black theme-text">
                            {topCards.profitability?.formatted ?? (topCards.profitability?.percentage !== undefined ? `${topCards.profitability.percentage}%` : '0%')}
                        </div>
                        {(topCards.profitability?.growth || topCards.profitability?.trend) && (
                            <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                                {topCards.profitability.growth || topCards.profitability.trend}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Main 2-Column Section: P&L Statement (6.5 cols) & Charts & Insights (5.5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 2A. LEFT: P&L Statement Tree Table (6.5 cols) */}
                <div className="lg:col-span-7 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        {/* Statement Header */}
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Profit & Loss Statement</h3>
                                    <p className="text-[11px] text-slate-400">For the period {data?.period?.display || dateRange}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={fetchPnL}
                                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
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
                                        onClick={() => alert('Exporting Profit & Loss')}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Statement Tree Content */}
                        <div className="p-4 space-y-3 text-xs">
                            {/* Section 1: Income / Revenue */}
                            <div className="rounded-xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
                                <div
                                    onClick={() => setIsIncomeOpen(!isIncomeOpen)}
                                    className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 flex items-center justify-between cursor-pointer font-black text-slate-900 dark:text-white"
                                >
                                    <div className="flex items-center gap-2">
                                        <ChevronDown className={`w-4 h-4 text-emerald-600 transition-transform ${isIncomeOpen ? '' : '-rotate-90'}`} />
                                        <span>Income / Revenue</span>
                                    </div>
                                    <span>{formatCurrency(statement.income?.subtotal ?? statement.income?.amount ?? statement.income?.totalIncomeA?.amount ?? 0)}</span>
                                </div>
                                {isIncomeOpen && (
                                    <div className="p-3 bg-white dark:bg-[#121622] space-y-2 border-t border-slate-100 dark:border-white/5">
                                        {(statement.income?.items || []).map((it, idx) => (
                                            <div key={idx} className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 font-bold pl-6">
                                                <span>{it.name}</span>
                                                <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(it.amount)}</span>
                                            </div>
                                        ))}
                                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex justify-between font-black theme-text pl-4">
                                            <span>Total Income (A)</span>
                                            <span>{formatCurrency(statement.income?.totalIncomeA?.amount ?? statement.income?.amount ?? statement.income?.subtotal ?? 0)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Section 2: Expenses */}
                            <div className="rounded-xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
                                <div
                                    onClick={() => setIsExpensesOpen(!isExpensesOpen)}
                                    className="p-3 bg-rose-500/10 dark:bg-rose-950/20 flex items-center justify-between cursor-pointer font-black text-slate-900 dark:text-white"
                                >
                                    <div className="flex items-center gap-2">
                                        <ChevronDown className={`w-4 h-4 text-rose-500 transition-transform ${isExpensesOpen ? '' : '-rotate-90'}`} />
                                        <span>Expenses</span>
                                    </div>
                                    <span>{formatCurrency(statement.expenses?.subtotal ?? statement.expenses?.amount ?? statement.expenses?.totalExpensesB?.amount ?? 0)}</span>
                                </div>
                                {isExpensesOpen && (
                                    <div className="p-3 bg-white dark:bg-[#121622] space-y-2 border-t border-slate-100 dark:border-white/5">
                                        {(statement.expenses?.items || []).map((it, idx) => (
                                            <div key={idx} className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 font-bold pl-6">
                                                <span>{it.name}</span>
                                                <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(it.amount)}</span>
                                            </div>
                                        ))}
                                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex justify-between font-black theme-text pl-4">
                                            <span>Total Expenses (B)</span>
                                            <span>{formatCurrency(statement.expenses?.totalExpensesB?.amount ?? statement.expenses?.amount ?? statement.expenses?.subtotal ?? 0)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Gross Profit (A - B) Banner */}
                            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 flex justify-between items-center font-black">
                                <span className="text-slate-900 dark:text-white">Gross Profit (A - B)</span>
                                <span className="text-emerald-600 text-sm">{formatCurrency(statement.grossProfitAB?.amount ?? 0)}</span>
                            </div>

                            {/* Section 3: Other Income */}
                            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 flex justify-between items-center font-bold">
                                <span>Other Income</span>
                                <span className="font-black text-slate-900 dark:text-white">{formatCurrency(statement.otherIncome?.amount ?? 0)}</span>
                            </div>

                            {/* Section 4: Other Expenses */}
                            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 flex justify-between items-center font-bold">
                                <span>Other Expenses</span>
                                <span className="font-black text-slate-900 dark:text-white">{formatCurrency(statement.otherExpenses?.amount ?? 0)}</span>
                            </div>

                            {/* Final Net Profit / (Loss) Highlight Bar matching Image 3 */}
                            <div
                                className="p-4 rounded-xl theme-gradient-bg font-black flex justify-between items-center shadow-md text-sm"
                            >
                                <span>Net Profit / (Loss)</span>
                                <span className="text-base">{formatCurrency(statement.netProfitLoss?.amount ?? 0)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2B. RIGHT: Charts & Insights (5.5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                    {/* Income vs Expenses Bar Chart */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">Income vs Expenses</h4>
                            <div className="flex items-center gap-3 text-[10px] font-bold">
                                <span className="flex items-center gap-1 theme-text"><span className="w-2 h-2 rounded-full theme-dot"></span> Income</span>
                                <span className="flex items-center gap-1 text-sky-400"><span className="w-2 h-2 rounded-full bg-sky-400"></span> Expenses</span>
                            </div>
                        </div>
                        <div className="h-44">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#ffffff10' : '#0000000d'} />
                                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: isDark ? '#1a1f2e' : '#fff', borderRadius: '12px', border: 'none' }}
                                        formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                                    />
                                    <Bar dataKey="income" fill={primaryColor} radius={[4, 4, 0, 0]} maxBarSize={16} />
                                    <Bar dataKey="expenses" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={16} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Expense Breakdown Donut */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                        <div className="pb-2 border-b border-slate-100 dark:border-white/5">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">Expense Breakdown ({formatCurrency(topCards.totalExpenses?.amount ?? 0)})</h4>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-1">
                            <div className="relative w-32 h-32 shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={expenseBreakdown} dataKey="amount" nameKey="name" innerRadius={35} outerRadius={55} paddingAngle={3}>
                                            {expenseBreakdown.map((e, idx) => (
                                                <Cell key={idx} fill={e.color || CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-[11px] font-black text-slate-900 dark:text-white">
                                        {formatCurrency(topCards.totalExpenses?.amount ?? 0)}
                                    </span>
                                    <span className="text-[9px] font-bold text-slate-400">Total</span>
                                </div>
                            </div>
                            <div className="flex-1 space-y-1 text-[11px] max-h-36 overflow-y-auto pr-1">
                                {expenseBreakdown.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center">
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color || CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}></span>
                                            <span className="font-bold text-slate-600 dark:text-slate-300 truncate max-w-[80px]">{item.name}</span>
                                            <span className="text-[10px] text-slate-400">{item.percentage}%</span>
                                        </div>
                                        <span className="font-black text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Key Insights Box matching Image 3 */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>Key Insights</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                                <div className="text-[10px] text-slate-400 font-bold">Net Profit Margin</div>
                                <div className="text-sm font-black theme-text mt-0.5">{keyInsights.netProfitMargin?.value || '0%'}</div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                                <div className="text-[10px] text-slate-400 font-bold">Gross Profit</div>
                                <div className="text-sm font-black text-emerald-600 mt-0.5">{formatCurrency(keyInsights.grossProfit?.amount ?? 0)}</div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                                <div className="text-[10px] text-slate-400 font-bold">Total Expenses</div>
                                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{formatCurrency(keyInsights.totalExpenses?.amount ?? 0)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfitLossTab;
