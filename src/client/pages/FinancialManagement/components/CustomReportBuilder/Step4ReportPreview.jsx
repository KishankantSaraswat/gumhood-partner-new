import React, { useState } from 'react';
import {
    Eye, Bookmark, Clock, Printer, Download,
    ChevronDown, ChevronRight, BarChart2, Calendar,
    Layers, ArrowUpDown, Filter, Settings, Users,
    Percent, Tag, TrendingUp, CheckCircle, FileSpreadsheet,
    FileText, Sparkles
} from 'lucide-react';
import { formatCurrency } from './reportBuilder.constants';
import ScheduleReportModal from './ScheduleReportModal';

export const Step4ReportPreview = ({
    definitions,
    formData,
    selectedColumns,
    groupByList,
    sortByList,
    summarizationMetrics,
    additionalOptions,
    previewData,
    onSaveReport,
    onExportFormat,
    isSaving,
    gymId,
    onSuccessToast
}) => {
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const [expandedGroups, setExpandedGroups] = useState({});

    const toggleGroup = (key) => {
        setExpandedGroups(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const handlePrint = () => {
        window.print();
    };

    const summary = previewData?.summary || {};
    const grandTotal = previewData?.grandTotal || {};
    const groupedData = Array.isArray(previewData?.groupedData) ? previewData.groupedData : [];

    // Find base report name
    const baseReportObj = definitions?.baseReports?.find(b => b.id === formData.baseReport);
    const baseReportName = baseReportObj ? baseReportObj.name : formData.baseReport;

    return (
        <div className="space-y-4 text-xs text-slate-800 dark:text-slate-200 animate-in fade-in duration-200">
            {/* 1. Header with Actions matching Screenshot 4 */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl theme-bg-soft theme-text flex items-center justify-center shrink-0">
                        <Eye className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">Report Preview</h3>
                        <p className="text-[11px] text-slate-400">
                            Review the final report based on your selected configuration. You can download, print or save this report.
                        </p>
                    </div>
                </div>

                {/* Top Right Action Buttons Bar */}
                <div className="flex items-center gap-2 self-start md:self-auto">
                    {/* Save Report */}
                    <button
                        type="button"
                        onClick={onSaveReport}
                        disabled={isSaving}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-hover-soft hover:border-[var(--app-primary)] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs text-xs"
                    >
                        <Bookmark className="w-3.5 h-3.5 theme-text" />
                        <span>{isSaving ? 'Saving...' : 'Save Report'}</span>
                    </button>

                    {/* Schedule */}
                    <button
                        type="button"
                        onClick={() => setIsScheduleModalOpen(true)}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-hover-soft hover:border-[var(--app-primary)] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs text-xs"
                    >
                        <Clock className="w-3.5 h-3.5 theme-text" />
                        <span>Schedule</span>
                    </button>

                    {/* Print */}
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-hover-soft hover:border-[var(--app-primary)] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs text-xs"
                    >
                        <Printer className="w-3.5 h-3.5 theme-text" />
                        <span>Print</span>
                    </button>

                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300 theme-hover-soft hover:border-[var(--app-primary)] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs text-xs"
                        >
                            <Download className="w-3.5 h-3.5 theme-text" />
                            <span>Export</span>
                            <ChevronDown className="w-3 h-3 text-slate-400" />
                        </button>

                        {isExportDropdownOpen && (
                            <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsExportDropdownOpen(false);
                                        onExportFormat('PDF');
                                    }}
                                    className="w-full px-3 py-2 text-left font-bold text-xs theme-hover-soft text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                                >
                                    <FileText className="w-3.5 h-3.5 text-rose-500" />
                                    <span>PDF Document</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsExportDropdownOpen(false);
                                        onExportFormat('XLSX');
                                    }}
                                    className="w-full px-3 py-2 text-left font-bold text-xs theme-hover-soft text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                                >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Excel (.xlsx)</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsExportDropdownOpen(false);
                                        onExportFormat('CSV');
                                    }}
                                    className="w-full px-3 py-2 text-left font-bold text-xs theme-hover-soft text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5 text-blue-500" />
                                    <span>CSV Dataset</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Report Meta Banner Card matching Screenshot 4 */}
            <div className="p-4 rounded-2xl theme-panel-tint border space-y-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl theme-bg-soft theme-text flex items-center justify-center shrink-0">
                        <BarChart2 className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                            {formData.reportName || baseReportName || 'Custom Financial Report'}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Category: <span className="font-bold text-slate-700 dark:text-slate-300">{formData.category}</span>
                            {' '}| Base Report: <span className="font-bold text-slate-700 dark:text-slate-300">{baseReportName}</span>
                        </p>
                    </div>
                </div>

                {/* Configuration Badges Strip matching Screenshot 4 */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#121622] border theme-border-soft font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 shadow-2xs">
                        <Calendar className="w-3 h-3 theme-text" />
                        <span>{formData.dateRange.start} – {formData.dateRange.end}</span>
                    </span>

                    <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#121622] border theme-border-soft font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 shadow-2xs">
                        <Layers className="w-3 h-3 theme-text" />
                        <span>Group By: {groupByList.join(', ') || '—'}</span>
                    </span>

                    <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#121622] border theme-border-soft font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 shadow-2xs">
                        <ArrowUpDown className="w-3 h-3 theme-text" />
                        <span>Sort By: {sortByList.map(s => `${s.field} (${s.direction === 'ASC' ? 'Asc' : 'Desc'})`).join(', ') || '—'}</span>
                    </span>
                </div>
            </div>

            {/* 3. Top 5 KPI Summary Cards matching Screenshot 4 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* 1. Total Amount */}
                <div className="bg-slate-50/80 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Total Amount</span>
                        <div className="w-6 h-6 rounded-lg theme-bg-soft theme-text flex items-center justify-center">
                            <Users className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white font-mono">
                        {formatCurrency(summary.totalAmount ?? 0)}
                    </div>
                </div>

                {/* 2. Total Quantity */}
                <div className="bg-slate-50/80 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Total Quantity</span>
                        <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                            <Layers className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white font-mono">
                        {summary.totalQuantity ?? 0}
                    </div>
                </div>

                {/* 3. Total Tax */}
                <div className="bg-slate-50/80 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Total Tax</span>
                        <div className="w-6 h-6 rounded-lg theme-bg-soft theme-text flex items-center justify-center">
                            <Percent className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white font-mono">
                        {formatCurrency(summary.totalTax ?? 0)}
                    </div>
                </div>

                {/* 4. Total Discount */}
                <div className="bg-slate-50/80 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Total Discount</span>
                        <div className="w-6 h-6 rounded-lg theme-bg-soft theme-text flex items-center justify-center">
                            <Tag className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white font-mono">
                        {formatCurrency(summary.totalDiscount ?? 0)}
                    </div>
                </div>

                {/* 5. Net Amount */}
                <div className="bg-slate-50/80 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1 col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-between text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Net Amount</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                            <TrendingUp className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
                        {formatCurrency(summary.netAmount ?? 0)}
                    </div>
                </div>
            </div>

            {/* 4. Hierarchical Accordion Table matching Screenshot 4 */}
            <div className="bg-white dark:bg-[#121622] rounded-2xl border border-slate-200/90 dark:border-white/10 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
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
                                    <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                                        No preview data available. Configure your report and generate a preview.
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {groupedData.map((group) => {
                                        const isExpanded = expandedGroups[group.groupKey] !== false;
                                        return (
                                            <React.Fragment key={group.groupKey}>
                                                {/* Group Header Row */}
                                                <tr
                                                    onClick={() => toggleGroup(group.groupKey)}
                                                    className="bg-slate-50/60 dark:bg-white/[0.02] hover:bg-[color-mix(in_srgb,var(--app-primary)_6%,transparent)] cursor-pointer font-black text-slate-900 dark:text-white"
                                                >
                                                    <td colSpan={7} className="py-2.5 px-3">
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
                                                {isExpanded && (
                                                    <>
                                                        {(group.items || []).map((item, idx) => (
                                                            <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-white/[0.01] text-[11px]">
                                                                <td className="py-2 px-3 pl-8 text-slate-600 dark:text-slate-300">
                                                                    {item.membershipPlan || group.groupLabel}
                                                                </td>
                                                                <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                                                                    {item.month || '—'}
                                                                </td>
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
                                                                <td className="py-2 px-3 text-center font-mono">
                                                                    {item.totalQuantity ?? '—'}
                                                                </td>
                                                                <td className="py-2 px-3 text-right font-mono text-slate-600 dark:text-slate-400">
                                                                    {formatCurrency(item.totalTax)}
                                                                </td>
                                                                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                                                    {formatCurrency(item.netAmount)}
                                                                </td>
                                                            </tr>
                                                        ))}

                                                        {/* Subtotal Row */}
                                                        {group.subtotal && (
                                                            <tr className="theme-bg-soft font-black text-[11px] text-slate-900 dark:text-white border-t border-b theme-border-soft">
                                                                <td colSpan={3} className="py-2 px-3 pl-8">
                                                                    {group.subtotal.label}
                                                                </td>
                                                                <td className="py-2 px-3 text-right font-mono">
                                                                    {formatCurrency(group.subtotal.totalAmount)}
                                                                </td>
                                                                <td className="py-2 px-3 text-center font-mono">
                                                                    {group.subtotal.totalQuantity ?? '—'}
                                                                </td>
                                                                <td className="py-2 px-3 text-right font-mono">
                                                                    {formatCurrency(group.subtotal.totalTax)}
                                                                </td>
                                                                <td className="py-2 px-3 text-right font-mono font-black theme-text">
                                                                    {formatCurrency(group.subtotal.netAmount)}
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </>
                                                )}

                                                {/* Collapsed summary row */}
                                                {!isExpanded && group.subtotal && (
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
                                    })}

                                    {/* Grand Total Footer Bar */}
                                    {grandTotal && grandTotal.label && (
                                        <tr className="theme-bg-solid font-black text-xs">
                                            <td colSpan={3} className="py-3 px-4 uppercase tracking-wider text-white">
                                                {grandTotal.label}
                                            </td>
                                            <td className="py-3 px-3 text-right font-mono text-white">
                                                {formatCurrency(grandTotal.totalAmount)}
                                            </td>
                                            <td className="py-3 px-3 text-center font-mono text-white">
                                                {grandTotal.totalQuantity ?? '—'}
                                            </td>
                                            <td className="py-3 px-3 text-right font-mono text-white">
                                                {formatCurrency(grandTotal.totalTax)}
                                            </td>
                                            <td className="py-3 px-3 text-right font-mono font-black text-white">
                                                {formatCurrency(grandTotal.netAmount)}
                                            </td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 5. Applied Filters & Report Configuration Cards matching Screenshot 4 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Applied Filters Card */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-2.5">
                    <div className="flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 theme-text" />
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">Applied Filters</h4>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Revenue Type: <span className="font-bold text-slate-900 dark:text-white">{formData.filters.revenueType}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Membership Plan: <span className="font-bold text-slate-900 dark:text-white">{formData.filters.membershipPlan}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Payment Status: <span className="font-bold text-slate-900 dark:text-white">{formData.filters.paymentStatus}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Sales Channel: <span className="font-bold text-slate-900 dark:text-white">{formData.filters.salesChannel}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            Account: <span className="font-bold text-slate-900 dark:text-white">{formData.filters.account}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                            <Calendar className="w-3 h-3 theme-text" />
                            <span>Date Range: <span className="font-bold text-slate-900 dark:text-white">{formData.dateRange?.start || '—'} – {formData.dateRange?.end || '—'}</span></span>
                        </span>
                    </div>
                </div>

                {/* Report Configuration Card */}
                <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-2">
                    <div className="flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 theme-text" />
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">Report Configuration</h4>
                    </div>

                    <div className="space-y-1.5 text-[11px] pt-1">
                        <div>
                            <span className="text-slate-400 font-bold">Group By: </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {groupByList.length > 0 ? groupByList.join(' > ') : '—'}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400 font-bold">Sort By: </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {sortByList.length > 0
                                    ? sortByList.map(s => `${s.field} (${s.direction === 'ASC' ? 'Ascending' : 'Descending'})`).join(', ')
                                    : '—'
                                }
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400 font-bold">Summary: </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {Object.entries(summarizationMetrics || {}).filter(([, v]) => v).map(([k]) => k).join(', ') || '—'}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 pt-0.5">
                            <span className="text-slate-400 font-bold">Options: </span>
                            {additionalOptions?.showSubtotals && <span className="theme-text font-bold">Subtotals ✓</span>}
                            {additionalOptions?.showGrandTotal && <span className="theme-text font-bold">Grand Total ✓</span>}
                            {additionalOptions?.showGroupWiseCount && <span className="theme-text font-bold">Group-wise Count ✓</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Schedule Automated Report Modal */}
            <ScheduleReportModal
                isOpen={isScheduleModalOpen}
                onClose={() => setIsScheduleModalOpen(false)}
                reportName={formData.reportName}
                reportKey={formData.baseReport}
                gymId={gymId}
                onSuccessToast={onSuccessToast}
            />
        </div>
    );
};

export default Step4ReportPreview;
