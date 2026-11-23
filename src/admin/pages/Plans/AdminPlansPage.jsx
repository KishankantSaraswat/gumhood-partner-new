import React, { useMemo } from 'react';
import {
    RefreshCw, Edit2, Trash2, Shield, Users, GitBranch, Layers, CheckCircle2, Sparkles, CreditCard
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    ConfirmDialog,
    AnimatedTabs,
    FormFooter,
    SearchableSelect,
    sanitizeText
} from '../../../common';
import { PLAN_FORM_TABS, useAdminPlansLogic } from './adminPlans.logic';

const FEATURE_OPTIONS = [
    { key: 'allowMultiBranch', label: 'Multi-Branch Operations', desc: 'Allows creating and switching across multiple branches' },
    { key: 'allowBranchPermissions', label: 'Per-Branch RBAC Matrix', desc: 'Allows assigning branch-specific staff roles and overrides' },
    { key: 'allowDynamicPaymentGateway', label: 'Online PG Collection', desc: 'Member payments via Cashfree/Razorpay payment links' },
    { key: 'allowFinancialAccounting', label: 'Accounting & Tax Master', desc: 'Chart of accounts, journals, P&L, balance sheet and GST slabs' },
    { key: 'allowWorkoutManagement', label: 'Workout & Exercise Suite', desc: 'Training templates and member workout tracking' },
    { key: 'allowCustomBranding', label: 'Custom White-Label Portal', desc: 'Custom domain and company banner branding' },
    { key: 'allowReportsExport', label: 'Excel / CSV Reports Export', desc: 'Export permission across operational tables' }
];

const formatQuota = (val) => (val === null || val === undefined || Number(val) < 0 ? 'Unlimited' : String(val));

export const AdminPlansPage = () => {
    const {
        viewMode,
        setViewMode,
        formTab,
        setFormTab,
        clientMenus,
        loading,
        submitting,
        searchText,
        setSearchText,
        statusFilter,
        setStatusFilter,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        filteredPlans,
        paginatedPlans,
        editingId,
        setEditingId,
        formData,
        planRights,
        errors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        loadPlans,
        handleOpenCreate,
        handleOpenEdit,
        handleFieldChange,
        handleFeatureToggle,
        handleRightToggle,
        handleColumnRightToggle,
        handleSubmit,
        handleConfirmDelete
    } = useAdminPlansLogic();

    const pricingPreview = useMemo(() => {
        const base = Number(formData.price || 0);
        const discPct = Math.max(0, Math.min(100, Number(formData.discountPercent || 0)));
        const taxPct = Math.max(0, Number(formData.taxPercent ?? 18));
        const discountAmt = Math.round(((base * discPct) / 100 + Number.EPSILON) * 100) / 100;
        const afterDiscount = Math.round((base - discountAmt + Number.EPSILON) * 100) / 100;
        const taxAmount = formData.isTaxInclusive
            ? Math.round((afterDiscount - afterDiscount / (1 + taxPct / 100) + Number.EPSILON) * 100) / 100
            : Math.round(((afterDiscount * taxPct) / 100 + Number.EPSILON) * 100) / 100;
        const totalPayable = formData.isTaxInclusive
            ? afterDiscount
            : Math.round((afterDiscount + taxAmount + Number.EPSILON) * 100) / 100;
        return { base, discPct, discountAmt, taxPct, taxAmount, totalPayable };
    }, [formData.price, formData.discountPercent, formData.taxPercent, formData.isTaxInclusive]);

    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Actions',
            align: 'center',
            width: '140px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleOpenEdit(row, 'rights')}
                        className="px-2 py-0.5 rounded-lg border border-theme-light bg-theme-light text-theme-primary hover:brightness-95 transition-all cursor-pointer flex items-center gap-1 font-bold text-[11px]"
                        title="Configure Included Menu Rights"
                    >
                        <Shield className="w-3 h-3" />
                        <span>Rights</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleOpenEdit(row, 'pricing')}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:text-theme-primary hover:border-theme-primary transition-all cursor-pointer"
                        title="Edit Plan"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {row.isActive && (
                        <button
                            type="button"
                            onClick={() => setDeleteModal({ isOpen: true, id: row.id, name: row.name })}
                            className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                            title="Deactivate Plan"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )
        },
        {
            key: 'name',
            title: 'Plan',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="py-0.5">
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => handleOpenEdit(row, 'pricing')}
                            className="font-bold text-theme-primary hover:underline text-xs cursor-pointer"
                        >
                            {row.name}
                        </button>
                        {row.isPopular && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                <Sparkles className="w-2.5 h-2.5" />
                                Popular
                            </span>
                        )}
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono">
                        {row.code || `PLAN_${row.id}`} • {row.duration} days ({row.billingCycle || 'monthly'})
                    </p>
                </div>
            )
        },
        {
            key: 'price',
            title: 'Pricing & GST',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="text-xs">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                        ₹{Number(row.pricing?.totalPayable ?? row.price ?? 0).toLocaleString('en-IN')}
                        <span className="text-[10px] font-normal text-slate-400 ml-1">
                            (Base ₹{Number(row.price || 0).toLocaleString('en-IN')} + {row.taxPercent ?? 18}% GST)
                        </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                        Trial: {row.trialDays || 0}d • Grace: {row.graceDays ?? 5}d
                    </p>
                </div>
            )
        },
        {
            key: 'quotas',
            title: 'Plan Quotas',
            align: 'left',
            render: (row) => (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold">
                        <GitBranch className="w-3 h-3 text-theme-primary" />
                        Branches: {formatQuota(row.maxBranches)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold">
                        <Users className="w-3 h-3 text-theme-primary" />
                        Staff: {formatQuota(row.maxStaffUsers)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold">
                        Members: {formatQuota(row.maxMembers)}
                    </span>
                </div>
            )
        },
        {
            key: 'includedMenusCount',
            title: 'Modules & Companies',
            align: 'left',
            render: (row) => (
                <div className="text-xs space-y-0.5">
                    <span className="font-semibold text-theme-primary block">
                        {row.includedMenusCount || 0} Client Modules
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                        {row.subscribersCount || 0} Active Companies
                    </span>
                </div>
            )
        },
        {
            key: 'isActive',
            title: 'Status',
            align: 'left',
            width: '100px',
            render: (row) => (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    row.isActive
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-500 border-slate-200 dark:border-white/10'
                }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${row.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {row.isActive ? 'Active' : 'Inactive'}
                </span>
            )
        }
    ], [handleOpenEdit, setDeleteModal]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
                <PageTabs
                    activeTab={viewMode}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingId) handleOpenCreate();
                            else setViewMode('form');
                        } else {
                            setViewMode('list');
                        }
                    }}
                    isEditing={Boolean(editingId)}
                    listLabel="All Plans"
                    addLabel="Add Plan"
                    editLabel="Edit Plan"
                    layoutId="admin-plans-tabs"
                />

                {viewMode === 'list' && (
                    <button
                        type="button"
                        onClick={loadPlans}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                        <span>Refresh</span>
                    </button>
                )}
            </div>

            {viewMode === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    <div className="shrink-0">
                        <FilterPanel
                            title="Filters"
                            onApply={() => pagination.resetPagination()}
                            onReset={() => {
                                setSearchText('');
                                setStatusFilter('all');
                                pagination.resetPagination();
                            }}
                        >
                            <input
                                type="text"
                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                placeholder="Search plan name or code..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Status: All' },
                                    { value: 'active', label: 'Active Plans' },
                                    { value: 'inactive', label: 'Inactive Plans' }
                                ]}
                                value={statusFilter}
                                onChange={(v) => setStatusFilter(v || 'all')}
                                placeholder="Status"
                            />
                        </FilterPanel>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="admin-saas-plans-table"
                            columns={columns}
                            data={paginatedPlans}
                            loading={loading}
                            emptyMessage="No subscription plans found."
                            showSno={true}
                            sorting={{ sortKey, sortDirection, onSort: handleSort }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredPlans.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredPlans.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50]
                            }}
                        />
                    </div>
                </div>
            )}

            {viewMode === 'form' && (
                <form
                    onSubmit={handleSubmit}
                    className="flex-1 min-h-0 flex flex-col w-full"
                >
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 shadow-xs space-y-3">
                            <div className="pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-2.5">
                                <div className="w-full max-w-2xl">
                                    <AnimatedTabs
                                        tabs={PLAN_FORM_TABS}
                                        activeTab={formTab}
                                        onChange={setFormTab}
                                    />
                                </div>
                                {editingId && (
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-theme-primary cursor-pointer px-3 py-1.5 rounded-xl bg-theme-light border border-theme-light">
                                        <input
                                            type="checkbox"
                                            checked={formData.syncSubscribedCompanies}
                                            onChange={(e) => handleFieldChange('syncSubscribedCompanies', e.target.checked)}
                                            className="w-3.5 h-3.5 rounded accent-[var(--app-primary)] cursor-pointer"
                                        />
                                        <span>Resync module rights to subscribed companies</span>
                                    </label>
                                )}
                            </div>

                            <div className="space-y-3 pt-0.5">
                            {formTab === 'pricing' && (
                                <div className="space-y-3 animate-fade-in">
                                    <div className="p-3 rounded-xl border border-theme-light bg-theme-light flex flex-wrap items-center justify-between gap-2.5">
                                        <div className="flex items-center gap-2.5">
                                            <CreditCard className="w-4 h-4 text-theme-primary shrink-0" />
                                            <div>
                                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Plan Identity, Billing Cycle & Tax Pricing</h4>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400">Configure client billing duration, trial/grace days, and GST rules</p>
                                            </div>
                                        </div>
                                        <div className="px-3 py-1.5 rounded-xl bg-white/85 dark:bg-[#161a26] border border-theme-light text-xs font-bold text-slate-800 dark:text-slate-100 flex flex-wrap items-center gap-2">
                                            <span className="text-slate-500 dark:text-slate-400 font-semibold">Live Client Total:</span>
                                            <span>Base ₹{pricingPreview.base.toLocaleString('en-IN')}</span>
                                            {pricingPreview.discountAmt > 0 && (
                                                <span className="text-emerald-600 dark:text-emerald-400">- ₹{pricingPreview.discountAmt.toLocaleString('en-IN')} Disc</span>
                                            )}
                                            <span className="text-slate-500 dark:text-slate-400">+ {pricingPreview.taxPct}% GST (₹{pricingPreview.taxAmount.toLocaleString('en-IN')})</span>
                                            <span className="text-theme-primary font-black">= ₹{pricingPreview.totalPayable.toLocaleString('en-IN')} / {formData.duration || 30}d</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Plan Name <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => handleFieldChange('name', sanitizeText(e.target.value))}
                                                placeholder="e.g. Growth Multi-Branch"
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                            {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Plan Code
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.code}
                                                onChange={(e) => handleFieldChange('code', e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'))}
                                                placeholder="e.g. GROWTH"
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-mono outline-none theme-input"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Tagline
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.tagline}
                                                onChange={(e) => handleFieldChange('tagline', sanitizeText(e.target.value))}
                                                placeholder="Short value proposition"
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Billing Cycle
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'monthly', label: 'Monthly (30 days)' },
                                                    { value: 'quarterly', label: 'Quarterly (90 days)' },
                                                    { value: 'half_yearly', label: 'Half Yearly (180 days)' },
                                                    { value: 'yearly', label: 'Yearly (365 days)' },
                                                    { value: 'custom', label: 'Custom Days' }
                                                ]}
                                                value={formData.billingCycle}
                                                onChange={(val) => handleFieldChange('billingCycle', val || 'monthly')}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Validity Duration (Days) <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={formData.duration}
                                                onChange={(e) => handleFieldChange('duration', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                            {errors.duration && <p className="text-[11px] text-rose-500 mt-1">{errors.duration}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Trial Period (Days)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formData.trialDays}
                                                onChange={(e) => handleFieldChange('trialDays', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Grace Period After Expiry (Days)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formData.graceDays}
                                                onChange={(e) => handleFieldChange('graceDays', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Base Price (₹) <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={formData.price}
                                                onChange={(e) => handleFieldChange('price', e.target.value)}
                                                placeholder="e.g. 2499"
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                            {errors.price && <p className="text-[11px] text-rose-500 mt-1">{errors.price}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Discount (%)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={formData.discountPercent}
                                                onChange={(e) => handleFieldChange('discountPercent', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                GST / Tax (%)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={formData.taxPercent}
                                                onChange={(e) => handleFieldChange('taxPercent', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                            {errors.taxPercent && <p className="text-[11px] text-rose-500 mt-1">{errors.taxPercent}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Display Order
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.sortOrder}
                                                onChange={(e) => handleFieldChange('sortOrder', e.target.value)}
                                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Plan Description
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={formData.description}
                                            onChange={(e) => handleFieldChange('description', sanitizeText(e.target.value))}
                                            placeholder="Summary shown on upgrade cards..."
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input resize-none"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-6 pt-1">
                                        {[
                                            { key: 'isTaxInclusive', label: 'Price includes GST' },
                                            { key: 'isPopular', label: 'Highlight as Popular' },
                                            { key: 'isPublic', label: 'Show in Client Self-Service Upgrade Catalog' },
                                            { key: 'isActive', label: 'Plan Active' }
                                        ].map((item) => (
                                            <label key={item.key} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(formData[item.key])}
                                                    onChange={(e) => handleFieldChange(item.key, e.target.checked)}
                                                    className="w-4 h-4 rounded accent-[var(--app-primary)] cursor-pointer"
                                                />
                                                <span>{item.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {formTab === 'quotas' && (
                                <div className="space-y-3.5 animate-fade-in">
                                    <div className="p-3 rounded-xl border border-theme-light bg-theme-light flex items-center gap-2.5">
                                        <Layers className="w-4 h-4 text-theme-primary shrink-0" />
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Resource Quotas & Feature Capabilities</h4>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">Set branch, staff, and member ceilings and toggle SaaS capabilities enforced across client portals</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        {[
                                            { label: 'Max Branches', key: 'maxBranches', unlimKey: 'unlimitedBranches' },
                                            { label: 'Max Staff Users', key: 'maxStaffUsers', unlimKey: 'unlimitedStaffUsers' },
                                            { label: 'Max Active Members', key: 'maxMembers', unlimKey: 'unlimitedMembers' },
                                            { label: 'Max Membership Plans', key: 'maxMembershipPlans', unlimKey: 'unlimitedMembershipPlans' }
                                        ].map((q) => (
                                            <div key={q.key} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{q.label}</span>
                                                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-theme-primary cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData[q.unlimKey]}
                                                            onChange={(e) => handleFieldChange(q.unlimKey, e.target.checked)}
                                                            className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                                        />
                                                        <span>Unlimited</span>
                                                    </label>
                                                </div>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    disabled={formData[q.unlimKey]}
                                                    value={formData[q.unlimKey] ? '' : formData[q.key]}
                                                    placeholder={formData[q.unlimKey] ? 'Unlimited' : 'Limit'}
                                                    onChange={(e) => handleFieldChange(q.key, e.target.value)}
                                                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 disabled:opacity-50 outline-none theme-input"
                                                />
                                                {errors[q.key] && <p className="text-[11px] text-rose-500">{errors[q.key]}</p>}
                                            </div>
                                        ))}
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-1.5">
                                            <Layers className="w-4 h-4 text-theme-primary" />
                                            <span>Feature Capabilities Included in This Plan</span>
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                            {FEATURE_OPTIONS.map((f) => (
                                                <label
                                                    key={f.key}
                                                    className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-theme-primary bg-white dark:bg-[#161a26] cursor-pointer transition-colors"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={Boolean(formData.featuresJson?.[f.key])}
                                                        onChange={(e) => handleFeatureToggle(f.key, e.target.checked)}
                                                        className="w-4 h-4 mt-0.5 accent-[var(--app-primary)] cursor-pointer shrink-0"
                                                    />
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{f.label}</p>
                                                        <p className="text-[11px] text-slate-400 mt-0.5">{f.desc}</p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {formTab === 'rights' && (
                                <div className="space-y-2.5 animate-fade-in">
                                    <div className="p-3 rounded-xl bg-theme-light border border-theme-light flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-semibold">
                                            <CheckCircle2 className="w-4 h-4 text-theme-primary shrink-0" />
                                            <span>Selected client menus are automatically synced into Company Permissions when a gym subscribes or upgrades to this plan.</span>
                                        </div>
                                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-[#161a26] text-theme-primary border border-theme-light">
                                            {clientMenus.length} Client Menus
                                        </span>
                                    </div>

                                    <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                                        <div className="max-h-[420px] overflow-y-auto custom-scrollbar">
                                            <table className="w-full text-left text-xs border-collapse">
                                                <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#161a26] border-b border-slate-200 dark:border-white/10">
                                                    <tr className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                                        <th className="px-3 py-2.5">Client Menu / Page</th>
                                                        {[
                                                            { key: 'view_right', label: 'View' },
                                                            { key: 'add_right', label: 'Add' },
                                                            { key: 'edit_right', label: 'Edit' },
                                                            { key: 'excel_right', label: 'Excel' },
                                                            { key: 'delete_right', label: 'Delete' },
                                                            { key: 'all', label: 'All' }
                                                        ].map((col) => (
                                                            <th key={col.key} className="px-2.5 py-2.5 text-center w-20">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleColumnRightToggle(col.key)}
                                                                    className="hover:text-theme-primary font-bold cursor-pointer transition-colors"
                                                                    title={`Toggle all ${col.label}`}
                                                                >
                                                                    {col.label}
                                                                </button>
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                    {clientMenus.map((m) => {
                                                        const r = planRights[String(m.id)] || {};
                                                        const rowAll = Boolean(r.view_right && r.add_right && r.edit_right && r.excel_right && r.delete_right);
                                                        return (
                                                            <tr
                                                                key={m.id}
                                                                className={`hover:bg-slate-50 dark:hover:bg-white/[0.03] ${!m.parentId ? 'bg-slate-50/70 dark:bg-white/[0.025]' : ''}`}
                                                            >
                                                                <td className="px-3 py-2">
                                                                    <span className={`${!m.parentId ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-200'}`}>
                                                                        {m.parentId ? '↳ ' : ''}{m.menuName}
                                                                    </span>
                                                                    <span className="text-[10px] font-mono text-slate-400 ml-2">{m.route}</span>
                                                                </td>
                                                                {['view_right', 'add_right', 'edit_right', 'excel_right', 'delete_right'].map((k) => (
                                                                    <td key={k} className="px-2.5 py-2 text-center">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={Boolean(r[k])}
                                                                            onChange={(e) => handleRightToggle(m.id, k, e.target.checked)}
                                                                            className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                                                        />
                                                                    </td>
                                                                ))}
                                                                <td className="px-2.5 py-2 text-center bg-slate-50/50 dark:bg-white/[0.01]">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={rowAll}
                                                                        onChange={(e) => handleRightToggle(m.id, 'all', e.target.checked)}
                                                                        className="w-3.5 h-3.5 accent-[var(--app-primary)] cursor-pointer"
                                                                    />
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                    <FormFooter
                        onCancel={() => {
                            setViewMode('list');
                            setEditingId(null);
                        }}
                        isEditing={Boolean(editingId)}
                        isSubmitting={submitting}
                    />
                </form>
            )}

            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Deactivate Subscription Plan?"
                message={`Are you sure you want to deactivate "${deleteModal.name}"? Existing companies on this plan remain unaffected until renewal.`}
                confirmText="Deactivate Plan"
                cancelText="Cancel"
                type="danger"
            />
        </div>
    );
};

export default AdminPlansPage;
