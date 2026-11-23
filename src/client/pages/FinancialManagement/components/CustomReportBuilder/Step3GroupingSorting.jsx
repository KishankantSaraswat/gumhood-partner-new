import React, { useState } from 'react';
import {
    Layers, ArrowUpDown, Sigma, Settings, Plus,
    Trash2, Eye, ChevronDown, ChevronRight,
    ArrowUp, ArrowDown, Calendar, Tag, User, Hash,
    Percent, TrendingUp, Maximize2, Table2
} from 'lucide-react';
import { formatCurrency } from './reportBuilder.constants';

export const Step3GroupingSorting = ({
    definitions,
    groupByList,
    setGroupByList,
    sortByList,
    setSortByList,
    summarizationMetrics,
    setSummarizationMetrics,
    additionalOptions,
    setAdditionalOptions,
    previewData
}) => {
    // Local expansion state for preview accordion
    const [expandedGroups, setExpandedGroups] = useState({});

    const toggleGroupPreview = (groupKey) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupKey]: !prev[groupKey]
        }));
    };

    // Grouping handlers (up to 3 levels)
    const addGroupBy = () => {
        if (groupByList.length >= 3) return;
        const availableOptions = (definitions?.groupingOptions || []).map(g => g.id);
        const existing = new Set(groupByList);
        const next = availableOptions.find(opt => !existing.has(opt)) || 'paymentStatus';
        setGroupByList(prev => [...prev, next]);
    };

    const updateGroupBy = (index, val) => {
        setGroupByList(prev => {
            const next = [...prev];
            next[index] = val;
            return next;
        });
    };

    const removeGroupBy = (index) => {
        if (groupByList.length <= 1) return;
        setGroupByList(prev => prev.filter((_, i) => i !== index));
    };

    // Sorting handlers
    const addSortBy = () => {
        const availableFields = (definitions?.sortingOptions?.fields || []).map(f => f.id);
        const existing = new Set(sortByList.map(s => s.field));
        const nextField = availableFields.find(f => !existing.has(f)) || 'totalAmount';
        setSortByList(prev => [...prev, { field: nextField, direction: 'DESC' }]);
    };

    const updateSortField = (index, field) => {
        setSortByList(prev => {
            const next = [...prev];
            next[index] = { ...next[index], field };
            return next;
        });
    };

    const updateSortDirection = (index, direction) => {
        setSortByList(prev => {
            const next = [...prev];
            next[index] = { ...next[index], direction };
            return next;
        });
    };

    const removeSortBy = (index) => {
        if (sortByList.length <= 1) return;
        setSortByList(prev => prev.filter((_, i) => i !== index));
    };

    // Summarization metric toggle
    const toggleMetric = (metricId) => {
        setSummarizationMetrics(prev => ({
            ...prev,
            [metricId]: !prev[metricId]
        }));
    };

    // Additional option switch toggle
    const toggleOption = (optId) => {
        setAdditionalOptions(prev => ({
            ...prev,
            [optId]: !prev[optId]
        }));
    };

    const groupedData = previewData?.groupedData || [];

    // Helper for group icon
    const getGroupIcon = (groupKey) => {
        if (groupKey === 'month') return <Calendar className="w-3.5 h-3.5 theme-text" />;
        if (groupKey === 'paymentStatus') return <Tag className="w-3.5 h-3.5 theme-text" />;
        return <Layers className="w-3.5 h-3.5 theme-text" />;
    };

    // Helper for sort icon
    const getSortIcon = (fieldKey) => {
        if (fieldKey === 'month' || fieldKey === 'date') return <Calendar className="w-3.5 h-3.5 theme-text" />;
        if (fieldKey === 'totalAmount' || fieldKey === 'netAmount') return <TrendingUp className="w-3.5 h-3.5 theme-text" />;
        return <Layers className="w-3.5 h-3.5 theme-text" />;
    };

    return (
        <div className="space-y-4 text-xs text-slate-800 dark:text-slate-200 animate-in fade-in duration-200">
            {/* 4 Cards Grid Layout (2x2) matching Screenshot 3 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Grouping Card (Top Left) */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 theme-text" />
                            <div>
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Grouping</h4>
                                <p className="text-[11px] text-slate-400">Group your report data to get a summarized view.</p>
                            </div>
                        </div>

                        {/* Multi-Level Grouping */}
                        <div className="space-y-2">
                            {groupByList.map((groupVal, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 w-20 shrink-0">
                                        Group By {idx + 1}
                                    </span>
                                    <div className="relative flex-1 flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs">
                                        <div className="w-5 h-5 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                                            {getGroupIcon(groupVal)}
                                        </div>
                                        <select
                                            value={groupVal}
                                            onChange={(e) => updateGroupBy(idx, e.target.value)}
                                            className="w-full bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none text-xs appearance-none cursor-pointer pr-5"
                                        >
                                            {definitions?.groupingOptions?.map((opt) => (
                                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeGroupBy(idx)}
                                        disabled={groupByList.length <= 1}
                                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg disabled:opacity-20 cursor-pointer transition-colors"
                                        title="Remove group"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-1">
                        <button
                            type="button"
                            onClick={addGroupBy}
                            disabled={groupByList.length >= 3}
                            className="px-3 py-1.5 rounded-xl border theme-border-soft bg-white dark:bg-[#121622] font-bold theme-text theme-hover-soft flex items-center gap-1.5 text-xs disabled:opacity-30 cursor-pointer transition-all shadow-2xs"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Group By</span>
                        </button>
                    </div>
                </div>

                {/* 2. Sorting Card (Top Right) */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <ArrowUpDown className="w-4 h-4 theme-text" />
                            <div>
                                <h4 className="text-xs font-black text-slate-900 dark:text-white">Sorting</h4>
                                <p className="text-[11px] text-slate-400">Set the order in which the report data will be displayed.</p>
                            </div>
                        </div>

                        {/* Multi-Level Sorting */}
                        <div className="space-y-2">
                            {sortByList.map((sortItem, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 w-16 shrink-0">
                                        Sort By {idx + 1}
                                    </span>
                                    {/* Field select with icon container */}
                                    <div className="relative flex-1 flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs">
                                        <div className="w-5 h-5 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                                            {getSortIcon(sortItem.field)}
                                        </div>
                                        <select
                                            value={sortItem.field}
                                            onChange={(e) => updateSortField(idx, e.target.value)}
                                            className="w-full bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none text-xs appearance-none cursor-pointer pr-5"
                                        >
                                            {definitions?.sortingOptions?.fields?.map((f) => (
                                                <option key={f.id} value={f.id}>{f.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
                                    </div>
                                    {/* Direction select */}
                                    <div className="relative w-32 flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2 py-1.5 shadow-2xs">
                                        {sortItem.direction === 'ASC' ? (
                                            <ArrowUp className="w-3.5 h-3.5 theme-text shrink-0 mr-1.5" />
                                        ) : (
                                            <ArrowDown className="w-3.5 h-3.5 theme-text shrink-0 mr-1.5" />
                                        )}
                                        <select
                                            value={sortItem.direction}
                                            onChange={(e) => updateSortDirection(idx, e.target.value)}
                                            className="w-full bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none text-xs appearance-none cursor-pointer pr-4"
                                        >
                                            <option value="ASC">Ascending</option>
                                            <option value="DESC">Descending</option>
                                        </select>
                                        <ChevronDown className="w-3 h-3 text-slate-400 absolute right-1.5 pointer-events-none" />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeSortBy(idx)}
                                        disabled={sortByList.length <= 1}
                                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg disabled:opacity-20 cursor-pointer transition-colors"
                                        title="Remove sort"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-1">
                        <button
                            type="button"
                            onClick={addSortBy}
                            disabled={sortByList.length >= 3}
                            className="px-3 py-1.5 rounded-xl border theme-border-soft bg-white dark:bg-[#121622] font-bold theme-text theme-hover-soft flex items-center gap-1.5 text-xs disabled:opacity-30 cursor-pointer transition-all shadow-2xs"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Sort By</span>
                        </button>
                    </div>
                </div>

                {/* 3. Summarization (Totals) Card (Bottom Left) */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3">
                    <div className="flex items-center gap-2">
                        <Sigma className="w-4 h-4 theme-text" />
                        <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">Summarization (Totals)</h4>
                            <p className="text-[11px] text-slate-400">Choose how to summarize the grouped data.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {[
                            { id: 'totalAmount', label: 'Total Amount' },
                            { id: 'totalQuantity', label: 'Total Quantity' },
                            { id: 'totalDiscount', label: 'Total Discount' },
                            { id: 'totalTax', label: 'Total Tax' },
                            { id: 'netAmount', label: 'Net Amount (After Discount & Tax)' },
                            { id: 'transactionCount', label: 'Count of Transactions' }
                        ].map((metric) => (
                            <label key={metric.id} className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                                <input
                                    type="checkbox"
                                    checked={Boolean(summarizationMetrics[metric.id])}
                                    onChange={() => toggleMetric(metric.id)}
                                    className="w-3.5 h-3.5 rounded cursor-pointer theme-checkbox"
                                />
                                <span>{metric.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* 4. Additional Options Card (Bottom Right) matching Screenshot 3 */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3">
                    <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 theme-text" />
                        <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">Additional Options</h4>
                            <p className="text-[11px] text-slate-400">Configure other display and calculation options.</p>
                        </div>
                    </div>

                    <div className="space-y-2.5 pt-1">
                        {[
                            { id: 'showSubtotals', label: 'Show Subtotals for Each Group', icon: <Layers className="w-3.5 h-3.5 theme-text" /> },
                            { id: 'showGrandTotal', label: 'Show Grand Total', icon: <Table2 className="w-3.5 h-3.5 theme-text" /> },
                            { id: 'showPercentageOfTotal', label: 'Show Percentage of Total', icon: <Percent className="w-3.5 h-3.5 theme-text" /> },
                            { id: 'showGroupWiseCount', label: 'Show Group-wise Count', icon: <TrendingUp className="w-3.5 h-3.5 theme-text" /> },
                            { id: 'allowExpandCollapse', label: 'Allow Expand/Collapse Groups', icon: <Maximize2 className="w-3.5 h-3.5 theme-text" /> }
                        ].map((opt) => (
                            <div key={opt.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                                    {opt.icon}
                                    <span>{opt.label}</span>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={additionalOptions[opt.id]}
                                    onClick={() => toggleOption(opt.id)}
                                    className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                                        additionalOptions[opt.id] ? 'theme-bg-solid' : 'bg-slate-300 dark:bg-white/20'
                                    }`}
                                >
                                    <div
                                        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                                            additionalOptions[opt.id] ? 'translate-x-4' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 5. Live Group & Sort Preview Table matching Screenshot 3 */}
            <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 theme-text" />
                    <span className="text-xs font-black text-slate-900 dark:text-white">Group & Sort Preview</span>
                    <span className="text-[11px] text-slate-400 font-normal">See how your data will be organized.</span>
                </div>

                <div className="bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 overflow-x-auto shadow-2xs">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="bg-slate-50/80 dark:bg-white/5 border-b border-slate-200/80 dark:border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                <th className="py-2.5 px-3">Membership Plan</th>
                                <th className="py-2.5 px-3">Month</th>
                                <th className="py-2.5 px-3">Payment Status</th>
                                <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                                <th className="py-2.5 px-3 text-center">Total Quantity</th>
                                <th className="py-2.5 px-3 text-right">Total Tax (₹)</th>
                                <th className="py-2.5 px-3 text-right">Net Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-semibold">
                            {groupedData.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-6 text-center text-slate-400 text-xs">
                                        No preview data yet — configure your grouping and generate a preview.
                                    </td>
                                </tr>
                            ) : (
                                groupedData.map((group) => {
                                    const isExpanded = expandedGroups[group.groupKey] !== false;
                                    return (
                                        <React.Fragment key={group.groupKey}>
                                            {/* Group Header */}
                                            <tr
                                                onClick={() => toggleGroupPreview(group.groupKey)}
                                                className="bg-slate-50/60 dark:bg-white/[0.02] hover:bg-[color-mix(in_srgb,var(--app-primary)_6%,transparent)] cursor-pointer font-black text-slate-900 dark:text-white"
                                            >
                                                <td colSpan={7} className="py-2 px-3">
                                                    <div className="flex items-center gap-2">
                                                        {isExpanded ? (
                                                            <ChevronDown className="w-4 h-4 theme-text" />
                                                        ) : (
                                                            <ChevronRight className="w-4 h-4 theme-text" />
                                                        )}
                                                        <span>{group.groupLabel}</span>
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* Group Items */}
                                            {isExpanded && (group.items || []).map((item, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-white/[0.01] text-[11px]">
                                                    <td className="py-2 px-3 pl-8 text-slate-400"></td>
                                                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{item.month || '—'}</td>
                                                    <td className="py-2 px-3">
                                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${
                                                            item.paymentStatus === 'Paid'
                                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                                : item.paymentStatus === 'Pending'
                                                                ? 'bg-amber-50 text-amber-600 border-amber-200'
                                                                : 'bg-slate-50 text-slate-600 border-slate-200'
                                                        }`}>
                                                            {item.paymentStatus || '—'}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                                        {formatCurrency(item.totalAmount)}
                                                    </td>
                                                    <td className="py-2 px-3 text-center font-mono">{item.totalQuantity ?? '—'}</td>
                                                    <td className="py-2 px-3 text-right font-mono text-slate-600 dark:text-slate-400">
                                                        {formatCurrency(item.totalTax)}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                                        {formatCurrency(item.netAmount)}
                                                    </td>
                                                </tr>
                                            ))}

                                            {/* Subtotal row */}
                                            {isExpanded && group.subtotal && (
                                                <tr className="theme-bg-soft font-black text-[11px] text-slate-900 dark:text-white border-t border-b theme-border-soft">
                                                    <td colSpan={3} className="py-2 px-3 pl-8">
                                                        {group.subtotal.label}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-mono">
                                                        {formatCurrency(group.subtotal.totalAmount)}
                                                    </td>
                                                    <td className="py-2 px-3 text-center font-mono">{group.subtotal.totalQuantity ?? '—'}</td>
                                                    <td className="py-2 px-3 text-right font-mono">
                                                        {formatCurrency(group.subtotal.totalTax)}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-mono font-black theme-text">
                                                        {formatCurrency(group.subtotal.netAmount)}
                                                    </td>
                                                </tr>
                                            )}

                                            {/* Collapsed summary row */}
                                            {!isExpanded && (
                                                <tr className="bg-slate-50/60 dark:bg-white/[0.02] text-[11px] text-slate-400">
                                                    <td className="py-2 px-3">...</td>
                                                    <td className="py-2 px-3">...</td>
                                                    <td className="py-2 px-3">...</td>
                                                    <td className="py-2 px-3 text-right">...</td>
                                                    <td className="py-2 px-3 text-center">...</td>
                                                    <td className="py-2 px-3 text-right">...</td>
                                                    <td className="py-2 px-3 text-right">...</td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Step3GroupingSorting;
