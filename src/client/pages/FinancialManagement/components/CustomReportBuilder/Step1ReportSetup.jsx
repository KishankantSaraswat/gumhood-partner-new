import React from 'react';
import {
    FileText, BarChart2, ListOrdered, Calendar,
    Filter, Layers, Settings, ChevronDown
} from 'lucide-react';

export const Step1ReportSetup = ({
    definitions,
    formData,
    setFormData,
    onReset
}) => {
    // Filter base reports by selected category
    const filteredBaseReports = (definitions?.baseReports || []).filter(r =>
        !formData.category || formData.category === 'All' || r.category === formData.category
    );

    const handlePresetChange = (presetId) => {
        const preset = (definitions?.datePresets || []).find(p => p.id === presetId);
        if (preset && preset.startDate && preset.endDate) {
            setFormData(prev => ({
                ...prev,
                datePreset: presetId,
                dateRange: { start: preset.startDate, end: preset.endDate }
            }));
        } else {
            setFormData(prev => ({ ...prev, datePreset: presetId }));
        }
    };

    const toggleCalculation = (calcKey) => {
        setFormData(prev => ({
            ...prev,
            calculations: {
                ...prev.calculations,
                [calcKey]: !prev.calculations[calcKey]
            }
        }));
    };

    const toggleOption = (optKey) => {
        setFormData(prev => ({
            ...prev,
            reportOptions: {
                ...prev.reportOptions,
                [optKey]: !prev.reportOptions[optKey]
            }
        }));
    };

    return (
        <div className="space-y-5 text-xs text-slate-800 dark:text-slate-200 animate-in fade-in duration-200">
            {/* 1. Header Configurations (2x2 Grid) matching Screenshot 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Report Name */}
                <div className="space-y-1.5">
                    <label className="block text-[11px] font-black text-slate-800 dark:text-slate-200">
                        Report Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs focus-within:border-[var(--app-primary)] transition-all">
                        <div className="w-6 h-6 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                            <FileText className="w-3.5 h-3.5" />
                        </div>
                        <input
                            type="text"
                            value={formData.reportName}
                            onChange={(e) => setFormData(prev => ({ ...prev, reportName: e.target.value }))}
                            placeholder="e.g. Member Revenue by Plan"
                            className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-xs"
                        />
                    </div>
                </div>

                {/* Report Category */}
                <div className="space-y-1.5">
                    <label className="block text-[11px] font-black text-slate-800 dark:text-slate-200">
                        Report Category <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs focus-within:border-[var(--app-primary)] transition-all">
                        <div className="w-6 h-6 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                            <BarChart2 className="w-3.5 h-3.5" />
                        </div>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                            className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-xs appearance-none cursor-pointer pr-5"
                        >
                            {definitions?.categories?.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 pointer-events-none" />
                    </div>
                </div>

                {/* Base Report */}
                <div className="space-y-1.5">
                    <label className="block text-[11px] font-black text-slate-800 dark:text-slate-200">
                        Base Report <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs focus-within:border-[var(--app-primary)] transition-all">
                        <div className="w-6 h-6 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                            <ListOrdered className="w-3.5 h-3.5" />
                        </div>
                        <select
                            value={formData.baseReport}
                            onChange={(e) => setFormData(prev => ({ ...prev, baseReport: e.target.value }))}
                            className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-xs appearance-none cursor-pointer pr-5"
                        >
                            {filteredBaseReports.length > 0 ? (
                                filteredBaseReports.map((br) => (
                                    <option key={br.id} value={br.id}>{br.name}</option>
                                ))
                            ) : (
                                (definitions?.baseReports || []).map((br) => (
                                    <option key={br.id} value={br.id}>{br.name}</option>
                                ))
                            )}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 pointer-events-none" />
                    </div>
                </div>

                {/* Date Range */}
                <div className="space-y-1.5">
                    <label className="block text-[11px] font-black text-slate-800 dark:text-slate-200">
                        Date Range <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex gap-2">
                        <div className="relative flex-1 flex items-center bg-white dark:bg-[#121622] rounded-xl border border-slate-200/90 dark:border-white/10 px-2.5 py-1.5 shadow-2xs focus-within:border-[var(--app-primary)] transition-all">
                            <div className="w-6 h-6 rounded-md theme-bg-soft theme-text flex items-center justify-center shrink-0 mr-2">
                                <Calendar className="w-3.5 h-3.5" />
                            </div>
                            <select
                                value={formData.datePreset}
                                onChange={(e) => handlePresetChange(e.target.value)}
                                className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-xs appearance-none cursor-pointer pr-5"
                            >
                                {definitions?.datePresets?.map((p) => (
                                    <option key={p.id} value={p.id}>{p.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 pointer-events-none" />
                        </div>
                        {formData.datePreset === 'custom' && (
                            <div className="flex items-center gap-1.5 bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-xl px-2.5 py-1 shadow-2xs">
                                <input
                                    type="date"
                                    value={formData.dateRange.start}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        dateRange: { ...prev.dateRange, start: e.target.value }
                                    }))}
                                    className="bg-transparent text-[11px] font-bold focus:outline-none"
                                />
                                <span className="text-slate-400">–</span>
                                <input
                                    type="date"
                                    value={formData.dateRange.end}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        dateRange: { ...prev.dateRange, end: e.target.value }
                                    }))}
                                    className="bg-transparent text-[11px] font-bold focus:outline-none"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Filters Section matching Screenshot 1 */}
            <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3.5">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 theme-text" />
                    <span className="text-xs font-black text-slate-900 dark:text-white">Filters</span>
                    <span className="text-[11px] text-slate-400 font-normal">
                        Filter the data to include only what you need.
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Revenue Type */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Revenue Type</label>
                        <div className="relative">
                            <select
                                value={formData.filters.revenueType}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    filters: { ...prev.filters, revenueType: e.target.value }
                                }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.filterOptions?.revenueTypes?.map((r) => (
                                    <option key={r.id} value={r.label}>{r.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Membership Plan */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Membership Plan</label>
                        <div className="relative">
                            <select
                                value={formData.filters.membershipPlan}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    filters: { ...prev.filters, membershipPlan: e.target.value }
                                }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.filterOptions?.membershipPlans?.map((p) => (
                                    <option key={p.id} value={p.label}>{p.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Payment Status */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Payment Status</label>
                        <div className="relative">
                            <select
                                value={formData.filters.paymentStatus}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    filters: { ...prev.filters, paymentStatus: e.target.value }
                                }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.filterOptions?.paymentStatuses?.map((s) => (
                                    <option key={s.id} value={s.label}>{s.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Sales Channel */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Sales Channel</label>
                        <div className="relative">
                            <select
                                value={formData.filters.salesChannel}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    filters: { ...prev.filters, salesChannel: e.target.value }
                                }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.filterOptions?.salesChannels?.map((c) => (
                                    <option key={c.id} value={c.label}>{c.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Account */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Account</label>
                        <div className="relative">
                            <select
                                value={formData.filters.account}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    filters: { ...prev.filters, account: e.target.value }
                                }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.filterOptions?.accounts?.map((a) => (
                                    <option key={a.id} value={a.label}>{a.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Include Cancelled/Refunded Toggle (matching row 2 col 3 in Screenshot 1) */}
                    <div className="flex items-center justify-between pt-5 px-1">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                            Include Cancelled/Refunded
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={formData.filters.includeCancelled}
                            onClick={() => setFormData(prev => ({
                                ...prev,
                                filters: { ...prev.filters, includeCancelled: !prev.filters.includeCancelled }
                            }))}
                            className={`w-10 h-5.5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                                formData.filters.includeCancelled ? 'theme-bg-solid' : 'bg-slate-300 dark:bg-white/20'
                            }`}
                        >
                            <div
                                className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform transition-transform ${
                                    formData.filters.includeCancelled ? 'translate-x-4.5' : 'translate-x-0'
                                }`}
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* 3. Grouping & Summarization matching Screenshot 1 */}
            <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3.5">
                <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 theme-text" />
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">Grouping & Summarization</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    {/* Primary Group By */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Group By</label>
                        <div className="relative">
                            <select
                                value={formData.primaryGroupBy}
                                onChange={(e) => setFormData(prev => ({ ...prev, primaryGroupBy: e.target.value }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                {definitions?.groupingOptions?.map((g) => (
                                    <option key={g.id} value={g.id}>{g.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Sub Group By */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Sub Group By</label>
                        <div className="relative">
                            <select
                                value={formData.subGroupBy}
                                onChange={(e) => setFormData(prev => ({ ...prev, subGroupBy: e.target.value }))}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 focus:outline-none theme-focus-ring cursor-pointer appearance-none pr-7 shadow-2xs"
                            >
                                <option value="none">None</option>
                                {definitions?.groupingOptions?.filter(g => g.id !== formData.primaryGroupBy).map((g) => (
                                    <option key={g.id} value={g.id}>{g.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Calculate Checkboxes */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Calculate</label>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            {[
                                { key: 'totalAmount', label: 'Total Amount' },
                                { key: 'quantity', label: 'Quantity' },
                                { key: 'discount', label: 'Discount' },
                                { key: 'tax', label: 'Tax' }
                            ].map((item) => (
                                <label key={item.key} className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-slate-800 dark:text-slate-200">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(formData.calculations[item.key])}
                                        onChange={() => toggleCalculation(item.key)}
                                        className="w-3.5 h-3.5 rounded cursor-pointer theme-checkbox"
                                    />
                                    <span>{item.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Report Options matching Screenshot 1 */}
            <div className="bg-slate-50/70 dark:bg-white/[0.03] rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 space-y-3.5">
                <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 theme-text" />
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">Report Options</h4>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    {[
                        { key: 'showSummary', label: 'Show Summary (Totals)' },
                        { key: 'showGrandTotal', label: 'Show Grand Total' },
                        { key: 'showOnlyPosted', label: 'Show Only Posted Entries' },
                        { key: 'showFiltersInReport', label: 'Show Filters in Report' }
                    ].map((opt) => (
                        <label key={opt.key} className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                            <input
                                type="checkbox"
                                checked={Boolean(formData.reportOptions[opt.key])}
                                onChange={() => toggleOption(opt.key)}
                                className="w-3.5 h-3.5 rounded cursor-pointer theme-checkbox"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Step1ReportSetup;
