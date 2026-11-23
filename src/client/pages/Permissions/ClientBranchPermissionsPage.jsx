import React from 'react';
import {
    GitBranch, UserCheck, Shield, ChevronDown, ChevronRight,
    RefreshCw, Loader2, RotateCcw, Copy, Save
} from 'lucide-react';
import { SearchableSelect } from '@/common';
import { useClientBranchPermissionsLogic } from './clientBranchPermissions.logic';

const LEVEL_INDENT_CLASSES = ['pl-0', 'pl-5', 'pl-10', 'pl-14'];

const SOURCE_BADGE_MAP = {
    BRANCH_OVERRIDE: {
        label: 'Custom',
        cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
    },
    BRANCH_GROUP: {
        label: 'Branch Role',
        cls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
    },
    USER_OVERRIDE: {
        label: 'Global User',
        cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
    },
    COMPANY_GROUP: {
        label: 'Global Role',
        cls: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20'
    },
    COMPANY_OWNER: {
        label: 'Owner',
        cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    }
};

export const ClientBranchPermissionsPage = ({ initialUserId = null, initialBranchId = null }) => {
    const {
        users,
        groups,
        branchOptions,
        copyBranchOptions,
        selectedUserId,
        setSelectedUserId,
        selectedBranchId,
        setSelectedBranchId,
        copySourceBranchId,
        setCopySourceBranchId,
        selectedUserInfo,
        grantAccess,
        setGrantAccess,
        isDefaultBranch,
        setIsDefaultBranch,
        branchGroupId,
        setBranchGroupId,
        permissions,
        flatDisplayRows,
        loading,
        saving,
        hasUnsavedChanges,
        toggleExpand,
        handleRightChange,
        isColumnAllSelected,
        handleColumnToggle,
        handleSaveChanges,
        handleResetBranchRights,
        handleCopyFromBranch
    } = useClientBranchPermissionsLogic({ initialUserId, initialBranchId });

    const isOwnerSelected = Boolean(selectedUserInfo?.isCompanyOwner);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 overflow-hidden space-y-2.5 max-w-[1600px] mx-auto w-full">
            {/* Top Controls Card */}
            <div className="shrink-0 bg-white dark:bg-[#121622] px-4 py-3 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Staff Selector */}
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                                <UserCheck className="w-3.5 h-3.5 text-amber-500" />
                                Staff:
                            </span>
                            <SearchableSelect
                                options={users.map((u) => ({
                                    value: String(u.id),
                                    label: `${u.name}${u.isCompanyOwner ? ' (Owner)' : ''} (${u.email || u.login_id || u.username || u.id})`
                                }))}
                                value={selectedUserId}
                                onChange={(val) => setSelectedUserId(val || '')}
                                disabled={loading || saving}
                                placeholder="Select Staff User"
                                searchPlaceholder="Search staff..."
                                className="min-w-[230px]"
                            />
                        </div>

                        {/* Branch Selector */}
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                                <GitBranch className="w-3.5 h-3.5 text-orange-500" />
                                Branch:
                            </span>
                            <SearchableSelect
                                options={branchOptions}
                                value={selectedBranchId}
                                onChange={(val) => setSelectedBranchId(val || '')}
                                disabled={loading || saving}
                                placeholder="Select Branch"
                                searchPlaceholder="Search branch..."
                                className="min-w-[210px]"
                            />
                        </div>

                        {hasUnsavedChanges && !isOwnerSelected && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                Unsaved Changes
                            </span>
                        )}
                    </div>

                    {/* Save & Reset Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                        {copyBranchOptions.length > 0 && !isOwnerSelected && (
                            <div className="flex items-center gap-1.5">
                                <select
                                    value={copySourceBranchId}
                                    onChange={(e) => setCopySourceBranchId(e.target.value)}
                                    disabled={saving || loading}
                                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-700 dark:text-slate-200 outline-none focus:border-orange-500"
                                >
                                    <option value="">Copy From Branch...</option>
                                    {copyBranchOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={handleCopyFromBranch}
                                    disabled={!copySourceBranchId || saving || loading}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                </button>
                            </div>
                        )}

                        {!isOwnerSelected && (
                            <button
                                type="button"
                                onClick={handleResetBranchRights}
                                disabled={saving || loading || !selectedUserId || !selectedBranchId}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                                title="Reset custom branch overrides to inherited role permissions"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reset to Inherited</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleSaveChanges}
                            disabled={saving || loading || !selectedUserId || !selectedBranchId || isOwnerSelected}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <Save className="w-3.5 h-3.5" />
                                    <span>Save Branch Rights</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Per-Branch Access & Role Override Bar */}
                {selectedUserId && selectedBranchId && (
                    isOwnerSelected ? (
                        <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                            <Shield className="w-4 h-4 shrink-0" />
                            <span>
                                Company Owners automatically receive full company permissions across every branch and do not require branch-specific overrides.
                            </span>
                        </div>
                    ) : (
                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center gap-4 text-xs">
                            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                                <input
                                    type="checkbox"
                                    checked={grantAccess}
                                    onChange={(e) => setGrantAccess(e.target.checked)}
                                    className="w-4 h-4 rounded accent-orange-500 cursor-pointer"
                                />
                                <span>Grant Access to This Branch</span>
                            </label>

                            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                                <input
                                    type="checkbox"
                                    disabled={!grantAccess}
                                    checked={Boolean(isDefaultBranch && grantAccess)}
                                    onChange={(e) => setIsDefaultBranch(e.target.checked)}
                                    className="w-4 h-4 rounded accent-orange-500 cursor-pointer disabled:opacity-40"
                                />
                                <span>Set as Default Login Branch</span>
                            </label>

                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-600 dark:text-slate-300">
                                    Branch Role Override:
                                </span>
                                <select
                                    disabled={!grantAccess || saving}
                                    value={branchGroupId}
                                    onChange={(e) => setBranchGroupId(e.target.value)}
                                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 disabled:opacity-40"
                                >
                                    <option value="">
                                        Inherit Global Role ({selectedUserInfo?.groupName || 'None'})
                                    </option>
                                    {groups.map((g) => (
                                        <option key={g.id} value={String(g.id)}>
                                            {g.group_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )
                )}
            </div>

            {/* 5-Flag Permissions Matrix */}
            <div className="flex-1 min-h-0 flex flex-col bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl shadow-xs overflow-hidden">
                {!grantAccess && !isOwnerSelected && !loading && (
                    <div className="px-4 py-2 bg-rose-500/10 border-b border-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        This user currently does not have access to this branch. Enable &quot;Grant Access to This Branch&quot; above to customize and assign branch menus.
                    </div>
                )}

                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-[#161a26]/95 backdrop-blur-xs border-b border-slate-200 dark:border-white/10 shadow-2xs">
                            <tr className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tracking-wider select-none">
                                <th className="px-3 py-2.5 w-14 text-center">S.No</th>
                                <th className="px-4 py-2.5">Page / Menu Feature</th>
                                <th className="px-3 py-2.5 w-28 text-center">Source</th>
                                {['view', 'add', 'edit', 'delete', 'excel', 'all'].map((action) => {
                                    const label = action === 'all' ? 'All' : action.charAt(0).toUpperCase() + action.slice(1);
                                    return (
                                        <th key={action} className="px-3 py-2.5 w-20 text-center">
                                            <button
                                                type="button"
                                                disabled={!grantAccess || isOwnerSelected}
                                                onClick={() => handleColumnToggle(action)}
                                                className="inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                                            >
                                                <span>{label}</span>
                                                <input
                                                    type="checkbox"
                                                    disabled={!grantAccess || isOwnerSelected}
                                                    checked={isColumnAllSelected(action)}
                                                    onChange={() => {}}
                                                    className="w-3.5 h-3.5 rounded accent-orange-500 pointer-events-none"
                                                />
                                            </button>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan={9} className="py-16 text-center text-slate-400">
                                        <RefreshCw className="w-6 h-6 mx-auto animate-spin mb-2 text-orange-500" />
                                        <p className="text-xs font-medium">Loading branch permissions matrix...</p>
                                    </td>
                                </tr>
                            ) : flatDisplayRows.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="py-16 text-center text-slate-400 italic">
                                        No menus found for this company.
                                    </td>
                                </tr>
                            ) : (
                                flatDisplayRows.map((row) => {
                                    const sId = String(row.id);
                                    const p = permissions[sId] || { view: false, add: false, edit: false, delete: false, excel: false };
                                    const isRowAllChecked = p.view && p.add && p.edit && p.delete && p.excel;
                                    const indentClass = LEVEL_INDENT_CLASSES[Math.min(row.level, LEVEL_INDENT_CLASSES.length - 1)];
                                    const sourceMeta = SOURCE_BADGE_MAP[row.source];

                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition-colors border-l-[3px] border-l-transparent hover:border-l-orange-500 hover:bg-orange-50/40 dark:hover:bg-white/[0.03]"
                                        >
                                            <td className="px-3 py-2 text-center font-medium text-slate-400">
                                                {row.sNo}
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className={`flex items-center gap-2 ${indentClass}`}>
                                                    {row.hasChildren ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleExpand(row.id)}
                                                            className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                                                        >
                                                            {row.isExpanded ? (
                                                                <ChevronDown className="w-3.5 h-3.5" />
                                                            ) : (
                                                                <ChevronRight className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <span className="w-4 h-4 inline-block" />
                                                    )}
                                                    <span className={row.hasChildren ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-300'}>
                                                        {row.name}
                                                    </span>
                                                    {row.code && (
                                                        <span className="text-[10px] text-slate-400 font-mono">
                                                            ({row.code})
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                {sourceMeta ? (
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${sourceMeta.cls}`}>
                                                        {sourceMeta.label}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-slate-400">—</span>
                                                )}
                                            </td>
                                            {['view', 'add', 'edit', 'delete', 'excel'].map((flag) => (
                                                <td key={flag} className="px-3 py-2 text-center">
                                                    <input
                                                        type="checkbox"
                                                        disabled={!grantAccess || isOwnerSelected}
                                                        checked={Boolean(p[flag])}
                                                        onChange={(e) => handleRightChange(row.id, flag, e.target.checked)}
                                                        className="w-3.5 h-3.5 rounded border-slate-300 dark:border-white/20 accent-orange-500 cursor-pointer disabled:opacity-40"
                                                    />
                                                </td>
                                            ))}
                                            <td className="px-3 py-2 text-center">
                                                <input
                                                    type="checkbox"
                                                    disabled={!grantAccess || isOwnerSelected}
                                                    checked={Boolean(isRowAllChecked)}
                                                    onChange={(e) => handleRightChange(row.id, 'all', e.target.checked)}
                                                    className="w-3.5 h-3.5 rounded border-slate-300 dark:border-white/20 accent-orange-500 cursor-pointer disabled:opacity-40"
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

export default ClientBranchPermissionsPage;
