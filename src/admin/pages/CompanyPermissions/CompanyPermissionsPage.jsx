import React from 'react';
import { 
    RefreshCw, ChevronRight, ChevronDown, Loader2, Building2, Layers
} from 'lucide-react';
import { useCompanyPermissionsLogic } from './companyPermissions.logic';

/**
 * Pure presentation UI component for Company Permissions Matrix
 * Adheres strictly to SaaS standards:
 * - Inner-table isolated scroll only
 * - Zero layout jitter, sticky header with select-all
 * - Instant toggle interactions with parent auto-activation
 */
export const CompanyPermissionsPage = ({ initialCompanyId }) => {
    const {
        companies,
        companyMeta,
        selectedCompanyId,
        permissions,
        loading,
        saving,
        resyncing,
        flatDisplayRows,
        hasUnsavedChanges,
        handleCompanyChange,
        toggleExpand,
        handleRightChange,
        isColumnAllSelected,
        handleColumnToggle,
        handleSaveChanges,
        handleResyncFromPlan
    } = useCompanyPermissionsLogic({ initialCompanyId });

    const indentClass = (level) => {
        if (level <= 0) return '';
        if (level === 1) return 'pl-5';
        return 'pl-10';
    };

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-3">
            {/* Top Toolbar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#121622] px-4 py-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs">
                {/* Left: Company Selector Dropdown */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-orange-500 shrink-0" />
                        <select
                            value={selectedCompanyId}
                            onChange={handleCompanyChange}
                            disabled={loading || saving || resyncing}
                            className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151926] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all cursor-pointer min-w-[240px]"
                        >
                            <option value="">Select Company</option>
                            {companies.map(c => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.name} {c.email ? `(${c.email})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {companyMeta && (
                        <div className="flex items-center gap-2">
                            {companyMeta.current_plan && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                                    <Layers className="w-3 h-3" />
                                    {companyMeta.current_plan.name}
                                </span>
                            )}
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                companyMeta.rights_override_mode === 'custom_override'
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            }`}>
                                {companyMeta.rights_override_mode === 'custom_override' ? 'Custom Override' : 'Plan Synced'}
                            </span>
                        </div>
                    )}

                    {hasUnsavedChanges && (
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse">
                            Unsaved Changes
                        </span>
                    )}
                </div>

                {/* Right: Resync & Save Changes Buttons */}
                <div className="flex items-center gap-2">
                    {companyMeta?.current_plan_id && (
                        <button
                            type="button"
                            onClick={handleResyncFromPlan}
                            disabled={resyncing || saving || !selectedCompanyId}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 disabled:opacity-50 cursor-pointer"
                            title="Reset permissions to match assigned SaaS plan"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${resyncing ? 'animate-spin' : ''}`} />
                            <span>Resync from Plan</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleSaveChanges}
                        disabled={saving || resyncing || !selectedCompanyId}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-bold text-white rounded-xl shadow-xs bg-[#f97316] hover:bg-[#ea580c] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Saving...</span>
                            </>
                        ) : (
                            <span>Save Changes</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Table Container - Strictly Isolated Vertical Scroll */}
            <div className="flex-1 min-h-0 flex flex-col bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl shadow-xs overflow-hidden">
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        {/* Sticky Header with Column Select-All Checkboxes */}
                        <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-[#161a26]/95 backdrop-blur-xs border-b border-slate-200 dark:border-white/10 shadow-2xs">
                            <tr className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tracking-wider select-none bg-slate-50 dark:bg-[#161a26]">
                                <th className="px-3 py-2.5 w-14 text-center font-bold">
                                    S.No
                                </th>
                                <th className="px-4 py-2.5 font-bold">
                                    Client Menu / Page
                                </th>
                                {['view', 'add', 'edit', 'delete', 'excel', 'all'].map((action) => {
                                    const isChecked = isColumnAllSelected(action);
                                    const label = action === 'all' ? 'All' : action.charAt(0).toUpperCase() + action.slice(1);
                                    return (
                                        <th key={action} className="px-3 py-2.5 w-20 text-center font-bold">
                                            <div className="inline-flex items-center justify-center gap-1.5 cursor-pointer" onClick={() => handleColumnToggle(action)}>
                                                <span>{label}</span>
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => handleColumnToggle(action)}
                                                    className="w-3.5 h-3.5 rounded border-slate-300 dark:border-white/20 text-orange-500 focus:ring-orange-400 cursor-pointer"
                                                />
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>

                        {/* Table Body */}
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center text-slate-400">
                                        <RefreshCw className="w-6 h-6 mx-auto animate-spin mb-2 text-orange-500" />
                                        <p className="text-xs font-medium">Loading client permissions matrix...</p>
                                    </td>
                                </tr>
                            ) : flatDisplayRows.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center text-slate-400 italic">
                                        No client menus found. Make sure client menus (isClientMenu = true) are registered in Menu Master.
                                    </td>
                                </tr>
                            ) : (
                                flatDisplayRows.map((row) => {
                                    const sId = String(row.id);
                                    const p = permissions[sId] || { view: false, add: false, edit: false, delete: false, excel: false };
                                    const isRowAllChecked = p.view && p.add && p.edit && p.delete && p.excel;

                                    return (
                                        <tr 
                                            key={row.id}
                                            className="transition-colors border-l-[3px] border-l-transparent hover:border-l-orange-500 hover:bg-[#fff9f5] dark:hover:bg-white/[0.03]"
                                        >
                                            {/* S.No */}
                                            <td className="px-3 py-2.5 text-center font-medium text-slate-400">
                                                {row.sNo}
                                            </td>

                                            {/* Page / Menu Name */}
                                            <td className="px-4 py-2.5">
                                                <div 
                                                    className={`flex items-center gap-2 ${indentClass(row.level)}`}
                                                >
                                                    {row.hasChildren ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleExpand(row.id)}
                                                            className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                                        >
                                                            {row.isExpanded ? (
                                                                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                                                            ) : (
                                                                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <span className="w-4 h-4 inline-block" />
                                                    )}
                                                    
                                                    <span className={`font-semibold ${row.hasChildren ? 'text-slate-900 dark:text-slate-100 font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
                                                        {row.name}
                                                    </span>

                                                    {row.route && (
                                                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 ml-1 hidden md:inline">
                                                            {row.route}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Action Columns */}
                                            {['view', 'add', 'edit', 'delete', 'excel'].map((action) => (
                                                <td key={action} className="px-3 py-2.5 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={Boolean(p[action])}
                                                        onChange={(e) => handleRightChange(row.id, action, e.target.checked)}
                                                        className="w-3.5 h-3.5 rounded border-slate-300 dark:border-white/20 text-orange-500 focus:ring-orange-400 accent-orange-500 cursor-pointer"
                                                    />
                                                </td>
                                            ))}

                                            {/* Row "All" Select Checkbox */}
                                            <td key="all" className="px-3 py-2.5 text-center bg-slate-50/50 dark:bg-white/[0.01]">
                                                <input
                                                    type="checkbox"
                                                    checked={isRowAllChecked}
                                                    onChange={(e) => handleRightChange(row.id, 'all', e.target.checked)}
                                                    className="w-3.5 h-3.5 rounded border-slate-300 dark:border-white/20 text-orange-500 focus:ring-orange-400 accent-orange-500 cursor-pointer"
                                                />
                                            </td>
                                        </tr>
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

export default CompanyPermissionsPage;

