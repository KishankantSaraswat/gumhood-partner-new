import React, { useMemo } from 'react';
import {
    Megaphone, ShieldCheck, RefreshCw, Download, Trash2,
    Eye, X, Building2, Flame, Clock
} from 'lucide-react';
import {
    PageTabs,
    FilterPanel,
    DataTable,
    SearchableSelect,
    FormFooter,
    ConfirmDialog
} from '@/common';
import { useClientAnnouncementLogic, ANNOUNCEMENT_CATEGORIES } from './announcement.logic';

const CATEGORY_MAP = ANNOUNCEMENT_CATEGORIES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
}, {});

const PRIORITY_BADGE_MAP = {
    urgent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25',
    important: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
    normal: 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
};

const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'Just now';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
};

const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export const ClientAnnouncementMasterPage = ({ gym }) => {
    const {
        activeTab,
        filters,
        setFilters,
        handleApplyFilters,
        handleResetFilters,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        loading,
        refreshing,
        filteredAnnouncements,
        paginatedAnnouncements,
        kpiStats,
        viewModalTarget,
        setViewModalTarget,
        deleteModalTarget,
        setDeleteModalTarget,
        deleting,
        formTitle,
        setFormTitle,
        formMessage,
        setFormMessage,
        formCategory,
        setFormCategory,
        formPriority,
        setFormPriority,
        formErrors,
        formSending,
        handleOpenForm,
        handleCancelForm,
        handleCreateAnnouncement,
        handleDeleteAnnouncement,
        fetchAnnouncements,
        handleExportCSV
    } = useClientAnnouncementLogic({ gym });

    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            align: 'center',
            width: '100px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1">
                    <button
                        type="button"
                        onClick={() => setViewModalTarget(row)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="View announcement details"
                    >
                        <Eye className="w-3.5 h-3.5" />
                    </button>
                    {!row.isAdmin && (
                        <button
                            type="button"
                            onClick={() => setDeleteModalTarget(row)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                            title="Withdraw announcement"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )
        },
        {
            key: 'title',
            title: 'Announcement',
            align: 'left',
            sortable: true,
            render: (row) => {
                const isRecent = new Date(row.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;
                return (
                    <div className="flex flex-col py-0.5 max-w-md">
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                                {row.title}
                            </span>
                            {isRecent && (
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                                    New
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {row.message}
                        </p>
                    </div>
                );
            }
        },
        {
            key: 'category',
            title: 'Category',
            align: 'left',
            sortable: true,
            width: '175px',
            render: (row) => {
                const cat = CATEGORY_MAP[row.category] || ANNOUNCEMENT_CATEGORIES[0];
                return (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cat.badgeClass}`}>
                        {cat.label}
                    </span>
                );
            }
        },
        {
            key: 'priority',
            title: 'Priority',
            align: 'center',
            sortable: true,
            width: '120px',
            render: (row) => {
                const cls = PRIORITY_BADGE_MAP[row.priority] || PRIORITY_BADGE_MAP.normal;
                return (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${cls}`}>
                        {row.priority === 'urgent' && <Flame className="w-3 h-3" />}
                        {row.priority || 'normal'}
                    </span>
                );
            }
        },
        {
            key: 'senderName',
            title: 'Source',
            align: 'left',
            sortable: true,
            width: '185px',
            render: (row) => (
                <div className="flex flex-col text-xs">
                    <span className={`inline-flex items-center gap-1 w-max px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        row.isAdmin
                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    }`}>
                        {row.isAdmin ? <ShieldCheck className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                        {row.isAdmin ? 'System' : 'Facility'}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {row.senderName}
                    </span>
                </div>
            )
        },
        {
            key: 'createdAt',
            title: 'Posted',
            align: 'right',
            sortable: true,
            width: '165px',
            render: (row) => (
                <div className="text-right text-[11px]">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">
                        {formatDateTime(row.createdAt)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                        {formatTimeAgo(row.createdAt)}
                    </div>
                </div>
            )
        }
    ], [setViewModalTarget, setDeleteModalTarget]);

    const busyLoading = loading || refreshing;

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            {/* Top Bar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            handleOpenForm();
                        } else {
                            handleCancelForm();
                        }
                    }}
                    isEditing={false}
                    listLabel="All Announcements"
                    addLabel="Post Announcement"
                    extraTabs={[]}
                    layoutId="client-announcements-tabs"
                />

                {activeTab === 'list' && (
                    <div className="flex items-center gap-2">
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">
                                Total: <strong className="text-slate-900 dark:text-white">{kpiStats.total}</strong>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                Facility: <strong className="text-emerald-600 dark:text-emerald-400">{kpiStats.gymCount}</strong>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                System: <strong className="text-sky-600 dark:text-sky-400">{kpiStats.adminCount}</strong>
                            </span>
                            <span className="text-slate-300 dark:text-white/20">|</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                Urgent: <strong className="text-rose-500">{kpiStats.urgentCount}</strong>
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleExportCSV}
                            disabled={filteredAnnouncements.length === 0}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Export filtered announcements to CSV"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Export CSV</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => fetchAnnouncements(true)}
                            disabled={busyLoading}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${busyLoading ? 'animate-spin text-theme-primary' : ''}`} />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                )}
            </div>

            {/* LIST TAB */}
            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                    <div className="shrink-0">
                        <FilterPanel title="Filters" onApply={handleApplyFilters} onReset={handleResetFilters}>
                            <input
                                type="text"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                placeholder="Search headline, message or sender..."
                                value={filters.search}
                                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                            />

                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Source: All' },
                                    { value: 'gym', label: 'Facility Notices' },
                                    { value: 'admin', label: 'System Alerts' }
                                ]}
                                value={filters.source}
                                onChange={(val) => setFilters((prev) => ({ ...prev, source: val || 'all' }))}
                                placeholder="Source"
                                searchPlaceholder="Search source..."
                            />

                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Category: All' },
                                    ...ANNOUNCEMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))
                                ]}
                                value={filters.category}
                                onChange={(val) => setFilters((prev) => ({ ...prev, category: val || 'all' }))}
                                placeholder="Category"
                                searchPlaceholder="Search category..."
                            />

                            <SearchableSelect
                                options={[
                                    { value: 'all', label: 'Priority: All' },
                                    { value: 'normal', label: 'Standard' },
                                    { value: 'important', label: 'Important' },
                                    { value: 'urgent', label: 'Urgent' }
                                ]}
                                value={filters.priority}
                                onChange={(val) => setFilters((prev) => ({ ...prev, priority: val || 'all' }))}
                                placeholder="Priority"
                                searchPlaceholder="Search priority..."
                            />
                        </FilterPanel>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <DataTable
                            tableId="client-announcements-table"
                            columns={columns}
                            data={paginatedAnnouncements}
                            loading={loading}
                            emptyMessage="No announcements found matching your filters."
                            showSno={true}
                            sorting={{
                                sortKey,
                                sortDirection,
                                onSort: handleSort
                            }}
                            pagination={{
                                currentPage: pagination.currentPage,
                                totalPages: Math.ceil(filteredAnnouncements.length / pagination.rowsPerPage) || 1,
                                totalRecords: filteredAnnouncements.length,
                                rowsPerPage: pagination.rowsPerPage,
                                onPageChange: pagination.handlePageChange,
                                onRowsPerPageChange: pagination.handleRowsPerPageChange,
                                rowsPerPageOptions: [15, 25, 50]
                            }}
                        />
                    </div>
                </div>
            )}

            {/* FORM TAB: POST ANNOUNCEMENT */}
            {activeTab === 'form' && (
                <form onSubmit={handleCreateAnnouncement} className="flex-1 min-h-0 flex flex-col" autoComplete="off">
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            <div>
                                <h3 className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                                    <Megaphone className="w-3.5 h-3.5 text-theme-primary" />
                                    <span>Broadcast Announcement Details</span>
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Announcement Headline (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={formTitle}
                                            onChange={(e) => setFormTitle(e.target.value)}
                                            placeholder="e.g. Holiday Timings, Maintenance Notice"
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Category
                                        </label>
                                        <SearchableSelect
                                            options={ANNOUNCEMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
                                            value={formCategory}
                                            onChange={(val) => setFormCategory(val || 'general')}
                                            placeholder="Select category"
                                            searchPlaceholder="Search category..."
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Priority Level
                                        </label>
                                        <SearchableSelect
                                            options={[
                                                { value: 'normal', label: 'Standard Priority' },
                                                { value: 'important', label: 'Important (Highlighted)' },
                                                { value: 'urgent', label: 'Urgent Alert (Pinned)' }
                                            ]}
                                            value={formPriority}
                                            onChange={(val) => setFormPriority(val || 'normal')}
                                            placeholder="Select priority"
                                            searchPlaceholder="Search priority..."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                                        Broadcast Message<span className="text-rose-500">*</span>
                                    </label>
                                    <span className="text-[11px] font-mono text-slate-400">
                                        {formMessage.length} characters
                                    </span>
                                </div>
                                <textarea
                                    rows={4}
                                    value={formMessage}
                                    onChange={(e) => setFormMessage(e.target.value)}
                                    placeholder="Type announcement details to broadcast to active registered members..."
                                    className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none theme-input transition-all resize-y"
                                />
                                {formErrors.message && (
                                    <p className="text-rose-500 text-[11px] mt-1">{formErrors.message}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <FormFooter
                        onSubmit={handleCreateAnnouncement}
                        onCancel={handleCancelForm}
                        isSubmitting={formSending}
                        isEdit={false}
                        saveLabel="Broadcast Notice"
                    />
                </form>
            )}

            {/* VIEW DETAILS MODAL */}
            {viewModalTarget && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setViewModalTarget(null)}
                >
                    <div
                        className="w-full max-w-lg bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-2xl space-y-3.5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
                            <div className="space-y-1 min-w-0">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                    {viewModalTarget.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${(CATEGORY_MAP[viewModalTarget.category] || ANNOUNCEMENT_CATEGORIES[0]).badgeClass}`}>
                                        {(CATEGORY_MAP[viewModalTarget.category] || ANNOUNCEMENT_CATEGORIES[0]).label}
                                    </span>
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${PRIORITY_BADGE_MAP[viewModalTarget.priority] || PRIORITY_BADGE_MAP.normal}`}>
                                        {viewModalTarget.priority === 'urgent' && <Flame className="w-2.5 h-2.5" />}
                                        {viewModalTarget.priority || 'normal'}
                                    </span>
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                        viewModalTarget.isAdmin
                                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
                                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                    }`}>
                                        {viewModalTarget.isAdmin ? <ShieldCheck className="w-2.5 h-2.5" /> : <Building2 className="w-2.5 h-2.5" />}
                                        {viewModalTarget.isAdmin ? 'System Broadcast' : 'Facility Notice'}
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setViewModalTarget(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto custom-scrollbar">
                            {viewModalTarget.message}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                            <span>Posted by <strong className="text-slate-800 dark:text-slate-200">{viewModalTarget.senderName}</strong></span>
                            <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDateTime(viewModalTarget.createdAt)}
                            </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setViewModalTarget(null)}
                                className="h-9 px-4 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION */}
            <ConfirmDialog
                isOpen={Boolean(deleteModalTarget)}
                title="Withdraw Announcement"
                message={`Are you sure you want to remove "${deleteModalTarget?.title || 'this announcement'}" from the members feed?`}
                confirmText={deleting ? 'Removing...' : 'Withdraw'}
                cancelText="Cancel"
                type="danger"
                loading={deleting}
                onConfirm={handleDeleteAnnouncement}
                onClose={() => setDeleteModalTarget(null)}
            />
        </div>
    );
};

export default ClientAnnouncementMasterPage;
