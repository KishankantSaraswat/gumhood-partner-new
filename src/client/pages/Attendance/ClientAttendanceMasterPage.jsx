import React, { useMemo, useState } from 'react';
import { 
    Users, UserCheck, Clock, Calendar, Search, RotateCw, Download, 
    Plus, X, Phone, ShieldCheck, CheckCircle2, 
    MoreVertical, ArrowUpRight, Sparkles, AlertCircle, Fingerprint, 
    QrCode, FileSpreadsheet, User, Filter, Edit3, BarChart3, Settings
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { DataTable, FilterPanel } from '@/common';
import { useClientAttendanceLogic } from './attendance.logic';
import { ManualAttendanceModal } from './ManualAttendanceModal';
import './attendance.css';

/**
 * Enterprise Client Attendance Management Page
 * Clean records table & KPI cards with dialog-based Manual Attendance entry.
 * Attendance Report is a dedicated separate page.
 */
export const ClientAttendanceMasterPage = ({ gym, onNavigate }) => {
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);

    const {
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        searchQuery,
        setSearchQuery,
        selectedPlanId,
        setSelectedPlanId,
        selectedStatus,
        setSelectedStatus,
        selectedMethod,
        setSelectedMethod,
        appliedFilters,
        handleApplyFilters,
        handleResetFilters,

        kpis,
        records,
        loading,
        refreshing,
        error,
        fetchAttendanceHistory,

        filterOptions,
        filterOptionsLoading,

        page,
        setPage,
        limit,
        setLimit,
        pagination,

        isDrawerOpen,
        selectedRecordId,
        drawerDetails,
        drawerLoading,
        fetchRecordDetails,
        closeDrawer,

        showManualModal,
        setShowManualModal,
        manualForm,
        setManualForm,
        manualSubmitting,
        handleManualCheckInSubmit,

        exporting,
        handleExportReport,
        handleViewMemberHistory,
        handleNavigateMemberProfile
    } = useClientAttendanceLogic({ gym, onNavigate });

    // Method badge styling helper
    const getMethodBadgeClass = (method) => {
        const m = (method || '').toLowerCase();
        if (m.includes('qr') || m.includes('app')) return 'method-pill-qr';
        if (m.includes('manual')) return 'method-pill-manual';
        return 'method-pill-biometric';
    };

    // Status badge styling helper
    const getStatusBadgeClass = (status) => {
        const s = (status || '').toLowerCase();
        if (s.includes('in')) return 'status-pill-checked-in';
        return 'status-pill-checked-out';
    };

    // Format Number with commas
    const formatNumber = (num) => {
        if (num === undefined || num === null) return '0';
        return Number(num).toLocaleString('en-IN');
    };

    // Safe initial letter getter (Uppercase fallback without text-transform)
    const getInitial = (name) => {
        if (!name || typeof name !== 'string') return 'M';
        const ch = name.trim().charAt(0);
        return ch ? ch.toUpperCase() : 'M';
    };

    // Common DataTable column definitions - Exactly 1 column per individual data point (6 columns)
    const tableColumns = useMemo(() => [
        {
            key: 'member',
            title: 'Member',
            width: '200px',
            render: (row) => (
                <div className="flex items-center gap-2">
                    {row.photo ? (
                        <img 
                            src={row.photo} 
                            alt={row.name} 
                            className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-white/10 shrink-0" 
                        />
                    ) : (
                        <div className="w-7 h-7 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center text-xs font-bold shrink-0">
                            {getInitial(row.name)}
                        </div>
                    )}
                    <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                        {row.name}
                    </span>
                </div>
            )
        },
        {
            key: 'plan',
            title: 'Plan',
            width: '160px',
            render: (row) => (
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate block">
                    {row.planName || '-'}
                </span>
            )
        },
        {
            key: 'date',
            title: 'Date',
            width: '130px',
            render: (row) => (
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {row.date}
                </span>
            )
        },
        {
            key: 'checkInTime',
            title: 'Check-in time',
            width: '130px',
            render: (row) => (
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {row.checkInTime}
                </span>
            )
        },
        {
            key: 'method',
            title: 'Method',
            width: '130px',
            render: (row) => (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-block ${getMethodBadgeClass(row.method)}`}>
                    {row.method || 'App (QR)'}
                </span>
            )
        },
        {
            key: 'status',
            title: 'Status',
            width: '120px',
            render: (row) => (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-block ${getStatusBadgeClass(row.status)}`}>
                    {row.status || 'Checked in'}
                </span>
            )
        }
    ], []);

    // DataTable pagination object
    const dataTablePagination = useMemo(() => ({
        currentPage: page,
        rowsPerPage: limit,
        totalRecords: pagination.totalRecords,
        totalPages: pagination.totalPages,
        onPageChange: (newPage) => setPage(newPage),
        onRowsPerPageChange: (newLimit) => {
            setLimit(newLimit);
            setPage(1);
        }
    }), [page, limit, pagination, setPage, setLimit]);

    return (
        <div className="attendance-page-container select-none">
            {/* ============================================================== */}
            {/* 1. TOP KPI SUMMARY CARDS                                       */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                
                {/* KPI 1: Total Check-Ins */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-amber-50 dark:bg-amber-500/15 text-amber-500">
                            <Users className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-normal">
                                Total check-ins
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-2xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.totalCheckIns.count)}
                                </span>
                                {kpis.totalCheckIns.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                                        ↑ {kpis.totalCheckIns.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Selected period</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-amber-500">
                        <div className="sparkline-bar h-[40%]" />
                        <div className="sparkline-bar h-[70%]" />
                        <div className="sparkline-bar h-[55%]" />
                        <div className="sparkline-bar h-[90%]" />
                        <div className="sparkline-bar h-[100%]" />
                    </div>
                </div>

                {/* KPI 2: Unique Members */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-blue-50 dark:bg-blue-500/15 text-blue-500">
                            <UserCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-normal">
                                Unique members
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-2xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.uniqueMembers.count)}
                                </span>
                                {kpis.uniqueMembers.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                                        ↑ {kpis.uniqueMembers.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Selected period</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-blue-500">
                        <div className="sparkline-bar h-[30%]" />
                        <div className="sparkline-bar h-[50%]" />
                        <div className="sparkline-bar h-[80%]" />
                        <div className="sparkline-bar h-[65%]" />
                        <div className="sparkline-bar h-[95%]" />
                    </div>
                </div>

                {/* KPI 3: Avg. Check-ins per Day */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-rose-50 dark:bg-rose-500/15 text-rose-500">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-normal">
                                Avg. check-ins per day
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-2xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.avgCheckInsPerDay.count)}
                                </span>
                                {kpis.avgCheckInsPerDay.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                                        ↑ {kpis.avgCheckInsPerDay.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Selected period</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-rose-500">
                        <div className="sparkline-bar h-[50%]" />
                        <div className="sparkline-bar h-[65%]" />
                        <div className="sparkline-bar h-[45%]" />
                        <div className="sparkline-bar h-[85%]" />
                        <div className="sparkline-bar h-[90%]" />
                    </div>
                </div>

                {/* KPI 4: Active Members */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-purple-50 dark:bg-purple-500/15 text-purple-500">
                            <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-normal">
                                Active members
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-2xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.activeMembers.count)}
                                </span>
                                {kpis.activeMembers.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                                        ↑ {kpis.activeMembers.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Checked in at least once</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-purple-500">
                        <div className="sparkline-bar h-[35%]" />
                        <div className="sparkline-bar h-[60%]" />
                        <div className="sparkline-bar h-[75%]" />
                        <div className="sparkline-bar h-[80%]" />
                        <div className="sparkline-bar h-[100%]" />
                    </div>
                </div>

            </div>

            {/* ============================================================== */}
            {/* 2. REUSABLE COMMON FILTERPANEL (6 COLUMNS IN 1 ROW)            */}
            {/* ============================================================== */}
            <FilterPanel
                title="Search and filter attendance"
                icon={<Filter className="w-3.5 h-3.5" />}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                applyText="Search"
                resetText="Reset"
                gridColsClassName="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
                defaultExpanded={true}
            >
                {/* Start Date */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Start date
                    </label>
                    <input 
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                    />
                </div>

                {/* End Date */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        End date
                    </label>
                    <input 
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                    />
                </div>

                {/* Member Search */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Member
                    </label>
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input 
                            type="text"
                            placeholder="Member name, phone or id..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-8 pl-8 pr-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                        />
                    </div>
                </div>

                {/* Plan Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Plan
                    </label>
                    <select 
                        value={selectedPlanId} 
                        onChange={(e) => setSelectedPlanId(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="">All plans</option>
                        {filterOptions.plans.map((p, idx) => {
                            const val = typeof p === 'object' && p !== null ? (p.id ?? p.planId ?? idx) : p;
                            const label = typeof p === 'object' && p !== null ? (p.name || p.planName || val) : p;
                            return (
                                <option key={val} value={val}>
                                    {label}
                                </option>
                            );
                        })}
                    </select>
                </div>

                {/* Status Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Status
                    </label>
                    <select 
                        value={selectedStatus} 
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="">All status</option>
                        {filterOptions.statuses.map((st, idx) => {
                            const val = typeof st === 'object' && st !== null ? (st.name || st.label || st.id || idx) : st;
                            return (
                                <option key={val} value={val}>
                                    {typeof val === 'string' ? val : JSON.stringify(val)}
                                </option>
                            );
                        })}
                    </select>
                </div>

                {/* Method Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Method
                    </label>
                    <select 
                        value={selectedMethod} 
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="">All methods</option>
                        {filterOptions.methods.map((m, idx) => {
                            const val = typeof m === 'object' && m !== null ? (m.name || m.label || m.id || idx) : m;
                            return (
                                <option key={val} value={val}>
                                    {typeof val === 'string' ? val : JSON.stringify(val)}
                                </option>
                            );
                        })}
                    </select>
                </div>
            </FilterPanel>

            {/* ============================================================== */}
            {/* 3. MAIN SECTION: COMMON DATATABLE & SIDE DRAWER                */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start flex-1 min-h-0">
                
                {/* Left Section: Reusable DataTable */}
                <div className={`${isDrawerOpen ? 'lg:col-span-8' : 'lg:col-span-12'} transition-all duration-300 flex flex-col min-h-0`}>
                    <DataTable
                        tableId="attendance-records-table"
                        columns={tableColumns}
                        data={records}
                        loading={loading}
                        showSno={true}
                        snoTitle="#"
                        pagination={dataTablePagination}
                        onRowClick={(row) => fetchRecordDetails(row.id)}
                        rowClassName={(row) => selectedRecordId === row.id ? 'bg-amber-50/50 dark:bg-amber-500/10' : ''}
                        toolbarExtra={
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsManualModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                                    title="Manual check-in"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Manual check-in</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleExportReport}
                                    disabled={exporting}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                                    title="Export report"
                                >
                                    <Download className={`w-3.5 h-3.5 ${exporting ? 'animate-bounce' : ''}`} />
                                    <span>Export</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => fetchAttendanceHistory(true)}
                                    className="p-1 rounded-lg bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-slate-50 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                                    title="Refresh"
                                >
                                    <RotateCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        }
                    />
                </div>

                {/* Right Section: Member Check-in Details Side Drawer */}
                {isDrawerOpen && (
                    <div className="lg:col-span-4 transition-all duration-300">
                        <div className="attendance-drawer sticky top-3">
                            
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Member check-in details
                                </h3>
                                <button
                                    type="button"
                                    onClick={closeDrawer}
                                    className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {drawerLoading ? (
                                <div className="py-20 flex flex-col items-center justify-center gap-2">
                                    <RotateCw className="w-6 h-6 animate-spin text-amber-500" />
                                    <span className="text-xs font-medium text-slate-400">Loading details...</span>
                                </div>
                            ) : drawerDetails ? (
                                <div className="space-y-3.5 pt-3.5 flex-1 overflow-y-auto">
                                    
                                    {/* Member Profile Card */}
                                    <div className="flex items-center gap-3">
                                        {drawerDetails.member?.photo ? (
                                            <img 
                                                src={drawerDetails.member.photo} 
                                                alt={drawerDetails.member.name} 
                                                className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-white/10" 
                                            />
                                        ) : (
                                            <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-200">
                                                {drawerDetails.member?.name?.charAt(0) || 'm'}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-1">
                                                <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                                    {drawerDetails.member?.name}
                                                </h4>
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400">
                                                    {drawerDetails.member?.status || 'Active member'}
                                                </span>
                                            </div>
                                            <p className="text-xs font-medium text-slate-400 mt-0.5">
                                                {drawerDetails.member?.phone}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Member Spec Attributes */}
                                    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl space-y-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                <User className="w-3.5 h-3.5" />
                                                Member id
                                            </span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                {drawerDetails.member?.memberId || '-'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Plan
                                            </span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                {drawerDetails.member?.plan?.name || '-'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5" />
                                                Plan validity
                                            </span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                {drawerDetails.member?.plan?.validityDate} 
                                                {drawerDetails.member?.plan?.daysLeft !== undefined && (
                                                    <span className="text-amber-600 dark:text-amber-400 ml-1">
                                                        ({drawerDetails.member?.plan?.daysLeft} days left)
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Section 2: Attendance Log Details */}
                                    <div>
                                        <h5 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2">
                                            Attendance details
                                        </h5>
                                        <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl space-y-2 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    Date
                                                </span>
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {drawerDetails.attendance?.date || '-'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    Check-in time
                                                </span>
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {drawerDetails.attendance?.checkInTime || '-'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <RotateCw className="w-3.5 h-3.5" />
                                                    Scan count (today)
                                                </span>
                                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                                    {drawerDetails.attendance?.scanCountToday ?? 1}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    Status
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusBadgeClass(drawerDetails.attendance?.status)}`}>
                                                    {drawerDetails.attendance?.status || 'Checked in'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <QrCode className="w-3.5 h-3.5" />
                                                    Method
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getMethodBadgeClass(drawerDetails.attendance?.method)}`}>
                                                    {drawerDetails.attendance?.method || 'App (QR)'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                                    <UserCheck className="w-3.5 h-3.5" />
                                                    Marked by
                                                </span>
                                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                                    {drawerDetails.attendance?.markedBy || 'Self (Member App)'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons: View Full History & Member Profile */}
                                    <div className="pt-2 flex flex-col gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleViewMemberHistory(drawerDetails.member?.memberId)}
                                            className="w-full py-2 px-3 rounded-lg border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>View full history</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleNavigateMemberProfile(drawerDetails.member?.memberId || drawerDetails.member?.id)}
                                            style={{ 
                                                background: 'var(--gradient-primary, var(--app-primary, #f97316))',
                                                boxShadow: 'var(--shadow-primary)'
                                            }}
                                            className="w-full py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:opacity-95"
                                        >
                                            <User className="w-3.5 h-3.5" />
                                            <span>Member profile</span>
                                        </button>
                                    </div>

                                </div>
                            ) : null}
                        </div>
                    </div>
                )}

            </div>

            {/* Full-Featured Manual Attendance Modal Dialog */}
            <ManualAttendanceModal
                isOpen={isManualModalOpen}
                onClose={() => setIsManualModalOpen(false)}
                gym={gym}
                onNavigate={onNavigate}
                onAttendanceMarked={() => fetchAttendanceHistory(true)}
            />

        </div>
    );
};

export default ClientAttendanceMasterPage;
