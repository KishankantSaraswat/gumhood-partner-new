import React, { useState, useEffect, useCallback } from 'react';
import {
    Building2, Scale, Layers, TrendingUp, Calendar,
    Printer, Download, RefreshCw, CheckCircle2, ChevronRight,
    PieChart as PieIcon, BarChart3, AlertCircle, Info, Sparkles
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    Tooltip, PieChart, Pie, Cell, CartesianGrid
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import { financialService } from '../financial.service';

/**
 * Tab 7: Balance Sheet (Statement of Financial Position)
 * Strictly matching the user design (Image 4):
 * - Top 5 KPI Cards: Total Assets, Total Liabilities, Total Equity, Total Liabilities & Equity, Balance Status
 * - Date Picker & Action buttons (Generate, Print, Export)
 * - Two main columns:
 *   Left/Center Statement tables: Assets breakdown vs Liabilities & Equity breakdown
 *   Right Column: Financial Composition Donut, Assets vs Liabilities & Equity 6M Chart, Key Insights
 * - Bottom verification banner (Assets = Liabilities + Equity)
 */
export const BalanceSheetTab = ({ gymId }) => {
    const { isDark, currentThemeConfig } = useTheme();
    const primaryColor = currentThemeConfig?.primary || '#f59e0b';

    const [asOfDate, setAsOfDate] = useState(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchBalanceSheet = useCallback(async () => {
        setLoading(true);
        try {
            const res = await financialService.getBalanceSheet({ asOfDate, gymId });
            setData(res.data || res);
        } catch (err) {
            console.warn('Failed to load Balance Sheet:', err);
        } finally {
            setLoading(false);
        }
    }, [asOfDate, gymId]);

    useEffect(() => {
        fetchBalanceSheet();
    }, [fetchBalanceSheet]);

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    // Top Cards
    const topCards = data?.topCards || {};
    const totalAssetsVal = topCards.totalAssets?.amount ?? (data?.assets?.totalAssets?.amount ?? data?.assets?.totalAssets ?? 0);
    const totalLiabilitiesVal = topCards.totalLiabilities?.amount ?? (data?.liabilitiesAndEquity?.liabilities?.totalLiabilities?.amount ?? data?.liabilitiesAndEquity?.liabilities?.totalLiabilities ?? data?.liabilities?.totalLiabilities ?? 0);
    const totalEquityVal = topCards.totalEquity?.amount ?? (data?.liabilitiesAndEquity?.equity?.totalEquity?.amount ?? data?.liabilitiesAndEquity?.equity?.totalEquity ?? data?.equity?.totalEquity ?? 0);
    const totalLiabEquityVal = topCards.totalLiabilitiesAndEquity?.amount ?? (data?.liabilitiesAndEquity?.totalLiabilitiesAndEquity?.amount ?? data?.totalLiabilitiesAndEquity ?? (totalLiabilitiesVal + totalEquityVal));
    const isBalanced = topCards.balanceStatus?.isBalanced ?? data?.verificationBanner?.isBalanced ?? (totalAssetsVal === totalLiabEquityVal);

    // Assets Breakdown (supports data.assets.currentAssets.items or data.assets.currentAssets array)
    const assetsData = data?.assets || {};
    const currentAssetsList = Array.isArray(assetsData.currentAssets?.items)
        ? assetsData.currentAssets.items
        : (Array.isArray(assetsData.currentAssets) ? assetsData.currentAssets : []);
    const totalCurrentAssets = assetsData.currentAssets?.subtotal ?? assetsData.totalCurrentAssets ?? currentAssetsList.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);

    const nonCurrentAssetsList = Array.isArray(assetsData.nonCurrentAssets?.items)
        ? assetsData.nonCurrentAssets.items
        : (Array.isArray(assetsData.nonCurrentAssets) ? assetsData.nonCurrentAssets : []);
    const totalNonCurrentAssets = assetsData.nonCurrentAssets?.subtotal ?? assetsData.totalNonCurrentAssets ?? nonCurrentAssetsList.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
    const finalAssetsTotal = assetsData.totalAssets?.amount ?? assetsData.totalAssets ?? totalAssetsVal ?? (totalCurrentAssets + totalNonCurrentAssets);

    // Liabilities Breakdown (supports data.liabilitiesAndEquity.liabilities or data.liabilities)
    const liabRoot = data?.liabilitiesAndEquity?.liabilities || data?.liabilities || {};
    const currentLiabList = Array.isArray(liabRoot.currentLiabilities?.items)
        ? liabRoot.currentLiabilities.items
        : (Array.isArray(liabRoot.currentLiabilities) ? liabRoot.currentLiabilities : []);
    const totalCurrentLiab = liabRoot.currentLiabilities?.subtotal ?? liabRoot.totalCurrentLiabilities ?? currentLiabList.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);

    const nonCurrentLiabList = Array.isArray(liabRoot.nonCurrentLiabilities?.items)
        ? liabRoot.nonCurrentLiabilities.items
        : (Array.isArray(liabRoot.nonCurrentLiabilities) ? liabRoot.nonCurrentLiabilities : []);
    const totalNonCurrentLiab = liabRoot.nonCurrentLiabilities?.subtotal ?? liabRoot.totalNonCurrentLiabilities ?? nonCurrentLiabList.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
    const finalLiabTotal = liabRoot.totalLiabilities?.amount ?? liabRoot.totalLiabilities ?? totalLiabilitiesVal ?? (totalCurrentLiab + totalNonCurrentLiab);

    // Equity Breakdown (supports data.liabilitiesAndEquity.equity or data.equity)
    const equityRoot = data?.liabilitiesAndEquity?.equity || data?.equity || {};
    const equityList = Array.isArray(equityRoot.items)
        ? equityRoot.items
        : (Array.isArray(equityRoot) ? equityRoot : []);
    const finalEquityTotal = equityRoot.totalEquity?.amount ?? equityRoot.totalEquity ?? totalEquityVal ?? equityList.reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
    const finalLiabAndEquityTotal = data?.liabilitiesAndEquity?.totalLiabilitiesAndEquity?.amount ?? data?.totalLiabilitiesAndEquity ?? totalLiabEquityVal ?? (finalLiabTotal + finalEquityTotal);

    // Charts & Insights
    const rawTrend = data?.trend || data?.assetsVsLiabilitiesTrend || [];
    const trendChartData = Array.isArray(rawTrend) ? rawTrend : [];

    // Financial Composition: map API objects if present
    const COMP_COLORS = {
        'Current Assets': primaryColor,
        'Non-Current Assets': '#38bdf8',
        'Total Liabilities': '#fb923c',
        'Total Equity': '#34d399',
        'Liabilities': '#fb923c',
        'Equity': '#34d399'
    };
    const rawSlices = Array.isArray(data?.financialComposition?.slices)
        ? data.financialComposition.slices
        : (Array.isArray(data?.financialComposition) ? data.financialComposition : []);
    const compositionData = rawSlices.map(c => ({
        name: c.name,
        value: Number(c.amount ?? c.value) || 0,
        percentage: c.percentage ?? 0,
        color: c.color || COMP_COLORS[c.name] || primaryColor
    }));

    const rawInsights = !Array.isArray(data?.keyInsights) && data?.keyInsights ? data.keyInsights : {};
    const insights = {
        workingCapital: rawInsights.workingCapital ?? (totalCurrentAssets - totalCurrentLiab),
        currentRatio: rawInsights.currentRatio ?? (totalCurrentLiab > 0 ? (totalCurrentAssets / totalCurrentLiab).toFixed(2) : '0.00'),
        debtToEquity: rawInsights.debtToEquity ?? (finalEquityTotal > 0 ? (finalLiabTotal / finalEquityTotal).toFixed(2) : '0.00')
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* 1. Top 5 Metric KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {/* 1. Total Assets */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl theme-badge border flex items-center justify-center">
                            <Building2 className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Assets</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(totalAssetsVal)}
                        </div>
                        <div className="text-[10px] font-bold theme-text flex items-center gap-1 mt-1">
                            <span>Current + Non-Current</span>
                        </div>
                    </div>
                </div>

                {/* 2. Total Liabilities */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Liabilities</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(totalLiabilitiesVal)}
                        </div>
                        <div className="text-[10px] font-bold text-rose-500 dark:text-rose-400 flex items-center gap-1 mt-1">
                            <span>Obligations & Payables</span>
                        </div>
                    </div>
                </div>

                {/* 3. Total Equity */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                            <Scale className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Equity</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(totalEquityVal)}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                            <span>Capital & Retained Earnings</span>
                        </div>
                    </div>
                </div>

                {/* 4. Total Liabilities & Equity */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-500/20">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Liab. & Equity</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            {formatCurrency(totalLiabEquityVal)}
                        </div>
                        <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1 mt-1">
                            <span>Must Equal Assets</span>
                        </div>
                    </div>
                </div>

                {/* 5. Balance Status */}
                <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Balance Status</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-base font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            {isBalanced ? 'Balanced' : 'Unbalanced'}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400 mt-1">
                            Assets = Liab. + Equity
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Header & Action Filter Bar */}
            <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        <span>Balance Sheet</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full theme-badge">
                            Statement of Financial Position
                        </span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        As of {asOfDate} • Double-entry balance sheet verification
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px] text-slate-400">As of Date:</span>
                        <input
                            type="date"
                            value={asOfDate}
                            onChange={(e) => setAsOfDate(e.target.value)}
                            className="bg-transparent border-none text-xs font-semibold focus:outline-none cursor-pointer"
                        />
                    </div>

                    <button
                        onClick={fetchBalanceSheet}
                        disabled={loading}
                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all hover:opacity-90 active:scale-95 cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        <span>Generate</span>
                    </button>

                    <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                        <Printer className="w-3.5 h-3.5 text-slate-500" />
                        <span>Print</span>
                    </button>

                    <button
                        onClick={() => alert('Exporting Balance Sheet statement as PDF/Excel...')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        <span>Export</span>
                    </button>
                </div>
            </div>

            {/* 3. Main Content: Left/Center Statement vs Right Sidebar Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left/Center Columns: Balance Sheet Statement (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                    {/* SECTION 1: ASSETS */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden">
                        <div className="p-3.5 theme-bg-soft border-b theme-border-soft flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 theme-text" />
                                <span className="text-xs font-black theme-text uppercase tracking-wider">
                                    Assets
                                </span>
                            </div>
                            <span className="text-xs font-black theme-text">
                                {formatCurrency(finalAssetsTotal)}
                            </span>
                        </div>

                        <div className="p-3.5 space-y-3">
                            {/* Current Assets */}
                            <div>
                                <div className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Current Assets
                                </div>
                                <div className="space-y-1.5">
                                    {currentAssetsList.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[11px] font-mono font-semibold text-slate-400">{item.code || ''}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold theme-text">
                                        <span>Total Current Assets</span>
                                        <span>{formatCurrency(totalCurrentAssets)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Non-Current Assets */}
                            <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                                <div className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Non-Current (Fixed) Assets
                                </div>
                                <div className="space-y-1.5">
                                    {nonCurrentAssetsList.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[11px] font-mono font-semibold text-slate-400">{item.code || ''}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold theme-text">
                                        <span>Total Non-Current Assets</span>
                                        <span>{formatCurrency(totalNonCurrentAssets)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Total Assets Summary Banner */}
                        <div className="p-3 theme-gradient-bg flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider">Total Assets (A)</span>
                            <span className="text-sm font-black tracking-tight">{formatCurrency(finalAssetsTotal)}</span>
                        </div>
                    </div>

                    {/* SECTION 2: LIABILITIES & EQUITY */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden">
                        <div className="p-3.5 bg-rose-500/10 dark:bg-rose-500/20 border-b border-rose-500/20 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Scale className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                                <span className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase tracking-wider">
                                    Liabilities & Equity
                                </span>
                            </div>
                            <span className="text-xs font-black text-rose-600 dark:text-rose-400">
                                {formatCurrency(finalLiabAndEquityTotal)}
                            </span>
                        </div>

                        <div className="p-3.5 space-y-3">
                            {/* Current Liabilities */}
                            <div>
                                <div className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Current Liabilities
                                </div>
                                <div className="space-y-1.5">
                                    {currentLiabList.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[11px] font-mono font-semibold text-slate-400">{item.code || ''}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold text-rose-500 dark:text-rose-400">
                                        <span>Total Current Liabilities</span>
                                        <span>{formatCurrency(totalCurrentLiab)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Non-Current Liabilities */}
                            <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                                <div className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Non-Current Liabilities
                                </div>
                                <div className="space-y-1.5">
                                    {nonCurrentLiabList.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[11px] font-mono font-semibold text-slate-400">{item.code || ''}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold text-rose-500 dark:text-rose-400">
                                        <span>Total Non-Current Liabilities</span>
                                        <span>{formatCurrency(totalNonCurrentLiab)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Equity */}
                            <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                                <div className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Equity
                                </div>
                                <div className="space-y-1.5">
                                    {equityList.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-1 text-xs border-b border-slate-100 dark:border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[11px] font-mono font-semibold text-slate-400">{item.code || ''}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                        <span>Total Equity</span>
                                        <span>{formatCurrency(finalEquityTotal)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Total Liabilities & Equity Summary Banner */}
                        <div className="p-3 theme-gradient-bg flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider">Total Liabilities & Equity (B)</span>
                            <span className="text-sm font-black tracking-tight">{formatCurrency(finalLiabAndEquityTotal)}</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Visual Charts & Insights (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                    {/* Financial Composition Donut */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h3 className="text-xs font-bold text-slate-900 dark:text-white">Financial Composition</h3>
                                <p className="text-[10px] text-slate-400">Balance sheet distribution</p>
                            </div>
                            <PieIcon className="w-3.5 h-3.5 text-slate-400" />
                        </div>

                        <div className="h-44 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={compositionData}
                                        innerRadius={45}
                                        outerRadius={68}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {compositionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color || primaryColor} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(val) => formatCurrency(val)}
                                        contentStyle={{
                                            backgroundColor: isDark ? '#1a1f2e' : '#ffffff',
                                            borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                                            borderRadius: '0.75rem',
                                            fontSize: '11px',
                                            fontWeight: 'bold'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-white/5">
                            {compositionData.map((c, i) => (
                                <div key={i} className="flex items-center justify-between text-[11px]">
                                    <div className="flex items-center gap-1.5 truncate">
                                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                                        <span className="text-slate-600 dark:text-slate-400 truncate">{c.name}</span>
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white">{c.percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Assets vs Liabilities Trend Bar Chart */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h3 className="text-xs font-bold text-slate-900 dark:text-white">Assets vs Liab. & Equity</h3>
                                <p className="text-[10px] text-slate-400">6-Month financial position trend</p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold">
                                <span className="flex items-center gap-1 theme-text">
                                    <span className="w-2 h-2 rounded-full theme-dot" /> Assets
                                </span>
                                <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
                                    <span className="w-2 h-2 rounded-full bg-sky-400" /> Liab. & Equity
                                </span>
                            </div>
                        </div>

                        <div className="h-44 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trendChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'} />
                                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                                    <Tooltip
                                        formatter={(val) => formatCurrency(val)}
                                        contentStyle={{
                                            backgroundColor: isDark ? '#1a1f2e' : '#ffffff',
                                            borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                                            borderRadius: '0.75rem',
                                            fontSize: '11px',
                                            fontWeight: 'bold'
                                        }}
                                    />
                                    <Bar dataKey="assets" fill={primaryColor} radius={[4, 4, 0, 0]} maxBarSize={16} />
                                    <Bar dataKey="liabilitiesEquity" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={16} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Key Financial Insights */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 theme-text" />
                            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Key Balance Sheet Ratios</h3>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                            <div className="p-2.5 rounded-xl theme-panel-tint border text-center">
                                <span className="text-[10px] font-bold text-slate-500 block truncate">Working Capital</span>
                                <span className="text-xs font-black theme-text mt-1 block">
                                    {formatCurrency(insights.workingCapital)}
                                </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-center">
                                <span className="text-[10px] font-bold text-slate-500 block truncate">Current Ratio</span>
                                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                                    {insights.currentRatio}:1
                                </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-sky-500/5 border border-sky-500/10 text-center">
                                <span className="text-[10px] font-bold text-slate-500 block truncate">Debt-to-Equity</span>
                                <span className="text-xs font-black text-sky-600 dark:text-sky-400 mt-1 block">
                                    {insights.debtToEquity}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Bottom Verification Banner (Assets = Liabilities + Equity) */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                isBalanced
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-900 dark:text-rose-300'
            }`}>
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isBalanced ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                    }`}>
                        <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-xs font-black">
                            {data?.verificationBanner?.title || data?.verificationBanner?.badge || (isBalanced
                                ? 'Balance Sheet is Balanced'
                                : 'Balance Sheet Discrepancy Detected')}
                        </div>
                        <div className="text-[11px] font-medium opacity-80 mt-0.5">
                            {data?.verificationBanner?.message || `Total Assets (${formatCurrency(finalAssetsTotal)}) equals Total Liabilities and Equity (${formatCurrency(finalLiabAndEquityTotal)}).`}
                        </div>
                    </div>
                </div>

                <div className="text-xs font-mono font-black px-3 py-1 rounded-xl bg-white/60 dark:bg-black/30 backdrop-blur-xs">
                    Difference: {formatCurrency(Math.abs(finalAssetsTotal - finalLiabAndEquityTotal))}
                </div>
            </div>
        </div>
    );
};

export default BalanceSheetTab;
