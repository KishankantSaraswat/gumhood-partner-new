import React, { useMemo } from 'react';
import {
    Building2, MapPin, Phone, Mail, Clock,
    Users, UserCheck, Edit2, Power, Trash2, Star,
    ShieldCheck, RefreshCw, FileText
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    ConfirmDialog,
    FormFooter,
    SearchableSelect,
    StatusBadge,
    sanitizeText
} from '@/common';
import { useBranchMasterLogic } from './branchMaster.logic';

export const BranchMasterPage = ({
    gym,
    canManageMain = false,
    onBranchesChanged,
    onNavigate
}) => {
    const {
        activeTab,
        setActiveTab,
        staffUsers,
        cityOptions,
        loading,
        submitting,
        filterSearch,
        setFilterSearch,
        filterStatus,
        setFilterStatus,
        filterCity,
        setFilterCity,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingBranch,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchData,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleSubmitForm,
        handleToggleStatus,
        handleSetMainBranch,
        handleDeleteClick,
        handleConfirmDelete,
        handleResetFilters,
        filteredBranches,
        paginatedBranches,
        kpiStats
    } = useBranchMasterLogic({ gym, canManageMain, onBranchesChanged });

    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            align: 'center',
            width: '165px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="Edit branch"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {onNavigate && (
                        <button
                            type="button"
                            onClick={() => onNavigate('branch-permissions', { branchId: row.id })}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-all cursor-pointer"
                            title="Manage staff permissions for this branch"
                        >
                            <ShieldCheck className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => handleToggleStatus(row)}
                        className={`p-1.5 rounded-lg border border-slate-200 dark:border-white/10 transition-all cursor-pointer ${
                            row.status === 'active'
                                ? 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                        title={row.status === 'active' ? 'Deactivate branch' : 'Activate branch'}
                    >
                        <Power className="w-3.5 h-3.5" />
                    </button>
                    {canManageMain && !row.isMainBranch && (
                        <button
                            type="button"
                            onClick={() => handleSetMainBranch(row)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-amber-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-all cursor-pointer"
                            title="Set as Main Branch (HQ)"
                        >
                            <Star className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => handleDeleteClick(row)}
                        disabled={Boolean(row.isMainBranch)}
                        className={`p-1.5 rounded-lg border border-slate-200 dark:border-white/10 transition-all ${
                            row.isMainBranch
                                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                : 'text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer'
                        }`}
                        title={row.isMainBranch ? 'Main HQ branch cannot be deleted' : 'Delete branch'}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            key: 'branchName',
            title: 'Branch',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="flex flex-col py-0.5">
                    <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                            {row.branchName || row.name}
                        </span>
                        {row.isMainBranch && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                HQ
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{row.branchCode || '—'}</span>
                        {row.invoicePrefix && (
                            <span className="text-[10px] text-slate-400">Prefix: {row.invoicePrefix}</span>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'city',
            title: 'Location',
            align: 'left',
            sortable: true,
            render: (row) => (
                <div className="flex flex-col text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-theme-primary shrink-0" />
                        {row.city || '—'}{row.state ? `, ${row.state}` : ''}
                    </span>
                    {row.address && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                            {row.address}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'manager',
            title: 'Branch Manager',
            align: 'left',
            render: (row) => (
                <div className="text-xs">
                    {row.manager ? (
                        <div>
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{row.manager.name}</div>
                            <div className="text-[10px] text-slate-400">{row.manager.phone || row.manager.email}</div>
                        </div>
                    ) : (
                        <span className="text-slate-400">Unassigned</span>
                    )}
                </div>
            )
        },
        {
            key: 'activeMembersCount',
            title: 'Members & Staff',
            align: 'center',
            sortable: true,
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                        <UserCheck className="w-3 h-3" />
                        {row.activeMembersCount || 0}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold border border-sky-500/20">
                        <Users className="w-3 h-3" />
                        {row.staffCount || 0}
                    </span>
                </div>
            )
        },
        {
            key: 'openTime',
            title: 'Hours & Capacity',
            align: 'center',
            render: (row) => (
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    <div className="font-semibold">
                        {String(row.openTime || '06:00').slice(0, 5)} – {String(row.closeTime || '22:00').slice(0, 5)}
                    </div>
                    <div className="text-[10px] text-slate-400">Cap: {row.capacity || 50}</div>
                </div>
            )
        },
        {
            key: 'status',
            title: 'Status',
            align: 'center',
            sortable: true,
            width: '100px',
            render: (row) => (
                <StatusBadge
                    status={row.status === 'active'}
                    activeLabel="Active"
                    inactiveLabel="Inactive"
                />
            )
        }
    ], [canManageMain, onNavigate, handleEditClick, handleToggleStatus, handleSetMainBranch, handleDeleteClick]);

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            {/* Top Bar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingBranch) handleCreateClick();
                            else setActiveTab('form');
                        } else {
                            handleCancelForm();
                        }
                    }}
                    isEditing={Boolean(editingBranch)}
                    listLabel="All Branches"
                    addLabel="Add Branch"
                    editLabel="Edit Branch"
                    extraTabs={[]}
                    layoutId="client-branches-tabs"
                />

                {activeTab === 'list' && (
                    <div className="flex items-center gap-2">
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">
                                Branches: <strong className="text-slate-900 dark:text-white">{kpiStats.totalBranches}</strong>{' '}
                                <span className="text-emerald-600 dark:text-emerald-400">(Active: {kpiStats.activeBranches})</span>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                Members: <strong className="text-slate-900 dark:text-white">{kpiStats.totalActiveMembers}</strong>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                Staff: <strong className="text-slate-900 dark:text-white">{kpiStats.totalAssignedStaff}</strong>
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={fetchData}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-theme-primary' : ''}`} />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                )}
            </div>

            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden space-y-2.5">
                    {/* Filters */}
                    <div className="shrink-0">
                        <FilterPanel title="Filters" onApply={fetchData} onReset={handleResetFilters}>
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                placeholder="Search branch name, code, city, manager..."
                                value={filterSearch}
                                onChange={(e) => setFilterSearch(e.target.value)}
                            />
                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'City: All' },
                                    ...cityOptions.map((c) => ({ value: c, label: c }))
                                ]}
                                value={filterCity}
                                onChange={(val) => setFilterCity(val || 'all')}
                                placeholder="City"
                                searchPlaceholder="Search city..."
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
                                searchPlaceholder="Search status..."
                            />
                        </FilterPanel>
                    </div>

                    {/* Table */}
                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="client-branches-table"
                            columns={columns}
                            data={paginatedBranches}
                            loading={loading}
                            emptyMessage="No branches configured yet."
                            showSno={true}
                            sorting={{
                                sortKey,
                                sortDirection,
                                onSort: handleSort
                            }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredBranches.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredBranches.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50]
                            }}
                        />
                    </div>
                </div>
            )}

            {activeTab === 'form' && (
                <form onSubmit={handleSubmitForm} className="flex-1 min-h-0 flex flex-col" autoComplete="off">
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                            {/* Section 1: Branch Identity & Operations */}
                            <div>
                                <h3 className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                                    <Building2 className="w-3.5 h-3.5 text-theme-primary" />
                                    <span>Branch Identity & Operations</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Branch Name<span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. South Delhi Branch"
                                            value={formData.branchName}
                                            onChange={(e) => setFormData({ ...formData, branchName: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.branchName && <p className="text-rose-500 text-[11px] mt-1">{formErrors.branchName}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Branch Code <span className="text-slate-400 font-normal">(auto if empty)</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. BR-SOUTH"
                                            value={formData.branchCode}
                                            onChange={(e) => setFormData({ ...formData, branchCode: e.target.value.toUpperCase() })}
                                            className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.branchCode && <p className="text-rose-500 text-[11px] mt-1">{formErrors.branchCode}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Branch Manager
                                        </label>
                                        <SearchableSelect
                                            options={[
                                                { value: '', label: 'Unassigned' },
                                                ...staffUsers.map((u) => ({
                                                    value: String(u.id),
                                                    label: `${u.name} (${u.email || u.phone || u.id})`
                                                }))
                                            ]}
                                            value={formData.managerUserId}
                                            onChange={(val) => setFormData({ ...formData, managerUserId: val || '' })}
                                            placeholder="Select Branch Manager"
                                            searchPlaceholder="Search staff..."
                                            isClearable
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Opening Time</span>
                                        </label>
                                        <input
                                            type="time"
                                            value={formData.openTime}
                                            onChange={(e) => setFormData({ ...formData, openTime: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Closing Time</span>
                                        </label>
                                        <input
                                            type="time"
                                            value={formData.closeTime}
                                            onChange={(e) => setFormData({ ...formData, closeTime: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input transition-all"
                                        />
                                        {formErrors.closeTime && <p className="text-rose-500 text-[11px] mt-1">{formErrors.closeTime}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Capacity
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={formData.capacity}
                                                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none theme-input transition-all"
                                            />
                                            {formErrors.capacity && <p className="text-rose-500 text-[11px] mt-1">{formErrors.capacity}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                Status
                                            </label>
                                            <SearchableSelect
                                                options={[
                                                    { value: 'active', label: 'Active' },
                                                    { value: 'inactive', label: 'Inactive' }
                                                ]}
                                                value={formData.status}
                                                onChange={(val) => setFormData({ ...formData, status: val || 'active' })}
                                                placeholder="Status"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Address & Contact Information */}
                            <div className="pt-3 border-t border-slate-100 dark:border-white/5">
                                <h3 className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Address & Contact Information</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    <div className="sm:col-span-2 lg:col-span-2">
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Street Address
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Plot No, Landmark, Sector"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Pincode
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={6}
                                            placeholder="6-digit pincode"
                                            value={formData.pincode}
                                            onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })}
                                            className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.pincode && <p className="text-rose-500 text-[11px] mt-1">{formErrors.pincode}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            City<span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. New Delhi"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.city && <p className="text-rose-500 text-[11px] mt-1">{formErrors.city}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            State
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Delhi"
                                            value={formData.state}
                                            onChange={(e) => setFormData({ ...formData, state: sanitizeText(e.target.value) })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> Branch Phone</span>
                                        </label>
                                        <input
                                            type="tel"
                                            maxLength={15}
                                            placeholder="10-digit number"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                                            className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.phone && <p className="text-rose-500 text-[11px] mt-1">{formErrors.phone}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Contact & Billing Overrides */}
                            <div className="pt-3 border-t border-slate-100 dark:border-white/5 space-y-3">
                                <h3 className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Contact & Billing Overrides (Optional)</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> Contact Email</span>
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="branch@company.com"
                                            value={formData.contactEmail}
                                            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value.trim() })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.contactEmail && <p className="text-rose-500 text-[11px] mt-1">{formErrors.contactEmail}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Branch GSTIN
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={15}
                                            placeholder="15-character GSTIN"
                                            value={formData.gstin}
                                            onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase().trim() })}
                                            className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                        {formErrors.gstin && <p className="text-rose-500 text-[11px] mt-1">{formErrors.gstin}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Invoice Prefix
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={20}
                                            placeholder="e.g. INV-SD"
                                            value={formData.invoicePrefix}
                                            onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                                            className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                    </div>
                                </div>

                                {canManageMain && (
                                    <div>
                                        <label className="px-3 py-2 rounded-xl bg-theme-light border border-theme-light inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(formData.isMainBranch)}
                                                onChange={(e) => setFormData({ ...formData, isMainBranch: e.target.checked })}
                                                className="w-4 h-4 rounded accent-[var(--app-primary)] cursor-pointer"
                                            />
                                            <span>Mark as Main Branch (Head Office)</span>
                                        </label>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <FormFooter
                        onSubmit={handleSubmitForm}
                        onCancel={handleCancelForm}
                        isSubmitting={submitting}
                        isEdit={Boolean(editingBranch)}
                        saveLabel="Create Branch"
                        updateLabel="Update Branch"
                    />
                </form>
            )}

            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                title="Delete Branch"
                message={`Are you sure you want to remove branch "${deleteModal.branchName}"? Branches with existing members, plans, or invoices cannot be deleted.`}
                confirmText={isDeleting ? 'Deleting...' : 'Delete Branch'}
                cancelText="Cancel"
                type="danger"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteModal({ isOpen: false, branchId: null, branchName: '' })}
            />
        </div>
    );
};

export default BranchMasterPage;
