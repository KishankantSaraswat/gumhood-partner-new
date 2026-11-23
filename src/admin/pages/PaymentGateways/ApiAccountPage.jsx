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
import { useApiAccountLogic } from './apiAccount.logic';

export const ApiAccountPage = () => {
    const {
        activeTab,
        setActiveTab,
        providers,
        loading,
        submitting,
        filterAccount,
        setFilterAccount,
        filterProvider,
        setFilterProvider,
        filterStatus,
        setFilterStatus,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingAccount,
        setEditingAccount,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchAccounts,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredAccounts,
        paginatedAccounts
    } = useApiAccountLogic();

    // Table Columns matching Screenshot 1 (API Account): S.No | Actions | Account | API Provider | Status
    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Actions',
            align: 'center',
            width: '90px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="Edit Account"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteClick(row)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                        title="Delete Account"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            key: 'name',
            title: 'Account',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline text-left transition-colors text-xs cursor-pointer"
                    >
                        {row.name || '—'}
                    </button>
                    {row.isPlatformAccount && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            Platform Billing
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'accountApiProvider',
            title: 'API Provider',
            align: 'left',
            sortable: true,
            render: (row) => {
                const provName = row.accountApiProvider?.displayName || row.accountApiProvider?.name || '—';
                return (
                    <span className="text-slate-700 dark:text-slate-300 font-medium text-xs capitalize">
                        {provName}
                    </span>
                );
            }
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
            {/* Top Bar with PageTabs strictly matching Screenshot 1 & 2: All Accounts | Add Account */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingAccount) {
                                handleCreateClick();
                            } else {
                                setActiveTab('form');
                            }
                        } else {
                            setEditingAccount(null);
                            setActiveTab('list');
                        }
                    }}
                    isEditing={Boolean(editingAccount)}
                    listLabel="All Accounts"
                    addLabel="Add Account"
                    editLabel="Edit Account"
                    layoutId="api-account-tabs"
                />

                {activeTab === 'list' && (
                    <button
                        type="button"
                        onClick={fetchAccounts}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-orange-500' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                )}
            </div>

            {/* TAB 1: ALL ACCOUNTS TABLE VIEW (MATCHES SCREENSHOT 1) */}
            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    {/* Collapsible Filters matching Screenshot 1: Account | API Provider | Status */}
                    <div className="shrink-0">
                        <FilterPanel
                            title="Filters"
                            onApply={fetchAccounts}
                            onReset={handleResetFilters}
                        >
                            {/* Account Name Filter */}
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                placeholder="Account"
                                value={filterAccount}
                                onChange={(e) => setFilterAccount(e.target.value)}
                            />

                            {/* API Provider Filter */}
                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'API Provider' },
                                    ...providers.map(p => ({
                                        value: p.id,
                                        label: p.displayName || p.name
                                    }))
                                ]}
                                value={filterProvider}
                                onChange={(val) => setFilterProvider(val || 'all')}
                                placeholder="API Provider"
                                searchPlaceholder="Search provider..."
                            />

                            {/* Status Filter */}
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

                    {/* Data Table */}
                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="admin-api-accounts-table"
                            columns={columns}
                            data={paginatedAccounts}
                            loading={loading}
                            emptyMessage="No accounts found."
                            showSno={true}
                            sorting={{
                                sortKey,
                                sortDirection,
                                onSort: handleSort
                            }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredAccounts.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredAccounts.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50, 100]
                            }}
                        />
                    </div>
                </div>
            )}

            {/* TAB 2: ADD / EDIT ACCOUNT FORM (MATCHES SCREENSHOT 2) */}
            {activeTab === 'form' && (
                <form 
                    onSubmit={handleSubmit} 
                    className="flex-1 min-h-0 flex flex-col" 
                    autoComplete="off"
                >
                    {/* Scrollable Content-Sized Card */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            {/* Row 1: 4 Inputs (Account Name*, API Provider*, Configuration App ID, Configuration Secret Key) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {/* 1. Account Name * */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Account Name <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Mumbai Airport Razorpay"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                        {formErrors.name && <p className="text-rose-500 text-[11px] mt-1">{formErrors.name}</p>}
                                    </div>

                                    {/* 2. API Provider * */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            API Provider <span className="text-rose-500">*</span>
                                        </label>
                                        <SearchableSelect
                                            options={providers.map(p => ({
                                                value: p.id,
                                                label: p.displayName || p.name
                                            }))}
                                            value={formData.apiProviderId}
                                            onChange={(val) => setFormData({ ...formData, apiProviderId: val })}
                                            placeholder="Select API Provider"
                                            searchPlaceholder="Search provider..."
                                            required
                                            name="API Provider"
                                        />
                                        {formErrors.apiProviderId && <p className="text-rose-500 text-[11px] mt-1">{formErrors.apiProviderId}</p>}
                                    </div>

                                    {/* 3. Configuration App ID */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Configuration App ID
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter App ID"
                                            value={formData.appId}
                                            onChange={(e) => setFormData({ ...formData, appId: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>

                                    {/* 4. Configuration Secret Key */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Configuration Secret Key
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Enter Secret Key"
                                            value={formData.apiSecret}
                                            onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Row 2: 4 Inputs (Webhook Secret Key, API Key, API User Name, API Password) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {/* 5. Webhook Secret Key */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Webhook Secret Key
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Enter Webhook Secret Key"
                                            value={formData.webhookSecret}
                                            onChange={(e) => setFormData({ ...formData, webhookSecret: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>

                                    {/* 6. API Key */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            API Key
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter API Key"
                                            value={formData.apiKey}
                                            onChange={(e) => setFormData({ ...formData, apiKey: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>

                                    {/* 7. API User Name */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            API User Name
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter API User Name"
                                            value={formData.apiUserName}
                                            onChange={(e) => setFormData({ ...formData, apiUserName: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>

                                    {/* 8. API Password */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            API Password
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Enter API Password"
                                            value={formData.apiUserPassword}
                                            onChange={(e) => setFormData({ ...formData, apiUserPassword: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Row 3: Checkboxes (Active, Is Payment Account) matching Screenshot 2 */}
                                <div className="flex items-center gap-6 pt-2 select-none">
                                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                                        <input
                                            type="checkbox"
                                            checked={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                                            className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500 border-slate-300 dark:border-white/20 cursor-pointer accent-orange-500"
                                        />
                                        <span>Active</span>
                                    </label>

                                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                                        <input
                                            type="checkbox"
                                            checked={formData.isPaymentAccount}
                                            onChange={(e) => setFormData({ ...formData, isPaymentAccount: e.target.checked })}
                                            className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500 border-slate-300 dark:border-white/20 cursor-pointer accent-orange-500"
                                        />
                                        <span>Is Payment Account</span>
                                    </label>

                                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(formData.isPlatformAccount)}
                                            onChange={(e) => setFormData({ ...formData, isPlatformAccount: e.target.checked })}
                                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-white/20 cursor-pointer accent-indigo-600"
                                        />
                                        <span>Platform Billing Account (Collects Gym SaaS Payments)</span>
                                    </label>
                                </div>
                        </div>
                    </div>

                    <FormFooter
                        onCancel={() => {
                            setEditingAccount(null);
                            setActiveTab('list');
                        }}
                        isEditing={Boolean(editingAccount)}
                        isSubmitting={submitting}
                    />
                </form>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, accountId: null, accountName: '' })}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete Payment Account?"
                message={`Are you sure you want to delete payment account "${deleteModal.accountName}"? This action cannot be undone.`}
                confirmText="Delete Account"
                cancelText="Cancel"
                type="danger"
            />
        </div>
    );
};

export default ApiAccountPage;

