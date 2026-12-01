import { useState, useEffect, useMemo, useCallback } from 'react';
import { useCompanyPageSize } from '@/common';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

const formatDateForInput = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const useAttendanceReportLogic = ({ gym, onNavigate } = {}) => {
    const { showAlert } = useAlert();

    // Default 30-day window
    const defaultDateRange = useMemo(() => {
        const today = new Date();
        const start = new Date();
        start.setDate(today.getDate() - 29);
        return {
            startDate: formatDateForInput(start),
            endDate: formatDateForInput(today)
        };
    }, []);

    // Filter Form State
    const [reportType, setReportType] = useState('daily'); // 'daily' | 'weekly' | 'monthly'
    const [startDate, setStartDate] = useState(defaultDateRange.startDate);
    const [endDate, setEndDate] = useState(defaultDateRange.endDate);
    const [selectedPlanId, setSelectedPlanId] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedMethod, setSelectedMethod] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Applied Filters for API Queries
    const [appliedFilters, setAppliedFilters] = useState({
        startDate: defaultDateRange.startDate,
        endDate: defaultDateRange.endDate,
        planId: 'all',
        status: 'all',
        method: 'all',
        search: ''
    });

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useCompanyPageSize(10);
    const [pagination, setPagination] = useState({
        totalRecords: 0,
        currentPage: 1,
        totalPages: 1,
        limit: 10
    });

    // Report Analytics Data State
    const [kpis, setKpis] = useState({
        totalCheckIns: { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
        uniqueMembers: { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
        avgCheckInsPerDay: { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
        activeMembers: { count: 0, growthPercent: 0, subtitle: 'Checked in at least once' }
    });

    const [dailyTrend, setDailyTrend] = useState([]);
    const [attendanceByPlan, setAttendanceByPlan] = useState([]);
    const [checkInStatus, setCheckInStatus] = useState([]);
    const [attendanceByMethod, setAttendanceByMethod] = useState([]);
    const [peakHours, setPeakHours] = useState([]);
    const [records, setRecords] = useState([]);

    // Loading & Refreshing States
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(null);

    // Dropdown options
    const [filterOptions, setFilterOptions] = useState({
        plans: [],
        statuses: ['Present', 'Late', 'Excused'],
        methods: ['App (QR)', 'Manual', 'Admin', 'Device']
    });

    // Resolve Gym ID
    const gymId = useMemo(() => {
        if (gym?.id) return gym.id;
        if (gym?._id) return gym._id;
        if (gym?.gymId) return gym.gymId;
        try {
            const company = JSON.parse(localStorage.getItem('company') || localStorage.getItem('client_company') || '{}');
            if (company?.id) return company.id;
            if (company?.gymId) return company.gymId;
        } catch (_) {}
        return localStorage.getItem('active_gym_id') || localStorage.getItem('gym_id') || 2;
    }, [gym]);

    // Fetch Filter Options
    const fetchFilterOptions = useCallback(async () => {
        try {
            const res = await api.get('/api/v1/attendance/filter-options', {
                params: { gymId }
            });
            if (res && (res.success || res.data)) {
                const data = res.data || res;
                if (Array.isArray(data.plans) && data.plans.length > 0) {
                    setFilterOptions(prev => ({
                        ...prev,
                        plans: data.plans.map((p, idx) => ({
                            id: p.id ?? p.planId ?? idx,
                            name: p.name || p.planName || 'Plan'
                        }))
                    }));
                }
            }
        } catch (_) {}
    }, [gymId]);

    // Fetch Attendance Report API
    const fetchAttendanceReport = useCallback(async (isManualRefresh = false) => {
        if (isManualRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        try {
            const params = {
                page,
                limit,
                startDate: appliedFilters.startDate,
                endDate: appliedFilters.endDate,
                planId: appliedFilters.planId !== 'all' ? appliedFilters.planId : undefined,
                status: appliedFilters.status !== 'all' ? appliedFilters.status : undefined,
                method: appliedFilters.method !== 'all' ? appliedFilters.method : undefined,
                search: appliedFilters.search?.trim() || undefined,
                gymId
            };

            const res = await api.get('/api/v1/attendance/report', { params });

            if (res && (res.success || res.kpis || res.records)) {
                // KPIs
                if (res.kpis) {
                    setKpis({
                        totalCheckIns: res.kpis.totalCheckIns || { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
                        uniqueMembers: res.kpis.uniqueMembers || { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
                        avgCheckInsPerDay: res.kpis.avgCheckInsPerDay || { count: 0, growthPercent: 0, subtitle: 'vs previous period' },
                        activeMembers: res.kpis.activeMembers || { count: 0, growthPercent: 0, subtitle: 'Checked in at least once' }
                    });
                }

                // Trends & Breakdown
                setDailyTrend(Array.isArray(res.dailyTrend) ? res.dailyTrend : []);
                setAttendanceByPlan(Array.isArray(res.attendanceByPlan) ? res.attendanceByPlan : []);
                setCheckInStatus(Array.isArray(res.checkInStatus) ? res.checkInStatus : []);
                setAttendanceByMethod(Array.isArray(res.attendanceByMethod) ? res.attendanceByMethod : []);
                setPeakHours(Array.isArray(res.peakHours) ? res.peakHours : []);

                // Pagination
                if (res.pagination) {
                    setPagination({
                        totalRecords: res.pagination.totalRecords || 0,
                        currentPage: res.pagination.currentPage || page,
                        totalPages: res.pagination.totalPages || 1,
                        limit: res.pagination.limit || limit
                    });
                }

                // Records Normalization
                const rawList = Array.isArray(res.records) ? res.records : [];
                setRecords(rawList.map(r => ({
                    ...r,
                    name: r.name || r.memberName || 'Member',
                    phone: r.phone || r.memberPhone || '',
                    photo: r.photo || r.avatarUrl || null,
                    planName: r.planName || r.plan?.name || (typeof r.plan === 'string' ? r.plan : '-'),
                    scanCount: r.scanCount ?? r.scanCountToday ?? 1,
                    markedBy: r.markedBy || '-',
                    remarks: r.remarks || '-'
                })));
            } else {
                setRecords([]);
            }
        } catch (err) {
            console.error('Failed to fetch attendance report:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to load attendance report');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, limit, appliedFilters, gymId]);

    // Apply Filters Click
    const handleApplyFilters = useCallback(() => {
        setPage(1);
        setAppliedFilters({
            startDate,
            endDate,
            planId: selectedPlanId,
            status: selectedStatus,
            method: selectedMethod,
            search: searchQuery
        });
    }, [startDate, endDate, selectedPlanId, selectedStatus, selectedMethod, searchQuery]);

    // Reset Filters Click
    const handleResetFilters = useCallback(() => {
        setReportType('daily');
        setStartDate(defaultDateRange.startDate);
        setEndDate(defaultDateRange.endDate);
        setSelectedPlanId('all');
        setSelectedStatus('all');
        setSelectedMethod('all');
        setSearchQuery('');
        setPage(1);
        setAppliedFilters({
            startDate: defaultDateRange.startDate,
            endDate: defaultDateRange.endDate,
            planId: 'all',
            status: 'all',
            method: 'all',
            search: ''
        });
    }, [defaultDateRange]);

    // Export Handler
    const handleExportReport = useCallback(async () => {
        setExporting(true);
        try {
            const params = {
                startDate: appliedFilters.startDate,
                endDate: appliedFilters.endDate,
                planId: appliedFilters.planId !== 'all' ? appliedFilters.planId : undefined,
                status: appliedFilters.status !== 'all' ? appliedFilters.status : undefined,
                method: appliedFilters.method !== 'all' ? appliedFilters.method : undefined,
                search: appliedFilters.search?.trim() || undefined,
                gymId
            };
            const res = await api.get('/api/v1/attendance/export', { params });
            if (typeof res === 'string' && res.includes(',')) {
                const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `Attendance_Report_${appliedFilters.startDate}_to_${appliedFilters.endDate}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showAlert?.('Attendance report exported!', 'success');
            } else if (res?.downloadUrl) {
                window.open(res.downloadUrl, '_blank');
                showAlert?.('Report download started!', 'success');
            } else {
                // Client-side CSV generator fallback
                if (!records || records.length === 0) {
                    showAlert?.('No records to export', 'info');
                    return;
                }
                const headers = ['#', 'Member ID', 'Name', 'Phone', 'Plan', 'Date', 'Check-In Time', 'Scan Count', 'Status', 'Method', 'Marked By', 'Remarks'];
                const rows = records.map((r, i) => [
                    i + 1,
                    `"${r.memberId || ''}"`,
                    `"${r.name || ''}"`,
                    `"${r.phone || ''}"`,
                    `"${r.planName || ''}"`,
                    `"${r.date || ''}"`,
                    `"${r.checkInTime || ''}"`,
                    r.scanCount ?? 1,
                    `"${r.status || ''}"`,
                    `"${r.method || ''}"`,
                    `"${r.markedBy || '-'}"`,
                    `"${r.remarks || '-'}"`
                ]);
                const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `Attendance_Report_${appliedFilters.startDate}_to_${appliedFilters.endDate}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showAlert?.('Attendance CSV report downloaded!', 'success');
            }
        } catch (err) {
            console.error('Export failed:', err);
            showAlert?.('Failed to export report', 'error');
        } finally {
            setExporting(false);
        }
    }, [appliedFilters, gymId, records, showAlert]);

    useEffect(() => {
        fetchFilterOptions();
    }, [fetchFilterOptions]);

    useEffect(() => {
        fetchAttendanceReport();
    }, [fetchAttendanceReport]);

    return {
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
        appliedFilters,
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
        error,
        fetchAttendanceReport,

        page,
        setPage,
        limit,
        setLimit,
        pagination,

        exporting,
        handleExportReport
    };
};

