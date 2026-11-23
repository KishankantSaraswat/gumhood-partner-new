import React, { useMemo } from 'react';
import { RefreshCw, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { 
    PageTabs, 
    FilterPanel, 
    DataTable, 
    ConfirmDialog,
    FormFooter,
    SearchableSelect,
    sanitizeText 
} from '../../../common';
import { useApiProviderLogic } from './apiProvider.logic';

export const ApiProviderPage = () => {
    const {
        activeTab,
        setActiveTab,
        loading,
        submitting,
        filterProvider,
        setFilterProvider,
        filterDisplayName,
        setFilterDisplayName,
        filterStatus,
        setFilterStatus,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingProvider,
        setEditingProvider,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchProviders,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredProviders,
        paginatedProviders
    } = useApiProviderLogic();

    // Table Columns matching Screenshot 1: S.No | Action | API Provider | Display Name | Status
    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            align: 'center',
            width: '90px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="Edit Provider"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                        title="Delete Provider"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            key: 'name',
            title: 'API Provider',
            align: 'left',
            sortable: true,
            render: (row) => (
                <button
                    type="button"
                    onClick={() => handleEditClick(row)}
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline text-left transition-colors text-xs cursor-pointer capitalize"
                >
                    {row.name || '—'}
                </button>
            )
        },
        {
            key: 'displayName',
            title: 'Display Name',
            align: 'left',
            sortable: true,
            render: (row) => (
                <span className="text-slate-700 dark:text-slate-300 font-medium text-xs">
                    {row.displayName || '—'}
                </span>
            )
        },
        {
            key: 'status',
            title: 'Status',
            align: 'left',
            sortable: true,
            width: '110px',
            render: (row) => {
                const isActive = row.status === true || row.status === 1 || row.status === 'true';
                return (
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full border ${
                        isActive 
                            ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/20' 
                            : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-white/10'
                    }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        {isActive ? 'Active' : 'Inactive'}
                    </span>
                );
            }
        }
    ], [handleEditClick, handleDeleteClick]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            {/* Top Navigation Tabs strictly matching Screenshot 1 & 2: All API Providers | Add API Provider */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingProvider) {
                                handleCreateClick();
                            } else {
                                setActiveTab('form');
                            }
                        } else {
                            setEditingProvider(null);
                            setActiveTab('list');
                        }
                    }}
                    isEditing={Boolean(editingProvider)}
                    listLabel="All API Providers"
                    addLabel="Add API Provider"
                    editLabel="Edit API Provider"
                    layoutId="api-providers-tabs"
                />

                {activeTab === 'list' && (
                    <button
                        type="button"
                        onClick={fetchProviders}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-orange-500' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                )}
            </div>

            {/* TAB 1: ALL API PROVIDERS (LIST VIEW - MATCHES SCREENSHOT 1) */}
            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    {/* Collapsible Filters matching Screenshot 1: API Provider | Display Name | Status */}
                    <div className="shrink-0">
                        <FilterPanel
                            title="Filters"
                            onApply={fetchProviders}
                            onReset={handleResetFilters}
                        >
                            {/* API Provider Input */}
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                placeholder="API Provider"
                                value={filterProvider}
                                onChange={(e) => setFilterProvider(e.target.value)}
                            />

                            {/* Display Name Input */}
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                placeholder="Display Name"
                                value={filterDisplayName}
                                onChange={(e) => setFilterDisplayName(e.target.value)}
                            />

                            {/* Status Select */}
                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Status' },
                                    { value: 'active', label: 'Active' },
                                    { value: 'inactive', label: 'Inactive' }
                                ]}
                                value={filterStatus}
                                onChange={(val) => setFilterStatus(val || 'all')}
                                placeholder="Status"
                                searchPlaceholder="Search status..."
                            />
                        </FilterPanel>
                    </div>

                    {/* Data Table with isolated scrolling, sorting, and pagination matching Screenshot 1 */}
                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="admin-api-providers-table"
                            columns={columns}
                            data={paginatedProviders}
                            loading={loading}
                            emptyMessage="No API providers found."
                            showSno={true}
                            sorting={{
                                sortKey,
                                sortDirection,
                                onSort: handleSort
                            }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredProviders.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredProviders.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50, 100]
                            }}
                        />
                    </div>
                </div>
            )}

            {/* TAB 2: ADD / EDIT API PROVIDER FORM (MATCHES SCREENSHOT 2) */}
            {activeTab === 'form' && (
                <form 
                    onSubmit={handleSubmit} 
                    className="flex-1 min-h-0 flex flex-col" 
                    autoComplete="off"
                >
                    {/* Scrollable Content-Sized Card */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
                                {/* API Provider* */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                        API Provider<span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. phonepe, razorpay, cashfree"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: sanitizeText(e.target.value) })}
                                        disabled={Boolean(editingProvider)}
                                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                    />
                                    {formErrors.name && <p className="text-rose-500 text-[11px] mt-1">{formErrors.name}</p>}
                                </div>

                                {/* Display Name* */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                        Display Name<span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. PhonePe Payment Gateway"
                                        value={formData.displayName}
                                        onChange={(e) => setFormData({ ...formData, displayName: sanitizeText(e.target.value) })}
                                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                    />
                                    {formErrors.displayName && <p className="text-rose-500 text-[11px] mt-1">{formErrors.displayName}</p>}
                                </div>
                            </div>

                            {/* Status Checkbox matching Screenshot 2 */}
                            <div className="pt-4">
                                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300 select-none">
                                    <input
                                        type="checkbox"
                                        checked={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                                        className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500 border-slate-300 dark:border-white/20 cursor-pointer accent-orange-500"
                                    />
                                    <span>Status</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <FormFooter
                        onCancel={() => {
                            setEditingProvider(null);
                            setActiveTab('list');
                        }}
                        isEditing={Boolean(editingProvider)}
                        isSubmitting={submitting}
                    />
                </form>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, providerId: null, providerName: '' })}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete API Provider?"
                message={`Are you sure you want to delete API provider "${deleteModal.providerName}"? This action cannot be undone.`}
                confirmText="Delete Provider"
                cancelText="Cancel"
                type="danger"
            />
        </div>
    );
};

export default ApiProviderPage;

