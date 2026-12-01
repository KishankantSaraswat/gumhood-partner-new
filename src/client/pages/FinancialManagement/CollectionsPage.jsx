import React from 'react';
import { 
    Wallet, CheckCircle2, XCircle, ArrowUpRight, 
    RefreshCw, Plus, Search, Download, Eye, Calendar, Clock,
    DollarSign, ChevronLeft, ChevronRight,
    Sparkles, AlertCircle
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
    PieChart, Pie, Cell
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import { useCollectionsLogic, COLLECTION_TABS, COLLECTION_PERIODS } from './collections.logic';
import RecordCollectionModal from './components/RecordCollectionModal';
import ReceiptViewModal from './components/ReceiptViewModal';

/**
 * Page 1: Collections Management & Analytics Dashboard
 */
export const CollectionsPage = ({ gym }) => {
    const { isDark, currentThemeConfig } = useTheme();
    const primaryColor = currentThemeConfig?.primary || '#f59e0b';

    const {
        activeTab,
        setActiveTab,
        period,
        setPeriod,
        memberFilter,
        setMemberFilter,
        planFilter,
        setPlanFilter,
        paymentModeFilter,
        setPaymentModeFilter,
        statusFilter,
        setStatusFilter,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage,
        pageSize,
        pageData,
        collections,
        totalCollectionsCount,
        totalPages,
        loading,
        error,
        selectedCollectionIds,
        toggleSelectAll,
        toggleSelectRow,

        // Modals
        showRecordModal,
        setShowRecordModal,
        selectedReceiptPreview,
        setSelectedReceiptPreview,
        showReceiptModal,
        setShowReceiptModal,

        // Actions
        handleExport,
        refetch
    } = useCollectionsLogic({ gym });

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const kpi = pageData?.kpiCards || {};
    const tabsCount = pageData?.tabs || {};
    const trendData = pageData?.collectionTrend || [];
    const modeData = pageData?.collectionsByPaymentMode || {};
    const summary = pageData?.collectionSummaryThisMonth || {};
    const settlement = pageData?.gatewaySettlement || {};

    return (
        <div className="space-y-2.5 animate-fade-in select-none pb-2">
            {/* ─── 1. Header & Controls ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/95 dark:bg-[#121622]/90 backdrop-blur-xl px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                <div>
                    <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        <span>Collections</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        Track and manage all payments received from members (cash, online and other modes).
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={refetch}
                        disabled={loading}
                        className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-2xs"
                        title="Refresh"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowRecordModal(true)}
                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl font-black text-xs active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Record Collection</span>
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
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {/* 1. Total Collections */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Collections</span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <Wallet className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.totalCollections?.value)}
                        </h3>
                        {kpi.totalCollections?.growth && (
                            <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                {kpi.totalCollections.growth}
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Online Collections */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Online Collections</span>
                        <div className="w-7 h-7 rounded-lg theme-badge border flex items-center justify-center shrink-0">
                            <Sparkles className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.onlineCollections?.value)}
                        </h3>
                        {kpi.onlineCollections?.percentage && (
                            <div className="text-[10px] font-bold theme-text mt-0.5">
                                {kpi.onlineCollections.percentage}
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Cash Collections */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Cash Collections</span>
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                            <DollarSign className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.cashCollections?.value)}
                        </h3>
                        {kpi.cashCollections?.percentage && (
                            <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                                {kpi.cashCollections.percentage}
                            </div>
                        )}
                    </div>
                </div>

                {/* 4. Today's Collections */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Today's Collections</span>
                        <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
                            <Calendar className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(kpi.todayCollections?.value)}
                        </h3>
                        {kpi.todayCollections?.transactionsCount !== undefined && (
                            <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                                {kpi.todayCollections.transactionsCount} transactions
                            </div>
                        )}
                    </div>
                </div>

                {/* 5. Successful Payments */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Successful Payments</span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.successfulPayments?.percentage || '0%'}
                        </h3>
                        {kpi.successfulPayments?.count && (
                            <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                                {kpi.successfulPayments.count}
                            </div>
                        )}
                    </div>
                </div>

                {/* 6. Failed Payments */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Failed Payments</span>
                        <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <XCircle className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                            {kpi.failedPayments?.percentage || '0%'}
                        </h3>
                        {kpi.failedPayments?.count && (
                            <div className="text-[10px] font-bold text-rose-500 mt-0.5">
                                {kpi.failedPayments.count}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── 3 & 4. Tabs Navigation + Filters Strip ─── */}
            <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2 overflow-x-auto gap-2">
                    <div className="flex items-center gap-1 shrink-0">
                        {COLLECTION_TABS.map((tab) => {
                            const count = tabsCount[tab.id] ?? (tab.id === 'all' ? totalCollectionsCount : 0);
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                                        isActive
                                            ? 'theme-gradient-bg shadow-sm'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                                        isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                    }`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Period dropdown */}
                        <select
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 focus:outline-none theme-focus-ring"
                        >
                            {(pageData?.filters?.periods || COLLECTION_PERIODS).map(p => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>

                        {/* Member Filter */}
                        <select
                            value={memberFilter}
                            onChange={(e) => setMemberFilter(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 focus:outline-none theme-focus-ring"
                        >
                            <option value="All Members">All Members</option>
                            {(pageData?.filters?.members || []).map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>

                        {/* Plans Filter */}
                        <select
                            value={planFilter}
                            onChange={(e) => setPlanFilter(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 focus:outline-none theme-focus-ring"
                        >
                            <option value="All Plans">All Plans</option>
                            {(pageData?.filters?.plans || []).map(p => (
                                <option key={p.id} value={p.name}>{p.name}</option>
                            ))}
                        </select>

                        {/* Payment Mode Filter */}
                        <select
                            value={paymentModeFilter}
                            onChange={(e) => setPaymentModeFilter(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 focus:outline-none theme-focus-ring"
                        >
                            <option value="All Payment Modes">All Payment Modes</option>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                        </select>

                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 focus:outline-none theme-focus-ring"
                        >
                            <option value="All Status">All Status</option>
                            <option value="Success">Success</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                        </select>
                    </div>

                    {/* Search Bar */}
                    <div className="relative flex-1 sm:w-64 max-w-xs">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search receipt no., member..."
                            className="w-full pl-8 pr-3 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none theme-focus-ring"
                        />
                    </div>
                </div>
            </div>

            {/* ─── 5. Charts & Analytics Row (Trend & Payment Mode Donut) ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
                {/* 5A. Collection Trend Recharts Bar Chart (7 cols) */}
                <div className="lg:col-span-7 bg-white dark:bg-[#121622] rounded-2xl p-3.5 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-black text-slate-900 dark:text-white">Collection Trend</h3>
                            <p className="text-[11px] text-slate-400">Online vs cash collections for selected period</p>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold">
                            <span className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full theme-dot"></span> Online
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Cash
                            </span>
                        </div>
                    </div>

                    <div className="pt-2.5 h-44 w-full">
                        {trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.06)' : '#e2e8f0'} />
                                    <XAxis dataKey="date" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                                    <Tooltip
                                        cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)' }}
                                        contentStyle={{
                                            backgroundColor: isDark ? '#0f172a' : '#ffffff',
                                            borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#cbd5e1',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: 700
                                        }}
                                        formatter={(value, name) => [formatCurrency(value), name === 'online' ? 'Online' : 'Cash']}
                                    />
                                    <Bar dataKey="online" name="online" stackId="coll" fill={primaryColor} radius={[0, 0, 4, 4]} maxBarSize={32} />
                                    <Bar dataKey="cash" name="cash" stackId="coll" fill="#38bdf8" radius={[6, 6, 0, 0]} maxBarSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                                No collection trend data available for this timeframe
                            </div>
                        )}
                    </div>
                </div>

                {/* 5B. Collections by Payment Mode Donut (5 cols) */}
                <div className="lg:col-span-5 bg-white dark:bg-[#121622] rounded-2xl p-3.5 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="pb-2 border-b border-slate-100 dark:border-white/5">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">Collections by Payment Mode</h3>
                        <p className="text-[11px] text-slate-400">Total collected amount distributed by channel</p>
                    </div>

                    {(() => {
                        const modeSlices = [
                            { name: 'UPI', value: Number(modeData.upi?.amount ?? 0), pct: modeData.upi?.percentage ?? 0, color: primaryColor },
                            { name: 'Card', value: Number(modeData.card?.amount ?? 0), pct: modeData.card?.percentage ?? 0, color: '#38bdf8' },
                            { name: 'Cash', value: Number(modeData.cash?.amount ?? 0), pct: modeData.cash?.percentage ?? 0, color: '#10b981' },
                            ...(Number(modeData.otherOnline?.amount ?? 0) > 0
                                ? [{ name: 'Other Online', value: Number(modeData.otherOnline.amount), pct: modeData.otherOnline.percentage ?? 0, color: '#64748b' }]
                                : [])
                        ];
                        const chartSlices = modeSlices.filter(s => s.value > 0);
                        return (
                            <div className="py-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                                    {chartSlices.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={chartSlices}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={38}
                                                    outerRadius={56}
                                                    paddingAngle={chartSlices.length > 1 ? 3 : 0}
                                                    stroke="none"
                                                >
                                                    {chartSlices.map((entry) => (
                                                        <Cell key={entry.name} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: isDark ? '#0f172a' : '#ffffff',
                                                        borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#cbd5e1',
                                                        borderRadius: '10px',
                                                        fontSize: '11px',
                                                        fontWeight: 700
                                                    }}
                                                    formatter={(value, name) => [formatCurrency(value), name]}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="w-28 h-28 rounded-full border-8 border-slate-100 dark:border-white/5" />
                                    )}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                                        <span className="text-xs font-black text-slate-900 dark:text-white">
                                            {formatCurrency(modeData.total ?? kpi.totalCollections?.value ?? 0)}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-400">Total</span>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-1.5 text-xs w-full">
                                    {modeSlices.map((slice) => (
                                        <div key={slice.name} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`w-2.5 h-2.5 rounded-full ${
                                                        slice.name === 'UPI'
                                                            ? 'theme-dot'
                                                            : slice.name === 'Card'
                                                                ? 'bg-sky-400'
                                                                : slice.name === 'Cash'
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-slate-500'
                                                    }`}
                                                />
                                                <span className="font-bold text-slate-600 dark:text-slate-300">
                                                    {slice.name} ({slice.pct}%)
                                                </span>
                                            </div>
                                            <span className="font-black text-slate-900 dark:text-white">
                                                {formatCurrency(slice.value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })()}
                </div>
            </div>

            {/* ─── 6. Main Grid: Collections Table (8 cols) & Side Summaries (4 cols) ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
                {/* 6A. Collections Table Listing (8 cols) */}
                <div className="lg:col-span-8 bg-white dark:bg-[#121622] rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white">Collection Transactions</h3>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black theme-badge border">
                                    {totalCollectionsCount} entries
                                </span>
                            </div>
                            <button
                                onClick={() => setActiveTab('all')}
                                className="text-xs font-bold theme-text hover:underline flex items-center gap-1 cursor-pointer"
                            >
                                <span>View All Transactions</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2 px-3">#</th>
                                        <th className="py-2 px-2">Receipt No.</th>
                                        <th className="py-2 px-2">Member</th>
                                        <th className="py-2 px-2">Plan / Item</th>
                                        <th className="py-2 px-2 text-right">Amount</th>
                                        <th className="py-2 px-2 text-center">Payment Mode</th>
                                        <th className="py-2 px-2">Transaction ID</th>
                                        <th className="py-2 px-2">Date & Time</th>
                                        <th className="py-2 px-2 text-center">Status</th>
                                        <th className="py-2 px-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={10} className="py-12 text-center text-slate-400">
                                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                                <span className="font-bold">Loading collection transactions...</span>
                                            </td>
                                        </tr>
                                    ) : collections.length > 0 ? (
                                        collections.map((item, idx) => {
                                            const isSelected = selectedCollectionIds.has(item.id);
                                            const memberInitial = (item.member?.avatar || item.member?.name || 'M').charAt(0).toUpperCase();
                                            const isSuccess = (item.status || 'Success').toLowerCase() === 'success';

                                            return (
                                                <tr key={item.id || idx} className={`hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors ${isSelected ? 'theme-bg-soft' : ''}`}>
                                                    <td className="py-2 px-3 font-bold text-slate-400">
                                                        {item.index || idx + 1}
                                                    </td>
                                                    <td className="py-2 px-2">
                                                        <span
                                                            onClick={() => {
                                                                setSelectedReceiptPreview(item);
                                                                setShowReceiptModal(true);
                                                            }}
                                                            className="font-black theme-text hover:underline cursor-pointer"
                                                        >
                                                            {item.receiptNo}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-2">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 rounded-full theme-badge font-bold flex items-center justify-center text-[10px] shrink-0 border">
                                                                {memberInitial}
                                                            </div>
                                                            <div>
                                                                <div className="font-extrabold text-slate-900 dark:text-white leading-tight">{item.member?.name || 'Member'}</div>
                                                                <div className="text-[10px] text-slate-400 font-medium">{item.member?.code || item.member?.phone}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-2 px-2 font-bold text-slate-700 dark:text-slate-300 truncate max-w-[150px]">
                                                        {item.planOrItem}
                                                    </td>
                                                    <td className="py-2 px-2 text-right font-black text-slate-900 dark:text-white">
                                                        {formatCurrency(item.amount)}
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black theme-badge border uppercase">
                                                            {item.paymentMode}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-2 font-mono text-[10px] text-slate-500 truncate max-w-[100px]">
                                                        {item.transactionId || '—'}
                                                    </td>
                                                    <td className="py-2 px-2 text-slate-500 text-[11px] whitespace-nowrap">
                                                        {item.dateTime}
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                                            isSuccess
                                                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                                        }`}>
                                                            {item.status || 'Success'}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-3 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedReceiptPreview(item);
                                                                setShowReceiptModal(true);
                                                            }}
                                                            className="p-1 rounded-lg text-slate-400 theme-hover-soft transition-colors"
                                                            title="View Receipt"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={10} className="py-12 text-center text-slate-400">
                                                <Wallet className="w-8 h-8 mx-auto mb-1 opacity-50" />
                                                <span className="font-bold">No collections recorded for this filter</span>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination Strip */}
                    <div className="px-3.5 py-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
                        <span>Showing 1–{Math.min(pageSize, collections.length)} of {totalCollectionsCount} collections</span>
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

                {/* 6B. Right Column (4 cols): Summary Box, Gateway Settlement, Quick Actions */}
                <div className="lg:col-span-4 space-y-2.5">
                    {/* Collection Summary This Month */}
                    <div className="bg-white dark:bg-[#121622] rounded-2xl p-3.5 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-white/5">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                                Collection Summary <span className="text-slate-400 capitalize">({period.replace('_', ' ')})</span>
                            </h4>
                        </div>

                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span>Total Collections</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(summary.totalCollections ?? kpi.totalCollections?.value ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span>Cash Collections</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(summary.cashCollections ?? kpi.cashCollections?.value ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span>Online Collections</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(summary.onlineCollections ?? kpi.onlineCollections?.value ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span>Refunds (-)</span>
                                <span className="font-black text-rose-500">
                                    {formatCurrency(summary.refunds ?? 0)}
                                </span>
                            </div>
                            <div className="pt-1.5 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
                                <span className="font-black theme-text">Net Collections</span>
                                <span className="text-base font-black theme-text">
                                    {formatCurrency(summary.netCollections ?? 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Gateway Settlement */}
                    <div className="bg-white dark:bg-[#121622] rounded-2xl p-3.5 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-white/5">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                                Gateway Settlement
                            </h4>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                        </div>

                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Total Settled
                                </span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(settlement.totalSettled ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span className="flex items-center gap-1.5">
                                    <Clock className="w-3 h-3 text-amber-500" /> Pending Settlement
                                </span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(settlement.pendingSettlement ?? 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                                <span>Gateway Fees</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    {formatCurrency(settlement.gatewayFees ?? 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions Panel */}
                    <div className="bg-white dark:bg-[#121622] rounded-2xl p-3.5 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider pb-1.5 border-b border-slate-100 dark:border-white/5">
                            Quick Actions
                        </h4>

                        <div className="space-y-1.5 text-xs">
                            <button
                                onClick={() => setShowRecordModal(true)}
                                className="w-full flex items-center justify-between px-3 py-2 rounded-xl theme-panel-tint border theme-text font-bold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Plus className="w-3.5 h-3.5" /> Reconcile Collections
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={() => handleExport('pdf')}
                                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-bold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-3.5 h-3.5 theme-text" /> Download Collection Report (PDF)
                                </span>
                                <Download className="w-3 h-3 text-slate-400" />
                            </button>

                            <button
                                onClick={() => handleExport('excel')}
                                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-bold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-3.5 h-3.5 text-emerald-600" /> Export to Excel (.xlsx)
                                </span>
                                <Download className="w-3 h-3 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 7. Modals ─── */}
            <RecordCollectionModal
                isOpen={showRecordModal}
                onClose={() => setShowRecordModal(false)}
                onSuccess={() => refetch()}
                gym={gym}
            />

            <ReceiptViewModal
                isOpen={showReceiptModal}
                receipt={selectedReceiptPreview}
                onClose={() => {
                    setShowReceiptModal(false);
                    setSelectedReceiptPreview(null);
                }}
                gym={gym}
            />
        </div>
    );
};

export default CollectionsPage;

