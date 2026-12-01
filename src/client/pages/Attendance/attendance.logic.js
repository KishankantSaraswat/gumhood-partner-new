import { useState, useEffect, useMemo, useCallback } from 'react';
import { formatDateDDMMYYYY, useCompanyPageSize } from '@/common';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

// Safe date helpers
const formatDateForInput = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const useClientAttendanceLogic = ({ gym, onNavigate } = {}) => {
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

    // Filter Form States (Staged for when "Search" is clicked)
    const [startDate, setStartDate] = useState(defaultDateRange.startDate);
    const [endDate, setEndDate] = useState(defaultDateRange.endDate);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedMethod, setSelectedMethod] = useState('');

    // Applied Filters for Querying
    const [appliedFilters, setAppliedFilters] = useState({
        startDate: defaultDateRange.startDate,
        endDate: defaultDateRange.endDate,
        search: '',
        planId: '',
        status: '',
        method: ''
    });

    // Pagination State
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useCompanyPageSize(10);
    const [pagination, setPagination] = useState({
        totalRecords: 0,
        currentPage: 1,
        totalPages: 1,
        limit: 10
    });

    // KPI Summary Cards State
    const [kpis, setKpis] = useState({
        totalCheckIns: { count: 0, growthPercent: 0 },
        uniqueMembers: { count: 0, growthPercent: 0 },
        avgCheckInsPerDay: { count: 0, growthPercent: 0 },
        activeMembers: { count: 0, growthPercent: 0 }
    });

    // Records Table State
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    // Dropdown Filter Options State
    const [filterOptions, setFilterOptions] = useState({
        plans: [],
        statuses: ['Checked In', 'Checked Out'],
        methods: ['App (QR)', 'Manual', 'Biometric', 'Face ID']
    });
    const [filterOptionsLoading, setFilterOptionsLoading] = useState(false);

    // Side Drawer (Member Check-in Details) State
    const [selectedRecordId, setSelectedRecordId] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [drawerDetails, setDrawerDetails] = useState(null);
    const [drawerLoading, setDrawerLoading] = useState(false);

    // Manual Check-In Modal State
    const [showManualModal, setShowManualModal] = useState(false);
    const [manualForm, setManualForm] = useState({
        memberId: '',
        date: formatDateForInput(new Date()),
        time: new Date().toTimeString().slice(0, 5),
        method: 'Manual'
    });
    const [manualSubmitting, setManualSubmitting] = useState(false);

    // Exporting State
    const [exporting, setExporting] = useState(false);

    // Resolve Active Gym ID
    const gymId = useMemo(() => {
        if (gym?.id) return gym.id;
        if (gym?._id) return gym._id;
        if (gym?.gymId) return gym.gymId;
        try {
            const company = JSON.parse(localStorage.getItem('company') || localStorage.getItem('client_company') || '{}');
            if (company?.id) return company.id;
            if (company?.gymId) return company.gymId;
        } catch (_) {}
        return localStorage.getItem('active_gym_id') || localStorage.getItem('gym_id') || null;
    }, [gym]);

    // Fetch Filter Options (Plans, Statuses, Methods)
    const fetchFilterOptions = useCallback(async () => {
        setFilterOptionsLoading(true);
        try {
            const res = await api.get('/api/v1/attendance/filter-options', {
                params: gymId ? { gymId } : {}
            });
            if (res && (res.success || res.data)) {
                const data = res.data || res;

                // Normalize plans: ensure each item is { id, name }
                const rawPlans = Array.isArray(data.plans) ? data.plans : [];
                const normalizedPlans = rawPlans.map((p, idx) => {
                    if (typeof p === 'object' && p !== null) {
                        return {
                            id: p.id ?? p.planId ?? p._id ?? idx,
                            name: p.name || p.planName || p.title || 'Plan'
                        };
                    }
                    return { id: p, name: String(p) };
                });

                // Normalize statuses: ensure strings
                const rawStatuses = Array.isArray(data.statuses) && data.statuses.length ? data.statuses : ['Checked In', 'Checked Out'];
                const normalizedStatuses = rawStatuses.map(s => {
                    if (typeof s === 'object' && s !== null) {
                        return s.name || s.label || s.status || s.id || String(s);
                    }
                    return String(s);
                });

                // Normalize methods: ensure strings
                const rawMethods = Array.isArray(data.methods) && data.methods.length ? data.methods : ['App (QR)', 'Manual', 'Biometric', 'Face ID'];
                const normalizedMethods = rawMethods.map(m => {
                    if (typeof m === 'object' && m !== null) {
                        return m.name || m.label || m.method || m.id || String(m);
                    }
                    return String(m);
                });

                setFilterOptions({
                    plans: normalizedPlans,
                    statuses: normalizedStatuses,
                    methods: normalizedMethods
                });
            }
        } catch (err) {
            console.warn('Filter options fallback due to network/endpoint availability:', err?.message);
        } finally {
            setFilterOptionsLoading(false);
        }
    }, [gymId]);

    // Fetch Attendance History & KPIs
    const fetchAttendanceHistory = useCallback(async (isManualRefresh = false) => {
        if (isManualRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        try {
            const params = {
                page,
                limit,
                startDate: appliedFilters.startDate,
                endDate: appliedFilters.endDate
            };

            if (appliedFilters.search?.trim()) params.search = appliedFilters.search.trim();
            if (appliedFilters.planId) params.planId = appliedFilters.planId;
            if (appliedFilters.status) params.status = appliedFilters.status;
            if (appliedFilters.method) params.method = appliedFilters.method;
            if (gymId) params.gymId = gymId;

            const res = await api.get('/api/v1/attendance/history', { params });

            if (res && (res.success || res.records)) {
                // Support both res.stats (actual API format) and res.kpis
                const rawStats = res.stats || res.kpis || {};
                
                const parseGrowth = (growthVal) => {
                    if (growthVal === undefined || growthVal === null) return 0;
                    if (typeof growthVal === 'number') return growthVal;
                    const parsed = parseInt(String(growthVal).replace(/[^0-9-]/g, ''), 10);
                    return isNaN(parsed) ? 0 : parsed;
                };

                setKpis({
                    totalCheckIns: {
                        count: rawStats.totalCheckIns?.count ?? rawStats.totalCheckIns ?? 0,
                        growthPercent: rawStats.totalCheckIns?.growthPercent ?? parseGrowth(rawStats.totalCheckInsGrowth)
                    },
                    uniqueMembers: {
                        count: rawStats.uniqueMembers?.count ?? rawStats.uniqueMembers ?? 0,
                        growthPercent: rawStats.uniqueMembers?.growthPercent ?? parseGrowth(rawStats.uniqueMembersGrowth)
                    },
                    avgCheckInsPerDay: {
                        count: rawStats.avgCheckInsPerDay?.count ?? rawStats.avgDailyCheckIns ?? rawStats.avgCheckInsPerDay ?? 0,
                        growthPercent: rawStats.avgCheckInsPerDay?.growthPercent ?? parseGrowth(rawStats.avgDailyGrowth)
                    },
                    activeMembers: {
                        count: rawStats.activeMembers?.count ?? rawStats.activeMembers ?? 0,
                        growthPercent: rawStats.activeMembers?.growthPercent ?? parseGrowth(rawStats.activeMembersGrowth)
                    }
                });

                if (res.pagination) {
                    setPagination({
                        totalRecords: res.pagination.totalRecords || 0,
                        currentPage: res.pagination.currentPage || page,
                        totalPages: res.pagination.totalPages || 1,
                        limit: res.pagination.limit || limit
                    });
                }

                // Normalize incoming records so plan, member name, and avatar are always available
                const rawRecords = Array.isArray(res.records) ? res.records : [];
                const normalizedRecords = rawRecords.map(item => ({
                    ...item,
                    name: item.name || item.memberName || 'Member',
                    phone: item.phone || item.memberPhone || '',
                    photo: item.photo || item.avatarUrl || null,
                    planName: item.planName || item.plan?.name || (typeof item.plan === 'string' ? item.plan : '-'),
                    planValidity: item.planValidity || item.plan?.validityText || (item.plan?.expiryDate ? formatDateDDMMYYYY(item.plan.expiryDate, '') : ''),
                    scanCount: item.scanCount ?? item.scanCountToday ?? 1
                }));

                setRecords(normalizedRecords);
            } else {
                setRecords([]);
            }
        } catch (err) {
            console.error('Failed to fetch attendance history:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to load attendance records');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, limit, appliedFilters, gymId]);

    // Fetch Member Check-in Details for Drawer
    const fetchRecordDetails = useCallback(async (recordId) => {
        if (!recordId) return;
        setDrawerLoading(true);
        setSelectedRecordId(recordId);
        setIsDrawerOpen(true);
        try {
            const res = await api.get(`/api/v1/attendance/records/${recordId}`);
            if (res && (res.success || res.data)) {
                const data = res.data || res;
                // Normalize member and plan matching backend API schema
                const rawMember = data.member || {};
                const rawAttendance = data.attendance || {};

                const memberPlanName = rawMember.planName || rawMember.plan?.name || data.planName || data.plan?.name || '-';
                const memberValidity = rawMember.validTill || rawMember.plan?.validityDate || rawMember.plan?.validityText || data.validTill || data.planValidity || '-';
                const memberDaysLeft = rawMember.daysLeft ?? rawMember.plan?.daysLeft;

                const normalized = {
                    ...data,
                    member: {
                        ...rawMember,
                        name: rawMember.name || rawMember.memberName || data.memberName,
                        phone: rawMember.phone || rawMember.memberPhone || data.memberPhone,
                        email: rawMember.email,
                        photo: rawMember.avatarUrl || rawMember.photo || data.avatarUrl,
                        memberId: rawMember.memberId || data.memberId,
                        status: rawMember.membershipStatus || rawMember.status || 'Active Member',
                        plan: {
                            name: memberPlanName,
                            validityDate: memberValidity,
                            daysLeft: memberDaysLeft
                        }
                    },
                    attendance: {
                        ...rawAttendance,
                        date: rawAttendance.date || data.date,
                        checkInTime: rawAttendance.checkInTime || data.checkInTime,
                        scanCountToday: rawAttendance.scanCountToday ?? rawAttendance.scanCount ?? 1,
                        status: rawAttendance.status || data.status || 'Checked in',
                        method: rawAttendance.method || data.method || 'App (QR)',
                        markedBy: rawAttendance.markedBy || data.markedBy || 'Self (Member App)'
                    }
                };
                setDrawerDetails(normalized);
            } else {
                setDrawerDetails(res);
            }
        } catch (err) {
            console.error('Failed to fetch record details:', err);
            // Fallback: look up in local records list so drawer always shows full data smoothly
            const fallbackRecord = records.find(r => r.id === recordId);
            if (fallbackRecord) {
                setDrawerDetails({
                    member: {
                        name: fallbackRecord.name,
                        phone: fallbackRecord.phone,
                        photo: fallbackRecord.photo,
                        memberId: fallbackRecord.memberId,
                        status: 'Active member',
                        plan: {
                            name: fallbackRecord.planName,
                            validityDate: fallbackRecord.planValidity
                        }
                    },
                    attendance: {
                        date: fallbackRecord.date,
                        checkInTime: fallbackRecord.checkInTime,
                        scanCountToday: fallbackRecord.scanCount,
                        status: fallbackRecord.status,
                        method: fallbackRecord.method,
                        markedBy: fallbackRecord.markedBy || 'Self (Member App)'
                    }
                });
            } else {
                showAlert?.('Failed to load check-in details', 'error');
            }
        } finally {
            setDrawerLoading(false);
        }
    }, [records, showAlert]);

    // Close Drawer
    const closeDrawer = useCallback(() => {
        setIsDrawerOpen(false);
        setSelectedRecordId(null);
        setDrawerDetails(null);
    }, []);

    // Handle Search Click
    const handleApplyFilters = useCallback(() => {
        setPage(1);
        setAppliedFilters({
            startDate,
            endDate,
            search: searchQuery,
            planId: selectedPlanId,
            status: selectedStatus,
            method: selectedMethod
        });
    }, [startDate, endDate, searchQuery, selectedPlanId, selectedStatus, selectedMethod]);

    // Handle Reset Click
    const handleResetFilters = useCallback(() => {
        setStartDate(defaultDateRange.startDate);
        setEndDate(defaultDateRange.endDate);
        setSearchQuery('');
        setSelectedPlanId('');
        setSelectedStatus('');
        setSelectedMethod('');
        setPage(1);
        setAppliedFilters({
            startDate: defaultDateRange.startDate,
            endDate: defaultDateRange.endDate,
            search: '',
            planId: '',
            status: '',
            method: ''
        });
    }, [defaultDateRange]);

    // Handle Manual Check-In Submit
    const handleManualCheckInSubmit = useCallback(async (e) => {
        if (e) e.preventDefault();
        if (!manualForm.memberId?.trim()) {
            showAlert?.('Please enter a valid Member ID or phone', 'warning');
            return;
        }

        setManualSubmitting(true);
        try {
            const payload = {
                memberId: manualForm.memberId.trim(),
                date: manualForm.date,
                time: manualForm.time,
                method: manualForm.method || 'Manual',
                gymId
            };
            const res = await api.post('/api/v1/attendance/manual-checkin', payload);
            if (res?.success !== false) {
                showAlert?.('Attendance marked successfully!', 'success');
                setShowManualModal(false);
                setManualForm({
                    memberId: '',
                    date: formatDateForInput(new Date()),
                    time: new Date().toTimeString().slice(0, 5),
                    method: 'Manual'
                });
                fetchAttendanceHistory(true);
            } else {
                showAlert?.(res?.message || 'Failed to record manual check-in', 'error');
            }
        } catch (err) {
            showAlert?.(err?.response?.data?.message || err?.message || 'Error recording check-in', 'error');
        } finally {
            setManualSubmitting(false);
        }
    }, [manualForm, gymId, showAlert, fetchAttendanceHistory]);

    // Handle Export Report (CSV / Excel)
    const handleExportReport = useCallback(async () => {
        setExporting(true);
        try {
            const params = {
                startDate: appliedFilters.startDate,
                endDate: appliedFilters.endDate,
                search: appliedFilters.search,
                planId: appliedFilters.planId,
                status: appliedFilters.status,
                method: appliedFilters.method,
                gymId
            };
            const res = await api.get('/api/v1/attendance/export', { params });
            
            // If API returns downloadable URL or direct CSV string
            if (typeof res === 'string' && res.includes(',')) {
                const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `Attendance_Report_${appliedFilters.startDate}_to_${appliedFilters.endDate}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showAlert?.('Report exported successfully!', 'success');
            } else if (res?.downloadUrl) {
                window.open(res.downloadUrl, '_blank');
                showAlert?.('Report downloaded successfully!', 'success');
            } else {
                // Fallback client-side CSV generator from existing records
                if (!records || records.length === 0) {
                    showAlert?.('No attendance records to export', 'info');
                    return;
                }
                const headers = ['#', 'Member ID', 'Name', 'Phone', 'Plan', 'Plan Validity', 'Date', 'Check-In Time', 'Scan Count', 'Status', 'Method'];
                const rows = records.map((r, i) => [
                    i + 1,
                    `"${r.memberId || ''}"`,
                    `"${r.name || ''}"`,
                    `"${r.phone || ''}"`,
                    `"${r.planName || ''}"`,
                    `"${r.planValidity || ''}"`,
                    `"${r.date || ''}"`,
                    `"${r.checkInTime || ''}"`,
                    r.scanCount ?? 1,
                    `"${r.status || ''}"`,
                    `"${r.method || ''}"`
                ]);
                const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `Attendance_Report_${new Date().toISOString().slice(0, 10)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showAlert?.('Attendance CSV generated successfully!', 'success');
            }
        } catch (err) {
            console.error('Export failed:', err);
            showAlert?.('Failed to export attendance report', 'error');
        } finally {
            setExporting(false);
        }
    }, [appliedFilters, gymId, records, showAlert]);

    // Handle View Full Member History
    const handleViewMemberHistory = useCallback((memberId) => {
        if (!memberId) return;
        // Search in attendance table or navigate
        setSearchQuery(memberId);
        setPage(1);
        setAppliedFilters(prev => ({ ...prev, search: memberId }));
        closeDrawer();
    }, [closeDrawer]);

    // Handle Navigate to Member Profile
    const handleNavigateMemberProfile = useCallback((memberId) => {
        if (!memberId) return;
        if (onNavigate) {
            onNavigate('member-master', { memberId });
        } else {
            showAlert?.(`Navigating to profile for member ${memberId}`, 'info');
        }
    }, [onNavigate, showAlert]);

    // Initial Options & History loading
    useEffect(() => {
        fetchFilterOptions();
    }, [fetchFilterOptions]);

    useEffect(() => {
        fetchAttendanceHistory();
    }, [fetchAttendanceHistory]);

    return {
        // Filter Form State & Setters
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

        // Data & Loading States
        kpis,
        records,
        loading,
        refreshing,
        error,
        fetchAttendanceHistory,

        // Filter Dropdown Options
        filterOptions,
        filterOptionsLoading,

        // Pagination
        page,
        setPage,
        limit,
        setLimit,
        pagination,

        // Drawer
        isDrawerOpen,
        selectedRecordId,
        drawerDetails,
        drawerLoading,
        fetchRecordDetails,
        closeDrawer,

        // Manual Modal
        showManualModal,
        setShowManualModal,
        manualForm,
        setManualForm,
        manualSubmitting,
        handleManualCheckInSubmit,

        // Exports & Actions
        exporting,
        handleExportReport,
        handleViewMemberHistory,
        handleNavigateMemberProfile
    };
};

