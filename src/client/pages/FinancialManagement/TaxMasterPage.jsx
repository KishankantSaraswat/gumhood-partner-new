import React, { useMemo } from 'react';
import {
    Percent,
    RefreshCw,
    Edit2,
    Trash2,
    Power,
    Star,
    Receipt
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    ConfirmDialog,
    FormFooter,
    SearchableSelect,
    StatusBadge
} from '@/common';
import { useTaxMasterLogic } from './taxMaster.logic';

export const TaxMasterPage = ({ gym }) => {
    const {
        activeTab,
        setActiveTab,
        stats,
        loading,
        submitting,
        filterSearch,
        setFilterSearch,
        filterStatus,
        setFilterStatus,
        filterApplicable,
        setFilterApplicable,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingTax,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchTaxes,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleRateChange,
        handleTaxTypeChange,
        handleSubmitTaxForm,
        handleToggleStatus,
        handleSetDefault,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredTaxes,
        paginatedTaxes,
        samplePreview
    } = useTaxMasterLogic({ gym });

    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            align: 'center',
            width: '130px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="Edit tax slab"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSetDefault(row)}
                        disabled={Boolean(row.isDefault && row.isActive)}
                        className={`p-1 rounded-lg border border-slate-200 dark:border-white/10 transition-all ${
                            row.isDefault
                                ? 'theme-badge cursor-default'
                                : 'text-slate-400 theme-hover-soft cursor-pointer'
                        }`}
                        title={row.isDefault ? 'Default tax slab' : 'Set as default tax'}
                    >
                        <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleToggleStatus(row)}
                        className={`p-1 rounded-lg border border-slate-200 dark:border-white/10 transition-all cursor-pointer ${
                            row.isActive
                                ? 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                        title={row.isActive ? 'Deactivate tax slab' : 'Activate tax slab'}
                    >
                        <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                        title="Delete tax slab"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            key: 'taxName',
            title: 'Tax Name & Code',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="flex flex-col py-0.5">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                            {row.taxName}
                        </span>
                        {row.isDefault && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold theme-badge border">
                                Default
                            </span>
                        )}
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                        {row.taxCode}
                    </span>
                </div>
            )
        },
        {
            key: 'taxType',
            title: 'Type & Mode',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {row.taxType}
                    </span>
                    <span className="text-[11px] text-slate-400">
                        {row.calculationMode === 'INCLUSIVE' ? 'Tax inclusive' : 'Tax exclusive'}
                    </span>
                </div>
            )
        },
        {
            key: 'rate',
            title: 'Rate & Breakdown',
            align: 'left',
            sortable: true,
            render: (row) => {
                const rateNum = Number(row.rate || 0);
                return (
                    <div className="flex flex-col">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                            {rateNum}%
                        </span>
                        <span className="text-[11px] text-slate-400">
                            {row.taxType === 'GST'
                                ? `CGST ${Number(row.cgstRate || 0)}% + SGST ${Number(row.sgstRate || 0)}%`
                                : row.taxType === 'IGST'
                                    ? `IGST ${Number(row.igstRate || 0)}%`
                                    : 'Flat tax'}
                        </span>
                    </div>
                );
            }
        },
        {
            key: 'applicableTo',
            title: 'Applicable To',
            align: 'left',
            sortable: true,
            render: (row) => (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                    {row.applicableTo === 'ALL' ? 'All modules' : row.applicableTo}
                </span>
            )
        },
        {
            key: 'hsnSacCode',
            title: 'HSN / SAC',
            align: 'left',
            render: (row) => (
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    {row.hsnSacCode || '—'}
                </span>
            )
        },
        {
            key: 'isActive',
            title: 'Status',
            align: 'center',
            width: '100px',
            render: (row) => (
                <StatusBadge status={Boolean(row.isActive)} />
            )
        }
    ], [handleEditClick, handleSetDefault, handleToggleStatus, handleDeleteClick]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            {/* Top Bar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingTax) {
                                handleCreateClick();
                            } else {
                                setActiveTab('form');
                            }
                        } else {
                            handleCancelForm();
                        }
                    }}
                    isEditing={Boolean(editingTax)}
                    listLabel="All Taxes"
                    addLabel="Add Tax"
                    editLabel="Edit Tax"
                    extraTabs={[]}
                    layoutId="tax-master-tabs"
                />

                {activeTab === 'list' && (
                    <div className="flex items-center gap-2">
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                            <span className="text-slate-500">
                                Active: <strong className="text-emerald-500">{stats.activeCount}</strong>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500">
                                Default: <strong className="theme-text">{stats.defaultTax ? `${stats.defaultTax.taxName} (${Number(stats.defaultTax.rate)}%)` : 'None'}</strong>
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={fetchTaxes}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin theme-text' : ''}`} />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                )}
            </div>

            {/* LIST TAB */}
            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    <div className="shrink-0">
                        <FilterPanel
                            title="Filters"
                            onApply={fetchTaxes}
                            onReset={handleResetFilters}
                        >
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-focus-ring transition-all"
                                placeholder="Search by tax name, code, HSN/SAC..."
                                value={filterSearch}
                                onChange={(e) => setFilterSearch(e.target.value)}
                            />

                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Applicable: All' },
                                    { value: 'ALL', label: 'All modules' },
                                    { value: 'MEMBERSHIP', label: 'Membership' },
                                    { value: 'RENEWAL', label: 'Renewal' },
                                    { value: 'PRODUCT', label: 'Product' },
                                    { value: 'PT', label: 'Personal Training' }
                                ]}
                                value={filterApplicable}
                                onChange={(val) => setFilterApplicable(val || 'all')}
                                placeholder="Applicable To"
                            />

                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Status: All' },
                                    { value: 'active', label: 'Active' },
                                    { value: 'inactive', label: 'Inactive' }
                                ]}
                                value={filterStatus}
                                onChange={(val) => setFilterStatus(val || 'all')}
                                placeholder="Status"
                            />
                        </FilterPanel>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="tax-master-table"
                            columns={columns}
                            data={paginatedTaxes}
                            loading={loading}
                            emptyMessage="No tax slabs configured."
                            showSno={true}
                            sorting={{
                                sortKey,
                                sortDirection,
                                onSort: handleSort
                            }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredTaxes.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredTaxes.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50]
                            }}
                        />
                    </div>
                </div>
            )}

            {/* FORM TAB */}
            {activeTab === 'form' && (
                <form onSubmit={handleSubmitTaxForm} className="flex-1 min-h-0 flex flex-col" autoComplete="off">
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            <div>
                                    <h3 className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                                        <Percent className="w-3.5 h-3.5 theme-text" />
                                        <span>Tax Slab Configuration</span>
                                    </h3>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Tax Code<span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. GST_18"
                                                value={formData.taxCode}
                                                onChange={(e) => setFormData({ ...formData, taxCode: e.target.value.toUpperCase() })}
                                                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                            />
                                            {formErrors.taxCode && <p className="text-rose-500 text-[11px] mt-1">{formErrors.taxCode}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Tax Name<span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Standard GST 18%"
                                                value={formData.taxName}
                                                onChange={(e) => setFormData({ ...formData, taxName: e.target.value })}
                                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                            />
                                            {formErrors.taxName && <p className="text-rose-500 text-[11px] mt-1">{formErrors.taxName}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Tax Type
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'GST', label: 'GST (CGST + SGST)' },
                                                    { value: 'IGST', label: 'IGST (Interstate)' },
                                                    { value: 'VAT', label: 'VAT' },
                                                    { value: 'SERVICE_TAX', label: 'Service Tax' },
                                                    { value: 'CUSTOM', label: 'Custom Tax' }
                                                ]}
                                                value={formData.taxType}
                                                onChange={(val) => handleTaxTypeChange(val || 'GST')}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Total Tax Rate (%)<span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={formData.rate}
                                                onChange={(e) => handleRateChange(e.target.value)}
                                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                            />
                                            {formErrors.rate && <p className="text-rose-500 text-[11px] mt-1">{formErrors.rate}</p>}
                                        </div>

                                        {formData.taxType === 'GST' && (
                                            <>
                                                <div>
                                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                        CGST (%)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        step="0.01"
                                                        value={formData.cgstRate}
                                                        onChange={(e) => setFormData({ ...formData, cgstRate: e.target.value })}
                                                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                                    />
                                                    {formErrors.cgstRate && <p className="text-rose-500 text-[11px] mt-1">{formErrors.cgstRate}</p>}
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                        SGST (%)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        step="0.01"
                                                        value={formData.sgstRate}
                                                        onChange={(e) => setFormData({ ...formData, sgstRate: e.target.value })}
                                                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {formData.taxType === 'IGST' && (
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                    IGST (%)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    step="0.01"
                                                    value={formData.igstRate}
                                                    onChange={(e) => setFormData({ ...formData, igstRate: e.target.value })}
                                                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                                />
                                                {formErrors.igstRate && <p className="text-rose-500 text-[11px] mt-1">{formErrors.igstRate}</p>}
                                            </div>
                                        )}

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Calculation Mode
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'EXCLUSIVE', label: 'Exclusive (Added on top of price)' },
                                                    { value: 'INCLUSIVE', label: 'Inclusive (Included inside price)' }
                                                ]}
                                                value={formData.calculationMode}
                                                onChange={(val) => setFormData({ ...formData, calculationMode: val || 'EXCLUSIVE' })}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Applicable To
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'ALL', label: 'All transactions' },
                                                    { value: 'MEMBERSHIP', label: 'Membership plans' },
                                                    { value: 'RENEWAL', label: 'Renewals only' },
                                                    { value: 'PRODUCT', label: 'Products & retail' },
                                                    { value: 'PT', label: 'Personal training' }
                                                ]}
                                                value={formData.applicableTo}
                                                onChange={(val) => setFormData({ ...formData, applicableTo: val || 'ALL' })}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                HSN / SAC Code
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 999723"
                                                value={formData.hsnSacCode}
                                                onChange={(e) => setFormData({ ...formData, hsnSacCode: e.target.value })}
                                                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                            />
                                            {formErrors.hsnSacCode && <p className="text-rose-500 text-[11px] mt-1">{formErrors.hsnSacCode}</p>}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-100 dark:border-white/5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                                Description (Optional)
                                            </label>
                                            <textarea
                                                rows={2}
                                                placeholder="Describe when staff should use this tax slab..."
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-focus-ring"
                                            />
                                        </div>
                                        <div className="flex flex-wrap items-center gap-5">
                                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.isDefault}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        isDefault: e.target.checked,
                                                        isActive: e.target.checked ? true : formData.isActive
                                                    })}
                                                    className="rounded border-slate-300 theme-checkbox"
                                                />
                                                <span>Set as default tax for new plans & renewals</span>
                                            </label>

                                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.isActive}
                                                    disabled={formData.isDefault}
                                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                                    className="rounded border-slate-300 theme-checkbox"
                                                />
                                                <span>Active</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Sample Calculation Box */}
                                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-2 text-xs">
                                        <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                                            <Receipt className="w-3.5 h-3.5 theme-text" />
                                            <span>Live Example on ₹1,000 Plan ({formData.calculationMode === 'INCLUSIVE' ? 'Inclusive' : 'Exclusive'})</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 pt-1">
                                            <div className="p-2 rounded-lg bg-white dark:bg-[#161a26] border border-slate-100 dark:border-white/5">
                                                <span className="text-[11px] text-slate-400 block">Taxable Value</span>
                                                <span className="font-bold text-slate-900 dark:text-white">₹{samplePreview.taxable.toLocaleString('en-IN')}</span>
                                            </div>
                                            <div className="p-2 rounded-lg bg-white dark:bg-[#161a26] border border-slate-100 dark:border-white/5">
                                                <span className="text-[11px] text-slate-400 block">Tax ({Number(formData.rate || 0)}%)</span>
                                                <span className="font-bold theme-text">₹{samplePreview.tax.toLocaleString('en-IN')}</span>
                                            </div>
                                            <div className="p-2 rounded-lg bg-white dark:bg-[#161a26] border border-slate-100 dark:border-white/5">
                                                <span className="text-[11px] text-slate-400 block">Net Payable</span>
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{samplePreview.total.toLocaleString('en-IN')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                        </div>
                    </div>

                    <FormFooter
                        onSubmit={handleSubmitTaxForm}
                        onCancel={handleCancelForm}
                        isSubmitting={submitting}
                        isEdit={Boolean(editingTax)}
                        saveLabel="Save Tax Slab"
                        updateLabel="Update Tax Slab"
                    />
                </form>
            )}

            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                title="Delete Tax Slab"
                message={`Are you sure you want to delete "${deleteModal.taxName}"? If it has been used on historical transactions, it will be deactivated instead.`}
                confirmText={isDeleting ? 'Deleting...' : 'Delete'}
                cancelText="Cancel"
                type="danger"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteModal({ isOpen: false, taxId: null, taxName: '' })}
            />
        </div>
    );
};

export default TaxMasterPage;
