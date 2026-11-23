import React from 'react';
import {
    Layers, Plus, Download, Upload, Search, ChevronDown,
    ChevronRight, ChevronLeft, Edit2, MoreVertical, CheckCircle2,
    XCircle, HelpCircle, Building2, Scale, Wallet, TrendingUp,
    RefreshCw, Sparkles, Folder, FolderOpen
} from 'lucide-react';
import { ACCOUNT_GROUPS, ACCOUNT_TYPES, ACCOUNT_STATUSES } from '../accounting.logic';

export const ChartOfAccountsTab = ({
    accounts = [],
    accountsTotal = 0,
    accountsSummary = {},
    accountGroupsTree = [],
    selectedGroupNode,
    setSelectedGroupNode,
    expandedGroupNodes,
    toggleGroupNode,
    searchTerm,
    setSearchTerm,
    selectedGroup,
    setSelectedGroup,
    selectedType,
    setSelectedType,
    selectedStatus,
    setSelectedStatus,
    currentPage,
    setCurrentPage,
    pageSize,
    totalPages,
    loading,
    error,
    onOpenAddAccount,
    onEditAccount,
    onDeleteAccount,
    onToggleStatus,
    onExport,
    onImport
}) => {

    const formatCurrency = (val) => {
        if (val === undefined || val === null || isNaN(Number(val))) return '₹0';
        return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    // Category Badge Colors matching Image 2
    const getGroupBadgeClass = (groupName = '') => {
        const grp = groupName.toLowerCase();
        if (grp.includes('asset')) {
            return 'bg-sky-50 text-sky-600 dark:bg-sky-950/30 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20';
        }
        if (grp.includes('liabilit')) {
            return 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20';
        }
        if (grp.includes('equity')) {
            return 'theme-badge border';
        }
        if (grp.includes('income') || grp.includes('revenue')) {
            return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20';
        }
        return 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20';
    };

    // Normalized group tree from backend (`category`/`subGroups`/`totalCount` or `name`/`subgroups`/`count`)
    const activeGroupTree = (Array.isArray(accountGroupsTree) ? accountGroupsTree : []).map((grp) => ({
        name: grp.name || grp.category || '',
        count: grp.count ?? grp.totalCount ?? 0,
        subgroups: grp.subgroups || grp.subGroups || []
    }));

    return (
        <div className="space-y-5">
            {/* 1. Top 6 Summary KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {/* Total Accounts */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl theme-badge border flex items-center justify-center">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Accounts</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {accountsSummary.totalAccounts ?? accountsTotal}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-600 mt-0.5">
                            Active: {accountsSummary.activeAccounts ?? accountsTotal}
                        </div>
                    </div>
                </div>

                {/* Assets */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl theme-badge border flex items-center justify-center">
                            <Building2 className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Assets</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(accountsSummary.assetsBalance ?? accountsSummary.assets?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Liabilities */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                            <Scale className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Liabilities</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(accountsSummary.liabilitiesBalance ?? accountsSummary.liabilities?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Equity */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl theme-badge border flex items-center justify-center">
                            <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Equity</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(accountsSummary.equityBalance ?? accountsSummary.equity?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Income */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Income</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(accountsSummary.incomeBalance ?? accountsSummary.income?.amount ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Expenses */}
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                            <Wallet className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Expenses</span>
                    </div>
                    <div className="mt-3">
                        <div className="text-xl font-black text-slate-900 dark:text-white">
                            {formatCurrency(accountsSummary.expensesBalance ?? accountsSummary.expenses?.amount ?? 0)}
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Main 3-Column Layout: Groups Tree (3 cols), Accounts Table (6 cols), Side Quick Actions & Summary (3 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 2A. Left Column: Account Groups Hierarchical Tree */}
                <div className="lg:col-span-3 bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Account Groups
                        </h4>
                        {selectedGroupNode && (
                            <button
                                onClick={() => setSelectedGroupNode(null)}
                                className="text-[10px] font-bold theme-text hover:underline cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="space-y-1.5 text-xs">
                        {activeGroupTree.map((grp) => {
                            const isExpanded = Boolean(expandedGroupNodes[grp.name]);
                            const isSelected = selectedGroupNode === grp.name;

                            return (
                                <div key={grp.name} className="space-y-1">
                                    <div
                                        onClick={() => {
                                            toggleGroupNode(grp.name);
                                            setSelectedGroupNode(grp.name);
                                        }}
                                        className={`p-2 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                                            isSelected
                                                ? 'theme-bg-soft theme-text font-black'
                                                : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 font-extrabold'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            {isExpanded ? (
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                            ) : (
                                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                            )}
                                            <FolderOpen className="w-3.5 h-3.5 theme-text" />
                                            <span>{grp.name} ({grp.count ?? 0})</span>
                                        </div>
                                    </div>

                                    {/* Subgroups */}
                                    {isExpanded && grp.subgroups && grp.subgroups.length > 0 && (
                                        <div className="pl-6 space-y-1 border-l border-slate-100 dark:border-white/5 ml-3.5">
                                            {grp.subgroups.map((sub) => {
                                                const isSubSelected = selectedGroupNode === sub.name;
                                                return (
                                                    <div
                                                        key={sub.name}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedGroupNode(sub.name);
                                                        }}
                                                        className={`p-1.5 rounded-lg text-[11px] flex items-center justify-between cursor-pointer transition-colors ${
                                                            isSubSelected
                                                                ? 'theme-bg-soft theme-text font-bold'
                                                                : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400 font-medium'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-1.5">
                                                            <Folder className="w-3 h-3 text-slate-400" />
                                                            <span>{sub.name} ({sub.count ?? 0})</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 2B. Middle Column: Filterable Accounts Table */}
                <div className="lg:col-span-6 bg-white dark:bg-[#121622] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden flex flex-col justify-between">
                    <div>
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">Chart of Accounts</h3>
                                    <p className="text-[11px] text-slate-400">List of all financial accounts used for accounting and reporting.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={onImport}
                                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>Import</span>
                                    </button>
                                    <button
                                        onClick={onOpenAddAccount}
                                        className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add Account</span>
                                    </button>
                                </div>
                            </div>

                            {/* Filters Row */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                <div className="col-span-2 relative">
                                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search account (name / code)..."
                                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>

                                <div>
                                    <select
                                        value={selectedGroup}
                                        onChange={(e) => setSelectedGroup(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        {ACCOUNT_GROUPS.map(g => (
                                            <option key={g.key} value={g.key} className="bg-white dark:bg-[#121622]">{g.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        {ACCOUNT_STATUSES.map(s => (
                                            <option key={s.key} value={s.key} className="bg-white dark:bg-[#121622]">{s.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Accounts Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2.5 px-3">#</th>
                                        <th className="py-2.5 px-2">Account Code</th>
                                        <th className="py-2.5 px-2">Account Name</th>
                                        <th className="py-2.5 px-2 text-center">Group</th>
                                        <th className="py-2.5 px-2">Type</th>
                                        <th className="py-2.5 px-2 text-center">Status</th>
                                        <th className="py-2.5 px-2 text-right">Balance (₹)</th>
                                        <th className="py-2.5 px-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-slate-400">
                                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 theme-text" />
                                                <span className="font-bold">Loading chart of accounts...</span>
                                            </td>
                                        </tr>
                                    ) : accounts.length > 0 ? (
                                        accounts.map((acc, idx) => (
                                            <tr key={acc.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-3 px-3 font-bold text-slate-400">{idx + 1 + (currentPage - 1) * pageSize}</td>
                                                <td className="py-3 px-2 font-mono font-black text-slate-900 dark:text-white">
                                                    {acc.accountCode}
                                                </td>
                                                <td className="py-3 px-2 font-extrabold text-slate-900 dark:text-white">
                                                    {acc.accountName}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${getGroupBadgeClass(acc.accountGroup || acc.group)}`}>
                                                        {acc.accountGroup || acc.group}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 font-bold text-slate-600 dark:text-slate-400">
                                                    {acc.accountType || acc.type}
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <button
                                                        onClick={() => onToggleStatus(acc)}
                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border cursor-pointer ${
                                                            acc.isActive !== false
                                                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                                : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400 border-transparent'
                                                        }`}
                                                    >
                                                        {acc.isActive !== false ? 'Active' : 'Inactive'}
                                                    </button>
                                                </td>
                                                <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">
                                                    {formatCurrency(acc.balance ?? acc.openingBalance ?? 0)}
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            onClick={() => onEditAccount(acc)}
                                                            className="p-1 rounded-lg text-slate-400 theme-hover-soft transition-colors cursor-pointer"
                                                            title="Edit Account"
                                                        >
                                                            <Edit2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        {!acc.isSystemAccount && (
                                                            <button
                                                                onClick={() => onDeleteAccount(acc)}
                                                                className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                                                title="Delete / Deactivate"
                                                            >
                                                                <XCircle className="w-3.5 h-3.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-slate-400 font-bold">
                                                No accounts found matching this filter
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination Bar */}
                    <div className="px-4 py-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
                        <span>Showing 1–{Math.min(pageSize, accounts.length)} of {accountsTotal} accounts</span>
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

                {/* 2C. Right Column: Quick Actions, Accounts Summary & Tip (2.5 cols) */}
                <div className="lg:col-span-3 space-y-4">
                    {/* Quick Actions Panel */}
                    <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Quick Actions
                        </h4>

                        <div className="space-y-1.5 text-xs">
                            <button
                                onClick={onOpenAddAccount}
                                className="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Plus className="w-4 h-4 theme-text" />
                                    <span>Add New Account</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={onOpenAddAccount}
                                className="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Folder className="w-4 h-4 theme-text" />
                                    <span>Create Account Group</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={onImport}
                                className="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Upload className="w-4 h-4 theme-text" />
                                    <span>Import Accounts (Excel)</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>

                            <button
                                onClick={onExport}
                                className="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 theme-hover-soft border border-slate-200/80 dark:border-white/10 flex items-center justify-between text-slate-700 dark:text-slate-300 font-extrabold transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2">
                                    <Download className="w-4 h-4 theme-text" />
                                    <span>Export Chart of Accounts</span>
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                        </div>
                    </div>

                    {/* Accounts Summary Box */}
                    <div className="bg-white dark:bg-[#121622] rounded-3xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Accounts Summary
                        </h4>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-sky-500" /> Assets</span>
                                <span className="font-black text-slate-900 dark:text-white">{accountsSummary.assetsCount ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span className="flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-amber-500" /> Liabilities</span>
                                <span className="font-black text-slate-900 dark:text-white">{accountsSummary.liabilitiesCount ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 theme-text" /> Equity</span>
                                <span className="font-black text-slate-900 dark:text-white">{accountsSummary.equityCount ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Income</span>
                                <span className="font-black text-slate-900 dark:text-white">{accountsSummary.incomeCount ?? 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span className="flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5 text-rose-500" /> Expenses</span>
                                <span className="font-black text-slate-900 dark:text-white">{accountsSummary.expensesCount ?? 0}</span>
                            </div>

                            <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
                                <span className="font-extrabold theme-text">Total Accounts</span>
                                <span className="text-sm font-black theme-text">{accountsSummary.totalAccounts ?? accountsTotal}</span>
                            </div>
                        </div>
                    </div>

                    {/* Pro Tip Box */}
                    <div className="p-4 rounded-3xl theme-panel-tint border space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 theme-text font-black">
                            <Sparkles className="w-4 h-4" />
                            <span>Tip</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                            The Chart of Accounts is the backbone of your accounting. Keep it organized and aligned with your gym's operations.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChartOfAccountsTab;
