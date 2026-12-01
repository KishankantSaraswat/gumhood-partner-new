import React, { useMemo } from 'react';
import { 
    Users, UserCheck, Clock, Calendar, Search, RotateCw, Download, 
    Filter, ArrowUpRight, CheckCircle2, MoreVertical, FileText, 
    BarChart3, Activity, PieChart as PieIcon, TrendingUp, Sparkles, AlertCircle
} from 'lucide-react';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
    CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import { DataTable, FilterPanel, DateInput } from '@/common';
import { useAttendanceReportLogic } from './attendanceReport.logic';
import './attendanceReport.css';

// Chart Color Palettes
const PLAN_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#06b6d4', '#ec4899', '#94a3b8'];
const STATUS_COLORS = ['#10b981', '#f59e0b', '#ec4899', '#94a3b8'];
const METHOD_COLORS = ['#3b82f6', '#d946ef', '#f59e0b', '#06b6d4'];

const PLAN_DOT_CLASSES = ['bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-pink-500', 'bg-slate-400'];
const STATUS_DOT_CLASSES = ['bg-emerald-500', 'bg-amber-500', 'bg-pink-500', 'bg-slate-400'];
const METHOD_DOT_CLASSES = ['bg-blue-500', 'bg-fuchsia-500', 'bg-amber-500', 'bg-cyan-500'];

/**
 * Enterprise Attendance Report Page
 * Visual analytics dashboard with 4 Top KPI Cards, 5 Interactive Charts,
 * FilterPanel, and Detailed Attendance Records DataTable.
 */
export const AttendanceReportPage = ({ gym, onNavigate }) => {
    const { isDark } = useTheme();

    const {
        reportType,
        setReportType,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        selectedPlanId,
        setSelectedPlanId,
        selectedStatus,
        setSelectedStatus,
        selectedMethod,
        setSelectedMethod,
        searchQuery,
        setSearchQuery,
        handleApplyFilters,
        handleResetFilters,
        filterOptions,

        kpis,
        dailyTrend,
        attendanceByPlan,
        checkInStatus,
        attendanceByMethod,
        peakHours,
        records,

        loading,
        refreshing,
        fetchAttendanceReport,

        page,
        setPage,
        limit,
        setLimit,
        pagination,

        exporting,
        handleExportReport
    } = useAttendanceReportLogic({ gym, onNavigate });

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
        if (s.includes('in') || s.includes('present')) return 'status-pill-checked-in';
        return 'status-pill-checked-out';
    };

    const formatNumber = (num) => {
        if (num === undefined || num === null) return '0';
        return Number(num).toLocaleString('en-IN');
    };

    const getInitial = (name = 'M') => {
        if (!name || typeof name !== 'string') return 'M';
        const ch = name.trim().charAt(0);
        return ch ? ch.toUpperCase() : 'M';
    };

    // Columns for Detailed Attendance Records Table
    const tableColumns = useMemo(() => [
        {
            key: 'member',
            title: 'Member',
            width: '210px',
            render: (row) => (
                <div className="flex items-center gap-2">
                    {row.photo ? (
                        <img 
                            src={row.photo} 
                            alt={row.name} 
                            className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-white/10 shrink-0" 
                        />
                    ) : (
                        <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs font-bold shrink-0">
                            {getInitial(row.name)}
                        </div>
                    )}
                    <div className="min-w-0">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white block truncate">
                            {row.name}
                        </span>
                        {row.phone && (
                            <span className="text-[10px] text-slate-400 block truncate">
                                {row.phone}
                            </span>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'memberId',
            title: 'Member id',
            width: '110px',
            render: (row) => (
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    {row.memberId}
                </span>
            )
        },
        {
            key: 'plan',
            title: 'Plan',
            width: '150px',
            render: (row) => (
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate block">
                    {row.planName || '-'}
                </span>
            )
        },
        {
            key: 'date',
            title: 'Date',
            width: '120px',
            render: (row) => (
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {row.date}
                </span>
            )
        },
        {
            key: 'checkInTime',
            title: 'Check-in time',
            width: '110px',
            render: (row) => (
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {row.checkInTime}
                </span>
            )
        },
        {
            key: 'scanCount',
            title: 'Scan count',
            width: '90px',
            align: 'center',
            render: (row) => (
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {row.scanCount ?? 1}
                </span>
            )
        },
        {
            key: 'status',
            title: 'Status',
            width: '110px',
            render: (row) => (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-block ${getStatusBadgeClass(row.status)}`}>
                    {row.status || 'Checked in'}
                </span>
            )
        },
        {
            key: 'method',
            title: 'Method',
            width: '110px',
            render: (row) => (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-block ${getMethodBadgeClass(row.method)}`}>
                    {row.method || 'App (QR)'}
                </span>
            )
        },
        {
            key: 'markedBy',
            title: 'Marked by',
            width: '120px',
            render: (row) => (
                <span className="text-xs text-slate-600 dark:text-slate-400">
                    {row.markedBy || '-'}
                </span>
            )
        },
        {
            key: 'remarks',
            title: 'Remarks',
            width: '130px',
            render: (row) => (
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                    {row.remarks || '-'}
                </span>
            )
        }
    ], []);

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
        <div className="attendance-report-container select-none">
            
            {/* ============================================================== */}
            {/* 1. TOP FILTER BAR (6 COLUMNS IN 1 ROW)                         */}
            {/* ============================================================== */}
            <FilterPanel
                title="Filter attendance report"
                icon={<Filter className="w-3.5 h-3.5" />}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                applyText="Apply filters"
                resetText="Reset"
                gridColsClassName="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
                compact={true}
                defaultExpanded={true}
            >
                {/* Report Type */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Report type
                    </label>
                    <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="daily">Daily report</option>
                        <option value="weekly">Weekly report</option>
                        <option value="monthly">Monthly report</option>
                    </select>
                </div>

                {/* Date Range: Start & End */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Date range
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                        <DateInput
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="h-8 w-full px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-[11px] font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                        />
                        <DateInput
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="h-8 w-full px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-[11px] font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                        />
                    </div>
                </div>

                {/* Plan */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Plan
                    </label>
                    <select 
                        value={selectedPlanId}
                        onChange={(e) => setSelectedPlanId(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="all">All plans</option>
                        {filterOptions.plans.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>

                {/* Status */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Status
                    </label>
                    <select 
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="all">All status</option>
                        <option value="present">Present</option>
                        <option value="late">Late</option>
                        <option value="excused">Excused</option>
                    </select>
                </div>

                {/* Method */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Method
                    </label>
                    <select 
                        value={selectedMethod}
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                    >
                        <option value="all">All methods</option>
                        <option value="qr">App (QR)</option>
                        <option value="manual">Manual</option>
                        <option value="admin">Admin</option>
                        <option value="device">Device</option>
                    </select>
                </div>
            </FilterPanel>

            {/* ============================================================== */}
            {/* 2. TOP KPI SUMMARY CARDS                                       */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {/* Total Check-ins */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-2.5">
                        <div className="attendance-kpi-icon-wrapper bg-amber-50 dark:bg-amber-500/15 text-amber-500">
                            <Users className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Total check-ins
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.totalCheckIns.count)}
                                </span>
                                {kpis.totalCheckIns.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                        ↑ {kpis.totalCheckIns.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{kpis.totalCheckIns.subtitle}</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-amber-500">
                        <div className="sparkline-bar h-[40%]" /><div className="sparkline-bar h-[70%]" />
                        <div className="sparkline-bar h-[55%]" /><div className="sparkline-bar h-[90%]" /><div className="sparkline-bar h-[100%]" />
                    </div>
                </div>

                {/* Unique Members */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-2.5">
                        <div className="attendance-kpi-icon-wrapper bg-blue-50 dark:bg-blue-500/15 text-blue-500">
                            <UserCheck className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Unique members
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.uniqueMembers.count)}
                                </span>
                                {kpis.uniqueMembers.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                        ↑ {kpis.uniqueMembers.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{kpis.uniqueMembers.subtitle}</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-blue-500">
                        <div className="sparkline-bar h-[30%]" /><div className="sparkline-bar h-[50%]" />
                        <div className="sparkline-bar h-[80%]" /><div className="sparkline-bar h-[65%]" /><div className="sparkline-bar h-[95%]" />
                    </div>
                </div>

                {/* Avg Check-ins per Day */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-2.5">
                        <div className="attendance-kpi-icon-wrapper bg-rose-50 dark:bg-rose-500/15 text-rose-500">
                            <Clock className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Avg. check-ins per day
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.avgCheckInsPerDay.count)}
                                </span>
                                {kpis.avgCheckInsPerDay.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                        ↑ {kpis.avgCheckInsPerDay.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{kpis.avgCheckInsPerDay.subtitle}</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-rose-500">
                        <div className="sparkline-bar h-[50%]" /><div className="sparkline-bar h-[65%]" />
                        <div className="sparkline-bar h-[45%]" /><div className="sparkline-bar h-[85%]" /><div className="sparkline-bar h-[90%]" />
                    </div>
                </div>

                {/* Active Members */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-2.5">
                        <div className="attendance-kpi-icon-wrapper bg-purple-50 dark:bg-purple-500/15 text-purple-500">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Active members
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-xl font-black text-slate-900 dark:text-white">
                                    {formatNumber(kpis.activeMembers.count)}
                                </span>
                                {kpis.activeMembers.growthPercent !== undefined && (
                                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                        ↑ {kpis.activeMembers.growthPercent}%
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{kpis.activeMembers.subtitle}</span>
                        </div>
                    </div>
                    <div className="sparkline-bars text-purple-500">
                        <div className="sparkline-bar h-[35%]" /><div className="sparkline-bar h-[60%]" />
                        <div className="sparkline-bar h-[75%]" /><div className="sparkline-bar h-[80%]" /><div className="sparkline-bar h-[100%]" />
                    </div>
                </div>
            </div>

            {/* ============================================================== */}
            {/* 3. ROW 1 CHARTS: DAILY ATTENDANCE TREND & ATTENDANCE BY PLAN   */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
                
                {/* Daily Attendance Trend (7 cols) */}
                <div className="lg:col-span-7 report-chart-card">
                    <div className="flex items-center justify-between mb-1.5">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Daily attendance trend
                            </h3>
                            <p className="text-[11px] text-slate-400">
                                Comparison of total check-ins vs unique members
                            </p>
                        </div>
                        {/* Legend */}
                        <div className="flex items-center gap-3 text-xs">
                            <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                <span className="text-slate-600 dark:text-slate-300 font-medium">Total check-ins</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                <span className="text-slate-600 dark:text-slate-300 font-medium">Unique members</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="trendAmber" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="trendBlue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'} />
                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#0f172a', 
                                        borderColor: 'rgba(255,255,255,0.1)', 
                                        borderRadius: '0.625rem',
                                        color: '#fff',
                                        fontSize: '11px'
                                    }} 
                                />
                                <Area type="monotone" dataKey="totalCheckIns" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#trendAmber)" />
                                <Area type="monotone" dataKey="uniqueMembers" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#trendBlue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Attendance by Plan (5 cols) */}
                <div className="lg:col-span-5 report-chart-card">
                    <div className="flex items-center justify-between mb-1.5">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Attendance by plan
                        </h3>
                        <span className="text-xs font-semibold text-slate-400">Check-ins</span>
                    </div>

                    <div className="flex items-center gap-3 flex-1">
                        {/* Donut Chart with Centered Total */}
                        <div className="relative w-32 h-32 shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={attendanceByPlan}
                                        dataKey="checkIns"
                                        nameKey="planName"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={38}
                                        outerRadius={56}
                                        paddingAngle={3}
                                    >
                                        {attendanceByPlan.map((_, i) => (
                                            <Cell key={`cell-plan-${i}`} fill={PLAN_COLORS[i % PLAN_COLORS.length]} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="donut-center-badge">
                                <span className="text-sm font-black text-slate-900 dark:text-white block">
                                    {formatNumber(kpis.totalCheckIns.count)}
                                </span>
                                <span className="text-[9px] text-slate-400 block -mt-0.5">Total check-ins</span>
                            </div>
                        </div>

                        {/* Plan Legend List */}
                        <div className="flex-1 space-y-1 text-xs">
                            {attendanceByPlan.map((p, i) => (
                                <div key={p.planName || i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${PLAN_DOT_CLASSES[i % PLAN_DOT_CLASSES.length]}`} />
                                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{p.planName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-right shrink-0">
                                        <span className="font-bold text-slate-900 dark:text-white">{p.checkIns}</span>
                                        <span className="text-slate-400 font-mono text-[11px] w-8">{p.percentage}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {/* ============================================================== */}
            {/* 4. ROW 2 CHARTS: STATUS, METHOD & PEAK HOURS                   */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-2.5">
                
                {/* 1. Check-in Status Donut (3 cols) */}
                <div className="lg:col-span-3 report-chart-card">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                        Check-in status
                    </h3>
                    <div className="flex items-center gap-2 flex-1">
                        <div className="relative w-24 h-24 shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={checkInStatus}
                                        dataKey="count"
                                        nameKey="status"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={28}
                                        outerRadius={42}
                                        paddingAngle={3}
                                    >
                                        {checkInStatus.map((_, i) => (
                                            <Cell key={`cell-st-${i}`} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="donut-center-badge">
                                <span className="text-xs font-black text-slate-900 dark:text-white block">
                                    {formatNumber(kpis.totalCheckIns.count)}
                                </span>
                                <span className="text-[8px] text-slate-400 block -mt-0.5">Check-ins</span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-1 text-xs">
                            {checkInStatus.map((st, i) => (
                                <div key={st.status || i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT_CLASSES[i % STATUS_DOT_CLASSES.length]}`} />
                                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{st.status}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-right shrink-0">
                                        <span className="font-bold text-slate-900 dark:text-white">{st.count}</span>
                                        <span className="text-slate-400 font-mono text-[10px]">{st.percentage}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. Attendance by Method Donut (4 cols) */}
                <div className="lg:col-span-4 report-chart-card">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                        Attendance by method
                    </h3>
                    <div className="flex items-center gap-2 flex-1">
                        <div className="relative w-24 h-24 shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={attendanceByMethod}
                                        dataKey="count"
                                        nameKey="method"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={28}
                                        outerRadius={42}
                                        paddingAngle={3}
                                    >
                                        {attendanceByMethod.map((_, i) => (
                                            <Cell key={`cell-m-${i}`} fill={METHOD_COLORS[i % METHOD_COLORS.length]} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="donut-center-badge">
                                <span className="text-xs font-black text-slate-900 dark:text-white block">
                                    {formatNumber(kpis.totalCheckIns.count)}
                                </span>
                                <span className="text-[8px] text-slate-400 block -mt-0.5">Check-ins</span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-1 text-xs">
                            {attendanceByMethod.map((m, i) => (
                                <div key={m.method || i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${METHOD_DOT_CLASSES[i % METHOD_DOT_CLASSES.length]}`} />
                                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{m.method}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-right shrink-0">
                                        <span className="font-bold text-slate-900 dark:text-white">{m.count}</span>
                                        <span className="text-slate-400 font-mono text-[10px]">{m.percentage}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 3. Peak Hours Bar Chart (5 cols) */}
                <div className="lg:col-span-5 report-chart-card">
                    <div className="flex items-center justify-between mb-1.5">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Peak hours
                        </h3>
                        <span className="text-xs font-semibold text-slate-400">Check-ins</span>
                    </div>

                    <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={peakHours} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'} />
                                <XAxis dataKey="hourLabel" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }}
                                    contentStyle={{ 
                                        backgroundColor: '#0f172a', 
                                        borderColor: 'rgba(255,255,255,0.1)', 
                                        borderRadius: '0.5rem',
                                        color: '#fff',
                                        fontSize: '11px'
                                    }}
                                />
                                <Bar dataKey="checkIns" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            {/* ============================================================== */}
            {/* 5. DETAILED ATTENDANCE RECORDS DATATABLE                       */}
            {/* ============================================================== */}
            <div className="flex flex-col gap-2">
                <DataTable
                    tableId="detailed-attendance-report-table"
                    columns={tableColumns}
                    data={records}
                    loading={loading}
                    showSno={true}
                    snoTitle="#"
                    pagination={dataTablePagination}
                    toolbarExtra={
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                <input 
                                    type="text"
                                    placeholder="Search by member, phone or id..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                                    className="h-7 pl-8 pr-2 w-48 rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 text-xs outline-none focus:border-amber-500"
                                />
                            </div>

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
                                onClick={() => fetchAttendanceReport(true)}
                                className="p-1 rounded-lg bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-slate-50 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                                title="Refresh"
                            >
                                <RotateCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    }
                />
            </div>

        </div>
    );
};

export default AttendanceReportPage;

