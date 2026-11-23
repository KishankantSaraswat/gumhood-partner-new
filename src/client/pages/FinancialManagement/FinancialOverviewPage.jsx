import React from 'react';
import {
    Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownLeft,
    DollarSign, Building2, CreditCard, Calendar, ChevronDown, 
    Receipt, FileText, CheckCircle2, Clock, RefreshCw, 
    Landmark, CircleDollarSign, AlertCircle, ArrowRight, ShieldCheck,
    Coins, PieChart as PieIcon, BarChart2, Inbox, Activity, ArrowUp
} from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import {
    useFinancialOverviewLogic,
    TIMEFRAMES,
    TRANSACTION_FILTER_TABS
} from './financialOverview.logic';

export const FinancialOverviewPage = ({ gym, onNavigate }) => {
    const { isDark, currentThemeConfig } = useTheme();
    const {
        timeframe,
        setTimeframe,
        data,
        trendData,
        loading,
        error,
        transactionFilter,
        setTransactionFilter,
        filteredTransactions,
        refetch
    } = useFinancialOverviewLogic({ gym });

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        const num = Number(val);
        return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const kpi = data?.kpiCards || {};
    const modeData = data?.collectionsByPaymentMode || {};
    const memberData = data?.membershipCollections || {};
    const summary = data?.keyFinancialSummary || {};
    const balances = data?.accountBalances || {};
    const incomeExpenseList = Array.isArray(data?.incomeVsExpenses) ? data.incomeVsExpenses : [];
    const upcomingRenewals = Array.isArray(data?.upcomingRenewals) ? data.upcomingRenewals : [];
    const branchBreakdown = Array.isArray(data?.branchBreakdown) ? data.branchBreakdown : [];

    // Dynamic Primary & Accent colors from current theme
    const primaryColor = currentThemeConfig?.primary || '#f59e0b';
    const gradientFrom = currentThemeConfig?.gradientFrom || primaryColor;
    const gradientTo = currentThemeConfig?.gradientTo || primaryColor;

    // Donut 1: Collections by Payment Mode
    const paymentModeChartData = [
        { name: 'Online', value: Number(modeData.online?.amount || 0), color: '#38bdf8', pct: modeData.online?.percentage ?? 0 },
        { name: 'Cash', value: Number(modeData.cash?.amount || 0), color: primaryColor, pct: modeData.cash?.percentage ?? 0 }
    ].filter(item => item.value > 0);

    // Donut 2: Membership Collections (New vs Renewals)
    const membershipChartData = [
        { name: 'New Membership', value: Number(memberData.newMembership?.amount || 0), color: '#10b981', pct: memberData.newMembership?.percentage ?? 0 },
        { name: 'Renewals', value: Number(memberData.renewals?.amount || 0), color: primaryColor, pct: memberData.renewals?.percentage ?? 0 }
    ].filter(item => item.value > 0);

    return (
        <div className="space-y-4 animate-fade-in select-none pb-12">
            {/* ─── 1. Header Toolbar & Context Filters ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-xl px-4 py-3 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            Financial Overview
                        </h1>
                        <span 
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider border flex items-center gap-1.5"
                            style={{
                                background: `${primaryColor}15`,
                                color: primaryColor,
                                borderColor: `${primaryColor}30`
                            }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: primaryColor }} />
                            Live
                        </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        Complete financial health, collections, expenses and profit for your gym.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Timeframe Pill Switcher */}
                    <div className="flex items-center p-1 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-2xs">
                        {TIMEFRAMES.map((tf) => {
                            const isActive = timeframe === tf.id;
                            return (
                                <button
                                    key={tf.id}
                                    type="button"
                                    onClick={() => setTimeframe(tf.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer select-none ${
                                        isActive
                                            ? 'text-white shadow-xs font-black'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                    style={isActive ? {
                                        background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
                                        boxShadow: `0 2px 8px ${currentThemeConfig?.ringColor || primaryColor + '40'}`
                                    } : undefined}
                                >
                                    {tf.label}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={refetch}
                        disabled={loading}
                        className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 transition-all cursor-pointer shadow-2xs active:scale-95"
                        title="Refresh Financial Data"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} style={{ color: loading ? primaryColor : undefined }} />
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* ─── 2. Top Metric KPI Strip (7 Cards) ─── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
                {/* 1. Total Collections */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Collections</span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <Wallet className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.totalCollections?.value ?? 0)}
                        </h3>
                        {kpi.totalCollections?.growth ? (
                            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                <span>{kpi.totalCollections.growth}</span>
                            </div>
                        ) : (
                            <div className="text-[10px] font-bold text-slate-400 mt-1">Gross Inflow</div>
                        )}
                    </div>
                </div>

                {/* 2. Earned Revenue */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Earned Revenue</span>
                        <div 
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border"
                            style={{
                                background: `${primaryColor}15`,
                                color: primaryColor,
                                borderColor: `${primaryColor}30`
                            }}
                        >
                            <Coins className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.earnedRevenue?.value ?? 0)}
                        </h3>
                        {kpi.earnedRevenue?.growth ? (
                            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                <span>{kpi.earnedRevenue.growth}</span>
                            </div>
                        ) : (
                            <div className="text-[10px] font-bold text-slate-400 mt-1">Realized Revenue</div>
                        )}
                    </div>
                </div>

                {/* 3. Total Expenses */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Expenses</span>
                        <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
                            <BarChart2 className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.totalExpenses?.value ?? 0)}
                        </h3>
                        {kpi.totalExpenses?.growth ? (
                            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-rose-500">
                                <span>{kpi.totalExpenses.growth}</span>
                            </div>
                        ) : (
                            <div className="text-[10px] font-bold text-slate-400 mt-1">Total Outflow</div>
                        )}
                    </div>
                </div>

                {/* 4. Net Profit */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Net Profit</span>
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                            <TrendingUp className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.netProfit?.value ?? 0)}
                        </h3>
                        {kpi.netProfit?.growth ? (
                            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                <span>{kpi.netProfit.growth}</span>
                            </div>
                        ) : (
                            <div className="text-[10px] font-bold text-slate-400 mt-1">Income - Expenses</div>
                        )}
                    </div>
                </div>

                {/* 5. Outstanding Dues */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Outstanding Dues</span>
                        <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <AlertCircle className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.outstandingDues?.value ?? 0)}
                        </h3>
                        <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-rose-500">
                            <span>{kpi.outstandingDues?.dueInvoicesCount !== undefined ? `${kpi.outstandingDues.dueInvoicesCount} Invoices` : 'Pending Dues'}</span>
                        </div>
                    </div>
                </div>

                {/* 6. Cash in Hand */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Cash in Hand</span>
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20">
                            <Landmark className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.cashInHand?.value ?? 0)}
                        </h3>
                        <div className="text-[10px] font-bold text-slate-400 mt-1">Available at Desk</div>
                    </div>
                </div>

                {/* 7. Bank Balance */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Bank Balance</span>
                        <div className="w-7 h-7 rounded-lg theme-badge flex items-center justify-center shrink-0 border">
                            <CreditCard className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.bankBalance?.value ?? 0)}
                        </h3>
                        <div className="text-[10px] font-bold text-slate-400 mt-1">Operating Balance</div>
                    </div>
                </div>
            </div>

            {/* ─── 3. Analytics Charts Grid ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                {/* 3A. Income vs Expenses (Bar Chart) - 6 cols */}
                <div className="lg:col-span-6 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Income vs Expenses</h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Monthly trend of earned revenue and expenses</p>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-bold">
                                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: primaryColor }} /> Revenue (Earned)
                                </span>
                                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Expenses
                                </span>
                            </div>
                        </div>

                        <div className="h-[210px] w-full mt-3">
                            {incomeExpenseList.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={incomeExpenseList} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff0a' : '#f1f5f9'} vertical={false} />
                                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                                        <YAxis 
                                            stroke="#94a3b8" 
                                            fontSize={11} 
                                            tickLine={false} 
                                            axisLine={false} 
                                            tickFormatter={(v) => `₹${v >= 100000 ? (v / 100000).toFixed(1) + 'L' : v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} 
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: isDark ? '#121622' : '#ffffff',
                                                borderRadius: '12px',
                                                border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0',
                                                fontSize: '11px',
                                                fontWeight: 'bold',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                            }}
                                            formatter={(val) => formatCurrency(val)}
                                        />
                                        <Bar dataKey="revenue" fill={primaryColor} radius={[4, 4, 0, 0]} maxBarSize={30} />
                                        <Bar dataKey="expenses" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Inbox className="w-6 h-6 mb-1 opacity-50" />
                                    <span className="text-xs font-semibold">No income vs expense data recorded</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 3B. Collections by Payment Mode (Donut Chart) - 3 cols */}
                <div className="lg:col-span-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Collections by Payment Mode</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Online vs counter cash collections</p>

                        <div className="relative h-[150px] w-full flex items-center justify-center mt-1">
                            {paymentModeChartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={paymentModeChartData}
                                            innerRadius={46}
                                            outerRadius={65}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {paymentModeChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Inbox className="w-6 h-6 mb-1 opacity-50" />
                                    <span className="text-xs font-semibold">No mode data</span>
                                </div>
                            )}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-xs font-black text-slate-900 dark:text-white">
                                    {formatCurrency(modeData.total ?? 0)}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 tracking-wider">Total</span>
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="space-y-1.5 mt-2 pt-2.5 border-t border-slate-100 dark:border-white/5 text-xs">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" /> Online ({modeData.online?.percentage ?? 0}%)
                            </span>
                            <span className="font-black text-slate-900 dark:text-white text-[11px]">
                                {formatCurrency(modeData.online?.amount ?? 0)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                <span className="w-2 h-2 rounded-full theme-dot shrink-0" /> Cash ({modeData.cash?.percentage ?? 0}%)
                            </span>
                            <span className="font-black text-slate-900 dark:text-white text-[11px]">
                                {formatCurrency(modeData.cash?.amount ?? 0)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3C. Membership Collections (Donut Chart) - 3 cols */}
                <div className="lg:col-span-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Membership Collections</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">New sales vs renewals</p>

                        <div className="relative h-[150px] w-full flex items-center justify-center mt-1">
                            {membershipChartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={membershipChartData}
                                            innerRadius={46}
                                            outerRadius={65}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {membershipChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Inbox className="w-6 h-6 mb-1 opacity-50" />
                                    <span className="text-xs font-semibold">No collections</span>
                                </div>
                            )}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-xs font-black text-slate-900 dark:text-white">
                                    {formatCurrency(memberData.total ?? 0)}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 tracking-wider">Total</span>
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="space-y-1.5 mt-2 pt-2.5 border-t border-slate-100 dark:border-white/5 text-xs">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" /> New ({memberData.newMembership?.percentage ?? 0}%)
                            </span>
                            <span className="font-black text-slate-900 dark:text-white text-[11px]">
                                {formatCurrency(memberData.newMembership?.amount ?? 0)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold text-[11px]">
                                <span className="w-2 h-2 rounded-full theme-dot shrink-0" /> Renewals ({memberData.renewals?.percentage ?? 0}%)
                            </span>
                            <span className="font-black text-slate-900 dark:text-white text-[11px]">
                                {formatCurrency(memberData.renewals?.amount ?? 0)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 4. Trend, Summary & Balances Strip ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                {/* 4A. Revenue Trend & Profitability (Multi-Line Chart) - 6 cols */}
                <div className="lg:col-span-6 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Revenue Trend & Profitability</h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Collections, expenses and net profit trend</p>
                            </div>
                            <div className="flex items-center gap-2.5 text-[10px] font-bold">
                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: primaryColor }} /> Collections
                                </span>
                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Expenses
                                </span>
                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Profit
                                </span>
                            </div>
                        </div>

                        <div className="h-[230px] w-full mt-3">
                            {trendData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff0a' : '#f1f5f9'} vertical={false} />
                                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                                        <YAxis 
                                            stroke="#94a3b8" 
                                            fontSize={11} 
                                            tickLine={false} 
                                            axisLine={false} 
                                            tickFormatter={(v) => `₹${v >= 100000 ? (v / 100000).toFixed(1) + 'L' : v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} 
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: isDark ? '#121622' : '#ffffff',
                                                borderRadius: '12px',
                                                border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0',
                                                fontSize: '11px',
                                                fontWeight: 'bold',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                            }}
                                            formatter={(val) => formatCurrency(val)}
                                        />
                                        <Line type="monotone" dataKey="collections" stroke={primaryColor} strokeWidth={2.5} dot={{ r: 3 }} />
                                        <Line type="monotone" dataKey="expenses" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                                        <Line type="monotone" dataKey="netProfit" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Inbox className="w-6 h-6 mb-1 opacity-50" />
                                    <span className="text-xs font-semibold">No historical trends available</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4B. Key Financial Summary - 3 cols */}
                <div className="lg:col-span-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Key Financial Summary</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-3">Audited breakdown for this timeframe</p>

                        <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Total Invoiced
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(summary.totalInvoiced ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Total Collected
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(summary.totalCollected ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Outstanding Dues
                                </span>
                                <span className="font-black text-rose-500 text-[11px]">{formatCurrency(summary.outstandingDues ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                                    <RefreshCw className="w-3.5 h-3.5 theme-text shrink-0" /> Total Refunds
                                </span>
                                <span className="font-black text-slate-700 dark:text-slate-300 text-[11px]">{formatCurrency(summary.totalRefunds ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                                    <Receipt className="w-3.5 h-3.5 text-sky-500 shrink-0" /> Gateway Fees
                                </span>
                                <span className="font-black text-slate-700 dark:text-slate-300 text-[11px]">{formatCurrency(summary.gatewayFees ?? 0)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" /> Net Collections
                        </span>
                        <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(summary.netCollections ?? 0)}
                        </span>
                    </div>
                </div>

                {/* 4C. Account Balances - 3 cols */}
                <div className="lg:col-span-3 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Account Balances</h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Real-time ledger accounts</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('payment-history')}
                                className="text-xs font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                                style={{ color: primaryColor }}
                            >
                                <span>Manage Accounts</span>
                                <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-[11px]">
                                    <Landmark className="w-4 h-4 text-amber-500 shrink-0" /> Cash in Hand
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(balances.cashInHand ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-[11px]">
                                    <CreditCard className="w-4 h-4 text-sky-500 shrink-0" /> Bank Account
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(balances.bankAccount ?? 0)}</span>
                            </div>
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-[11px]">
                                    <Wallet className="w-4 h-4 theme-text shrink-0" /> Payment Gateway
                                </span>
                                <span className="font-black text-slate-900 dark:text-white text-[11px]">{formatCurrency(balances.paymentGatewayClearing ?? 0)}</span>
                            </div>
                        </div>
                    </div>

                    <div 
                        className="mt-3 p-3 rounded-xl border flex items-center justify-between"
                        style={{
                            background: `${primaryColor}10`,
                            borderColor: `${primaryColor}25`
                        }}
                    >
                        <span className="text-xs font-bold" style={{ color: primaryColor }}>Total Available Balance</span>
                        <span className="text-sm font-black" style={{ color: primaryColor }}>
                            {formatCurrency(balances.totalAvailableBalance ?? 0)}
                        </span>
                    </div>
                </div>
            </div>

            {/* ─── 5. Recent Transactions & Upcoming Renewals Strip ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                {/* 5A. Recent Transactions Table - 7 cols */}
                <div className="lg:col-span-7 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Recent Transactions</h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Activity from counter and online gateway</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onNavigate && onNavigate('payment-history')}
                            className="text-xs font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                            style={{ color: primaryColor }}
                        >
                            <span>View All Transactions</span>
                            <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>

                    {/* Transaction Filter Tabs */}
                    <div className="flex items-center gap-1.5 mb-3">
                        {TRANSACTION_FILTER_TABS.map((tab) => {
                            const active = transactionFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setTransactionFilter(tab.id)}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        active
                                            ? 'text-white shadow-xs font-black'
                                            : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                    style={active ? {
                                        background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`
                                    } : undefined}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    <th className="pb-2">Date & Time</th>
                                    <th className="pb-2">Type</th>
                                    <th className="pb-2">Details</th>
                                    <th className="pb-2 text-right">Amount</th>
                                    <th className="pb-2 text-center">Mode</th>
                                    <th className="pb-2 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filteredTransactions.length > 0 ? (
                                    filteredTransactions.map((txn, idx) => {
                                        const isCollection = txn.type === 'Collection';
                                        const isExpense = txn.type === 'Expense';
                                        const d = txn.date_time || txn.createdAt ? new Date(txn.date_time || txn.createdAt) : null;
                                        const dateStr = d ? d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-';
                                        const timeStr = d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

                                        return (
                                            <tr key={txn.id || `txn-${idx}`} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-2.5">
                                                    <div className="font-bold text-slate-800 dark:text-slate-200">{dateStr}</div>
                                                    {timeStr && <div className="text-[10px] text-slate-400">{timeStr}</div>}
                                                </td>
                                                <td className="py-2.5">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                                        isCollection
                                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                                            : isExpense
                                                                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                                    }`}>
                                                        {txn.type || 'Transaction'}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 font-bold text-slate-800 dark:text-slate-200">
                                                    {txn.details || txn.reason || '-'}
                                                </td>
                                                <td className={`py-2.5 text-right font-black ${
                                                    isCollection ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'
                                                }`}>
                                                    {formatCurrency(txn.amount)}
                                                </td>
                                                <td className="py-2.5 text-center text-slate-500 font-bold">{txn.mode || txn.paymentMode || '-'}</td>
                                                <td className="py-2.5 text-center">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                                        {txn.status || 'Success'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="py-8 text-center text-slate-400">
                                            <Inbox className="w-6 h-6 mx-auto mb-1 opacity-50" />
                                            <span className="text-xs font-semibold">No transactions recorded</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 5B. Upcoming Renewals Table - 5 cols */}
                <div className="lg:col-span-5 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Upcoming Renewals</h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Members nearing expiration</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onNavigate && onNavigate('active-members')}
                            className="text-xs font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                            style={{ color: primaryColor }}
                        >
                            <span>View All</span>
                            <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    <th className="pb-2">Member</th>
                                    <th className="pb-2">Plan</th>
                                    <th className="pb-2">Renewal Date</th>
                                    <th className="pb-2 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {upcomingRenewals.length > 0 ? (
                                    upcomingRenewals.map((item, idx) => {
                                        const initial = (item.member_name || 'M').charAt(0).toUpperCase();
                                        return (
                                            <tr key={item.id || `ren-${idx}`} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-2.5 flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-[11px] shrink-0">
                                                        {initial}
                                                    </div>
                                                    <span className="font-bold text-slate-800 dark:text-slate-200">{item.member_name || 'Unknown'}</span>
                                                </td>
                                                <td className="py-2.5 text-slate-600 dark:text-slate-400 font-medium">{item.plan_name || '-'}</td>
                                                <td className="py-2.5 text-slate-500 font-medium">
                                                    {item.renewal_date ? new Date(item.renewal_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                                                </td>
                                                <td className="py-2.5 text-right font-black text-slate-900 dark:text-white">
                                                    {formatCurrency(item.amount)}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-slate-400">
                                            <Inbox className="w-6 h-6 mx-auto mb-1 opacity-50" />
                                            <span className="text-xs font-semibold">No upcoming renewals</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ─── 6. Consolidated Multi-Branch Financial Comparison (Owner ALL Mode) ─── */}
            {branchBreakdown.length > 0 && (
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-4 h-4 theme-text" />
                                <span>Branch-Wise Financial Comparison</span>
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                Side-by-side revenue, dues, and expense performance across company branches
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    <th className="pb-2 pr-3">Branch</th>
                                    <th className="pb-2 text-right">Collections</th>
                                    <th className="pb-2 text-right">Cash / Online</th>
                                    <th className="pb-2 text-right">Invoiced</th>
                                    <th className="pb-2 text-right">Outstanding</th>
                                    <th className="pb-2 text-right">Expenses</th>
                                    <th className="pb-2 text-right">Net Position</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {branchBreakdown.map((br) => {
                                    const net = Number(br.collections || 0) - Number(br.expenses || 0);
                                    return (
                                        <tr key={br.branchId} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                            <td className="py-2.5 pr-3">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-bold text-slate-900 dark:text-white">{br.branchName}</span>
                                                    {br.isMainBranch && (
                                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                                            HQ
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-mono">{br.branchCode}</div>
                                            </td>
                                            <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                                {formatCurrency(br.collections)}
                                            </td>
                                            <td className="py-2.5 text-right text-slate-600 dark:text-slate-300 font-medium">
                                                {formatCurrency(br.cashCollections)} / {formatCurrency(br.onlineCollections)}
                                            </td>
                                            <td className="py-2.5 text-right font-semibold text-slate-800 dark:text-slate-200">
                                                {formatCurrency(br.invoiced)}
                                            </td>
                                            <td className="py-2.5 text-right font-semibold text-rose-500">
                                                {formatCurrency(br.outstandingDues)}
                                            </td>
                                            <td className="py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">
                                                {formatCurrency(br.expenses)}
                                            </td>
                                            <td className={`py-2.5 text-right font-black ${net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                                                {formatCurrency(net)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialOverviewPage;
