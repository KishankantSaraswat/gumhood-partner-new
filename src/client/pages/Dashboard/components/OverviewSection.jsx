import React, { useState, useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import api from '@/common/utils/api';
import { useTheme } from '@/context/ThemeContext';
import {
    Users,
    Crown,
    Clock,
    UserPlus,
    Maximize2,
    Minimize2,
    Printer,
    ChevronRight,
    TrendingUp,
    TrendingDown,
    ShieldCheck,
    CheckCircle2,
    Info,
    ChevronDown,
    ArrowUp,
    ArrowDown
} from 'lucide-react';

const CIRC = 251.327;

const TIMEFRAME_TO_PARAM = {
    'This Week': 'week',
    'This Month': 'month',
    'Last 3 Months': '3months'
};

const METHOD_OPTIONS = [
    { id: 'all', label: 'All Members' },
    { id: 'qr', label: 'QR Check-ins' },
    { id: 'manual', label: 'Manual Entry' }
];

const INITIAL_KPIS = {
    activeMembers: 0,
    totalMembers: 0,
    newMembersThisMonth: 0,
    newMembersLastMonth: 0,
    activeMemberGrowth: null,
    monthlyRevenue: 0,
    lastMonthRevenue: 0,
    revenueGrowth: null,
    activeMemberships: 0,
    membershipPercentage: 0,
    todayCheckins: 0,
    todayUnique: 0,
    lastCheckinAt: null,
    activeHealthy: 0,
    expiringSoon: 0,
    expiredCount: 0,
    totalOverviewPlans: 0,
    activePct: 0,
    expiringPct: 0,
    expiredPct: 0,
    sparklines: {
        members: [12, 12, 12, 12, 12],
        revenue: [12, 12, 12, 12, 12]
    }
};

const INITIAL_ATTENDANCE_SUMMARY = {
    totalCheckins: 0,
    uniqueMembers: 0,
    avgPerDay: 0,
    checkinsDeltaPct: null,
    avgDeltaPct: null,
    uniqueDeltaPct: null,
    comparisonLabel: 'vs prev 7 days'
};

const OverviewSection = ({ gym, activeBranch, refreshKey = 0, onSectionChange }) => {
    const { currentThemeConfig, isDark } = useTheme();

    const primaryColor = currentThemeConfig?.primary || '#f97316';
    const gradientFrom = currentThemeConfig?.gradientFrom || '#f97316';
    const gradientTo = currentThemeConfig?.gradientTo || '#ea580c';

    // Chart & QR States
    const [attendanceTimeframe, setAttendanceTimeframe] = useState('This Week');
    const [attendanceMethod, setAttendanceMethod] = useState('all');
    const [isMethodMenuOpen, setIsMethodMenuOpen] = useState(false);
    const [isQrFullscreen, setIsQrFullscreen] = useState(false);
    const [activeHoverBar, setActiveHoverBar] = useState(null);
    const methodMenuRef = useRef(null);

    // Dynamic Live Attendance QR State
    const [qrData, setQrData] = useState({
        dynamicToken: '',
        staticToken: '',
        qrPayload: '',
        refreshIntervalSeconds: 60,
        status: 'Active'
    });
    const [qrCountdown, setQrCountdown] = useState(60);

    // Real DB Overview State
    const [overviewLoading, setOverviewLoading] = useState(true);
    const [contextMeta, setContextMeta] = useState({ branchCapacity: 0, branchCount: 0 });
    const [dashboardData, setDashboardData] = useState(INITIAL_KPIS);
    const [attendanceSeries, setAttendanceSeries] = useState([]);
    const [attendanceSummary, setAttendanceSummary] = useState(INITIAL_ATTENDANCE_SUMMARY);
    const [activitiesState, setActivitiesState] = useState({ scope: 'today', todayCount: 0, items: [] });
    const [upcomingRenewals, setUpcomingRenewals] = useState([]);

    const targetGymId = gym?.id || gym?._id || localStorage.getItem('active_gym_id') || '';
    const gymName = activeBranch?.branchName || gym?.name || 'Partner Facility';

    useEffect(() => {
        const handleOutside = (e) => {
            if (methodMenuRef.current && !methodMenuRef.current.contains(e.target)) {
                setIsMethodMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    // Fetch Live Dynamic QR Token & auto-rotate every 60s
    useEffect(() => {
        if (!targetGymId) return;

        let isMounted = true;

        const fetchDynamicQr = async () => {
            try {
                const res = await api.get('/api/v1/attendance/settings', {
                    params: { gymId: targetGymId }
                });
                if (!isMounted) return;

                const data = res?.data || res;
                if (data?.qrCode) {
                    setQrData(data.qrCode);
                    setQrCountdown(data.qrCode.refreshIntervalSeconds || 60);
                }
            } catch {
                console.warn('Dashboard QR: Using fallback gym token');
            }
        };

        fetchDynamicQr();

        const intervalId = setInterval(() => {
            setQrCountdown((prev) => {
                if (prev <= 1) {
                    fetchDynamicQr();
                    return 60;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, [targetGymId, activeBranch?.id]);

    // Fetch 100% Real DB Dashboard Overview
    useEffect(() => {
        if (!targetGymId) return;
        let cancelled = false;

        const fetchOverview = async () => {
            setOverviewLoading(true);
            try {
                const res = await api.get(`/gymdb/dashboard/overview/${targetGymId}`, {
                    params: {
                        timeframe: TIMEFRAME_TO_PARAM[attendanceTimeframe] || 'week',
                        method: attendanceMethod
                    }
                });
                if (cancelled) return;

                const ov = res?.overview;
                if (res?.success && ov) {
                    setContextMeta(ov.context || { branchCapacity: 0, branchCount: 0 });
                    setDashboardData({
                        ...INITIAL_KPIS,
                        ...(ov.kpis || {}),
                        sparklines: {
                            members: ov.kpis?.sparklines?.members || INITIAL_KPIS.sparklines.members,
                            revenue: ov.kpis?.sparklines?.revenue || INITIAL_KPIS.sparklines.revenue
                        }
                    });
                    setAttendanceSeries(Array.isArray(ov.attendance?.series) ? ov.attendance.series : []);
                    setAttendanceSummary({
                        ...INITIAL_ATTENDANCE_SUMMARY,
                        ...(ov.attendance?.summary || {})
                    });
                    setActivitiesState(ov.activities || { scope: 'today', todayCount: 0, items: [] });
                    setUpcomingRenewals(Array.isArray(ov.upcomingRenewals) ? ov.upcomingRenewals : []);
                }
            } catch (err) {
                console.error('Error fetching dashboard overview:', err);
            } finally {
                if (!cancelled) setOverviewLoading(false);
            }
        };

        fetchOverview();
        return () => {
            cancelled = true;
        };
    }, [targetGymId, activeBranch?.id, attendanceTimeframe, attendanceMethod, refreshKey]);

    // Print QR Code
    const handlePrintQR = () => {
        const qrCanvas = document.getElementById('gym-attendance-qr-canvas');
        if (!qrCanvas) return;
        const qrDataUrl = qrCanvas.toDataURL('image/png');
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Attendance QR - ${gymName}</title>
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            min-height: 90vh;
                            margin: 0;
                            background: #fff;
                        }
                        .card {
                            border: 2px solid #e2e8f0;
                            border-radius: 24px;
                            padding: 32px;
                            text-align: center;
                            box-shadow: 0 10px 25px rgba(0,0,0,0.06);
                            max-width: 340px;
                        }
                        h2 { margin: 0 0 6px 0; color: #0f172a; font-size: 20px; font-weight: 800; }
                        p { margin: 0 0 20px 0; color: #64748b; font-size: 13px; font-weight: 500; }
                        img { width: 240px; height: 240px; border-radius: 12px; }
                        .badge {
                            display: inline-block;
                            background: ${primaryColor}15;
                            color: ${primaryColor};
                            padding: 6px 14px;
                            border-radius: 9999px;
                            font-weight: 700;
                            font-size: 11px;
                            margin-top: 16px;
                        }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h2>${gymName}</h2>
                        <p>Scan with Gymshood app to mark attendance</p>
                        <img src="${qrDataUrl}" alt="QR Code" />
                        <div><span class="badge">Official Attendance Access</span></div>
                    </div>
                    <script>
                        window.onload = function() { window.print(); window.close(); }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    // Dynamic nice Y-axis scaling from real attendance counts
    const rawMaxVal = Math.max(
        ...attendanceSeries.map((d) => Math.max(Number(d.checkins || 0), Number(d.unique || 0))),
        0
    );
    const yStep =
        rawMaxVal <= 5
            ? 1
            : rawMaxVal <= 25
                ? 5
                : rawMaxVal <= 100
                    ? 20
                    : Math.ceil(rawMaxVal / 5 / 10) * 10;
    const maxAttendanceValue = Math.max(5, yStep * 5);
    const yAxisTicks = [5, 4, 3, 2, 1, 0].map((m) => m * yStep);

    const buildComboChartData = () => {
        const width = 1000;
        const height = 240;
        const topPadding = 25;
        const bottomPadding = 35;
        const usableHeight = height - topPadding - bottomPadding;
        const paddingLeft = 40;
        const paddingRight = 40;
        const availableWidth = width - paddingLeft - paddingRight;

        if (!attendanceSeries || attendanceSeries.length === 0) {
            return { points: [], linePath: '', areaPath: '', height, bottomPadding };
        }

        const step = attendanceSeries.length > 1 ? availableWidth / (attendanceSeries.length - 1) : 0;

        const points = attendanceSeries.map((d, i) => {
            const x = attendanceSeries.length === 1 ? paddingLeft + availableWidth / 2 : paddingLeft + i * step;
            const checkinsVal = Number(d.checkins || 0);
            const uniqueVal = Number(d.unique || 0);
            const yLine = height - bottomPadding - (checkinsVal / maxAttendanceValue) * usableHeight;
            const yBar = height - bottomPadding - (uniqueVal / maxAttendanceValue) * usableHeight;
            return {
                x,
                y: yLine,
                yBar,
                checkins: checkinsVal,
                unique: uniqueVal,
                day: d.day,
                date: d.date,
                isToday: Boolean(d.isToday),
                isPeak: Boolean(d.isPeak)
            };
        });

        const linePath = points.reduce((acc, p, i) => {
            if (i === 0) return `M ${p.x} ${p.y}`;
            const prev = points[i - 1];
            const cpX1 = prev.x + (p.x - prev.x) / 2;
            const cpY1 = prev.y;
            const cpX2 = prev.x + (p.x - prev.x) / 2;
            const cpY2 = p.y;
            return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
        }, '');

        const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - bottomPadding} L ${points[0].x} ${height - bottomPadding} Z`;

        return { points, linePath, areaPath, height, bottomPadding };
    };

    const comboChart = buildComboChartData();

    const formatEventTime = (ts, isTodayFlag) => {
        if (!ts) return '—';
        const d = new Date(ts);
        if (isTodayFlag) {
            return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    };

    const formatCheckinClock = (ts) => {
        if (!ts) return 'No check-ins today';
        return `Last: ${new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    };

    const formatExpiryDate = (ts) => {
        if (!ts) return '—';
        return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const qrPayload = qrData?.dynamicToken || qrData?.qrPayload || JSON.stringify({ gymId: targetGymId });
    const currentMethodLabel = METHOD_OPTIONS.find((m) => m.id === attendanceMethod)?.label || 'All Members';

    const getDaysBadgeStyle = (days) => {
        if (days <= 2) {
            return 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30';
        }
        if (days <= 5) {
            return 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30';
        }
        if (days <= 7) {
            return 'bg-orange-50 dark:bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/30';
        }
        return 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30';
    };

    const getAvatarBg = (idx) => {
        const colors = [
            'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300',
            'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300',
            'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300',
            'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300',
            'bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-300'
        ];
        return colors[idx % colors.length];
    };

    const renderDeltaBadge = (delta) => {
        if (delta === null || delta === undefined) return null;
        const positive = delta >= 0;
        return (
            <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black border ${
                    positive
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/30'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/30'
                }`}
            >
                {positive ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />}
                {Math.abs(delta)}%
            </span>
        );
    };

    const mapActivityMeta = (item) => {
        if (item.type === 'payment') {
            return {
                icon: ShieldCheck,
                iconBg: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
                section: 'payment-history'
            };
        }
        if (item.type === 'enrollment') {
            return {
                icon: UserPlus,
                iconBg: 'bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400',
                section: 'client-members'
            };
        }
        return {
            icon: Users,
            iconBg: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
            section: 'attendance'
        };
    };

    const activeArcLen = (dashboardData.activePct / 100) * CIRC;
    const expiringArcLen = (dashboardData.expiringPct / 100) * CIRC;
    const expiredArcLen = (dashboardData.expiredPct / 100) * CIRC;
    const expiringAngle = (dashboardData.activePct / 100) * 360;
    const expiredAngle = ((dashboardData.activePct + dashboardData.expiringPct) / 100) * 360;

    return (
        <div className="space-y-3.5 w-full">
            <svg width="0" height="0" className="absolute pointer-events-none">
                <defs>
                    <linearGradient id="themeAreaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={primaryColor} stopOpacity="0.32" />
                        <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="themeBarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={primaryColor} stopOpacity="0.35" />
                        <stop offset="100%" stopColor={primaryColor} stopOpacity="0.12" />
                    </linearGradient>
                    <filter id="themeLineGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={primaryColor} floodOpacity="0.35" />
                    </filter>
                </defs>
            </svg>

            {/* ROW 1: 5 REAL KPI CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 w-full">
                {/* 1. Active Members */}
                <div
                    onClick={() => onSectionChange?.('client-members')}
                    className="relative overflow-hidden rounded-2xl p-3.5 border shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
                    style={{
                        background: isDark
                            ? `linear-gradient(135deg, ${primaryColor}18 0%, rgba(18, 22, 34, 0.95) 60%, rgba(18, 22, 34, 0.98) 100%)`
                            : `linear-gradient(135deg, ${primaryColor}14 0%, ${primaryColor}06 45%, #ffffff 100%)`,
                        borderColor: isDark ? `${primaryColor}35` : `${primaryColor}30`,
                        boxShadow: `0 4px 20px -2px ${primaryColor}15`
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: `linear-gradient(135deg, ${gradientFrom} 0%, ${primaryColor} 100%)`,
                                    boxShadow: `0 4px 12px ${primaryColor}40`
                                }}
                            >
                                <Users className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Active Members</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                        <div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-2xl font-black tracking-tight" style={{ color: primaryColor }}>
                                    {dashboardData.activeMembers}
                                </span>
                                {dashboardData.activeMemberGrowth !== null && (
                                    <span
                                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black border"
                                        style={{
                                            backgroundColor: `${primaryColor}15`,
                                            color: primaryColor,
                                            borderColor: `${primaryColor}30`
                                        }}
                                    >
                                        {dashboardData.activeMemberGrowth >= 0 ? (
                                            <TrendingUp className="w-2.5 h-2.5" />
                                        ) : (
                                            <TrendingDown className="w-2.5 h-2.5" />
                                        )}
                                        {dashboardData.activeMemberGrowth >= 0 ? `+${dashboardData.activeMemberGrowth}%` : `${dashboardData.activeMemberGrowth}%`}
                                    </span>
                                )}
                            </div>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                of {dashboardData.totalMembers} total members{contextMeta.branchCapacity > 0 ? ` • Cap ${contextMeta.branchCapacity}` : ''}
                            </p>
                        </div>

                        <div className="flex items-end gap-1 h-7 pb-0.5 shrink-0">
                            {(dashboardData.sparklines?.members || [12, 12, 12, 12, 12]).map((h, i) => (
                                <span
                                    key={i}
                                    style={{
                                        height: `${h}%`,
                                        backgroundColor: primaryColor,
                                        opacity: 0.55 + i * 0.1
                                    }}
                                    className="w-1.5 rounded-t-sm group-hover:opacity-100 transition-opacity"
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. Monthly Revenue */}
                <div
                    onClick={() => onSectionChange?.('financial-overview')}
                    className="relative overflow-hidden rounded-2xl p-3.5 border shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
                    style={{
                        background: isDark
                            ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(18, 22, 34, 0.95) 60%, rgba(18, 22, 34, 0.98) 100%)'
                            : 'linear-gradient(135deg, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0.05) 45%, #ffffff 100%)',
                        borderColor: isDark ? 'rgba(59, 130, 246, 0.35)' : 'rgba(59, 130, 246, 0.28)',
                        boxShadow: '0 4px 20px -2px rgba(59, 130, 246, 0.15)'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)'
                                }}
                            >
                                <span className="text-sm font-black text-white">₹</span>
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Monthly Revenue</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                        <div>
                            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                                ₹{Number(dashboardData.monthlyRevenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                            </span>
                            <div className="flex items-center gap-1 mt-0.5">
                                {dashboardData.revenueGrowth !== null && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                                        {dashboardData.revenueGrowth >= 0 ? (
                                            <TrendingUp className="w-2.5 h-2.5" />
                                        ) : (
                                            <TrendingDown className="w-2.5 h-2.5" />
                                        )}
                                        {dashboardData.revenueGrowth >= 0 ? `+${dashboardData.revenueGrowth}%` : `${dashboardData.revenueGrowth}%`}
                                    </span>
                                )}
                                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                    Last mo: ₹{Number(dashboardData.lastMonthRevenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-end gap-1 h-7 pb-0.5 shrink-0">
                            {(dashboardData.sparklines?.revenue || [12, 12, 12, 12, 12]).map((h, i) => (
                                <span
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="w-1.5 rounded-t-sm bg-blue-400 group-hover:bg-blue-500 transition-colors"
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* 3. Active Memberships */}
                <div
                    onClick={() => onSectionChange?.('plans')}
                    className="relative overflow-hidden rounded-2xl p-3.5 border shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
                    style={{
                        background: isDark
                            ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(18, 22, 34, 0.95) 60%, rgba(18, 22, 34, 0.98) 100%)'
                            : 'linear-gradient(135deg, rgba(245, 158, 11, 0.14) 0%, rgba(245, 158, 11, 0.05) 45%, #ffffff 100%)',
                        borderColor: isDark ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 158, 11, 0.28)',
                        boxShadow: '0 4px 20px -2px rgba(245, 158, 11, 0.15)'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                                    boxShadow: '0 4px 12px rgba(217, 119, 6, 0.35)'
                                }}
                            >
                                <Crown className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Active Memberships</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                        <div>
                            <span className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
                                {dashboardData.activeMemberships}
                            </span>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                {dashboardData.membershipPercentage}% of members
                            </p>
                        </div>

                        <div className="flex items-end gap-1 h-7 pb-0.5 shrink-0">
                            {[
                                dashboardData.totalOverviewPlans > 0 ? Math.max(15, dashboardData.activePct) : 15,
                                dashboardData.totalOverviewPlans > 0 ? Math.max(15, dashboardData.expiringPct) : 15,
                                dashboardData.totalOverviewPlans > 0 ? Math.max(15, dashboardData.expiredPct) : 15
                            ].map((h, i) => (
                                <span
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="w-1.5 rounded-t-sm bg-amber-400 group-hover:bg-amber-500 transition-colors"
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* 4. Today's Check-ins */}
                <div
                    onClick={() => onSectionChange?.('attendance')}
                    className="relative overflow-hidden rounded-2xl p-3.5 border shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
                    style={{
                        background: isDark
                            ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.18) 0%, rgba(18, 22, 34, 0.95) 60%, rgba(18, 22, 34, 0.98) 100%)'
                            : 'linear-gradient(135deg, rgba(168, 85, 247, 0.14) 0%, rgba(168, 85, 247, 0.05) 45%, #ffffff 100%)',
                        borderColor: isDark ? 'rgba(168, 85, 247, 0.35)' : 'rgba(168, 85, 247, 0.28)',
                        boxShadow: '0 4px 20px -2px rgba(168, 85, 247, 0.15)'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)',
                                    boxShadow: '0 4px 12px rgba(147, 51, 234, 0.35)'
                                }}
                            >
                                <Clock className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Today's Check-ins</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                        <div>
                            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 tracking-tight">
                                {dashboardData.todayCheckins}
                            </span>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                {formatCheckinClock(dashboardData.lastCheckinAt)}
                            </p>
                        </div>

                        <div className="flex items-end gap-1 h-7 pb-0.5 shrink-0">
                            {(attendanceSeries.slice(-5).length > 0
                                ? attendanceSeries.slice(-5).map((pt) =>
                                      rawMaxVal > 0 ? Math.max(15, Math.round((pt.checkins / rawMaxVal) * 100)) : 15
                                  )
                                : [15, 15, 15, 15, 15]
                            ).map((h, i) => (
                                <span
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="w-1.5 rounded-t-sm bg-purple-400 group-hover:bg-purple-500 transition-colors"
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* 5. New Members */}
                <div
                    onClick={() => onSectionChange?.('client-members')}
                    className="relative overflow-hidden rounded-2xl p-3.5 border shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
                    style={{
                        background: isDark
                            ? 'linear-gradient(135deg, rgba(244, 63, 94, 0.18) 0%, rgba(18, 22, 34, 0.95) 60%, rgba(18, 22, 34, 0.98) 100%)'
                            : 'linear-gradient(135deg, rgba(244, 63, 94, 0.14) 0%, rgba(244, 63, 94, 0.05) 45%, #ffffff 100%)',
                        borderColor: isDark ? 'rgba(244, 63, 94, 0.35)' : 'rgba(244, 63, 94, 0.28)',
                        boxShadow: '0 4px 20px -2px rgba(244, 63, 94, 0.15)'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
                                    boxShadow: '0 4px 12px rgba(225, 29, 72, 0.35)'
                                }}
                            >
                                <UserPlus className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">New Members</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                        <div>
                            <span className="text-2xl font-black text-rose-600 dark:text-rose-400 tracking-tight">
                                {dashboardData.newMembersThisMonth}
                            </span>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                This month (Last mo: {dashboardData.newMembersLastMonth})
                            </p>
                        </div>

                        <div className="flex items-end gap-1 h-7 pb-0.5 shrink-0">
                            {(dashboardData.sparklines?.members || [12, 12, 12, 12, 12]).map((h, i) => (
                                <span
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="w-1.5 rounded-t-sm bg-rose-400 group-hover:bg-rose-500 transition-colors"
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ROW 2: ATTENDANCE CHART (COL 8) + ATTENDANCE QR (COL 4) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 w-full">
                {/* Member Attendance Chart */}
                <div className="lg:col-span-8 bg-white dark:bg-[#121622]/90 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-2xs flex flex-col justify-between relative">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                                Member Attendance
                                <span
                                    title="Daily check-ins & unique member visits from attendance logs"
                                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                >
                                    <Info className="w-4 h-4" />
                                </span>
                            </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <div className="flex items-center p-1 bg-slate-100/90 dark:bg-white/5 rounded-xl border border-slate-200/60 dark:border-white/10">
                                {['This Week', 'This Month', 'Last 3 Months'].map((tab) => {
                                    const isActive = attendanceTimeframe === tab;
                                    return (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setAttendanceTimeframe(tab)}
                                            style={
                                                isActive
                                                    ? {
                                                          background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                                                          color: '#ffffff',
                                                          boxShadow: `0 2px 8px ${primaryColor}40`
                                                      }
                                                    : undefined
                                            }
                                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                !isActive ? 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white' : ''
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Method Filter Dropdown */}
                            <div className="relative" ref={methodMenuRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsMethodMenuOpen((o) => !o)}
                                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
                                >
                                    {currentMethodLabel}
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                </button>
                                {isMethodMenuOpen && (
                                    <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-white dark:bg-[#161a26] border border-slate-200 dark:border-white/10 shadow-xl py-1 z-30">
                                        {METHOD_OPTIONS.map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => {
                                                    setAttendanceMethod(opt.id);
                                                    setIsMethodMenuOpen(false);
                                                }}
                                                className={`w-full text-left px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                                    attendanceMethod === opt.id
                                                        ? 'text-theme-primary bg-theme-light font-bold'
                                                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-center sm:justify-start gap-5 pt-0.5 pb-2 text-xs font-bold">
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                            <span>Check-ins</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span
                                className="w-3 h-3 rounded-md"
                                style={{ backgroundColor: `${primaryColor}40`, border: `1px solid ${primaryColor}60` }}
                            />
                            <span>Unique Members</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch mt-1">
                        {/* Left Chart Canvas */}
                        <div className="md:col-span-9 flex flex-col justify-end relative min-h-[220px]">
                            <div className="absolute inset-x-0 top-3 bottom-12 flex flex-col justify-between pointer-events-none opacity-40">
                                {yAxisTicks.map((val) => (
                                    <div key={val} className="flex items-center gap-2">
                                        <span className="w-7 text-[10px] font-bold text-slate-400 text-right">{val}</span>
                                        <div className="flex-1 border-b border-dashed border-slate-300 dark:border-white/15"></div>
                                    </div>
                                ))}
                            </div>

                            <div className="relative pl-9 pr-2 w-full h-48">
                                {comboChart.points.length > 0 ? (
                                    <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 240" preserveAspectRatio="none">
                                        <path d={comboChart.areaPath} fill="url(#themeAreaGradient)" />

                                        {comboChart.points.map((p, idx) => {
                                            const barWidth = 56;
                                            const barHeight = Math.max(comboChart.height - comboChart.bottomPadding - p.yBar, 4);
                                            const isHovered = activeHoverBar === idx;

                                            return (
                                                <g
                                                    key={`bar-${idx}`}
                                                    onMouseEnter={() => setActiveHoverBar(idx)}
                                                    onMouseLeave={() => setActiveHoverBar(null)}
                                                    className="cursor-pointer transition-all duration-200"
                                                >
                                                    <rect
                                                        x={p.x - barWidth / 2}
                                                        y={p.yBar}
                                                        width={barWidth}
                                                        height={barHeight}
                                                        rx="10"
                                                        ry="10"
                                                        fill="url(#themeBarGradient)"
                                                        style={{
                                                            stroke: isHovered ? primaryColor : 'transparent',
                                                            strokeWidth: isHovered ? 1.5 : 0,
                                                            opacity: isHovered ? 1 : 0.85
                                                        }}
                                                    />
                                                    <text
                                                        x={p.x}
                                                        y={p.yBar - 8}
                                                        textAnchor="middle"
                                                        className="text-[14px] font-bold fill-slate-500 dark:fill-slate-400"
                                                        style={{ fontSize: '13px', fontWeight: '700' }}
                                                    >
                                                        {p.unique}
                                                    </text>
                                                </g>
                                            );
                                        })}

                                        <path
                                            d={comboChart.linePath}
                                            fill="none"
                                            stroke={primaryColor}
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            filter="url(#themeLineGlow)"
                                        />

                                        {comboChart.points.map((p, idx) => {
                                            const isHovered = activeHoverBar === idx;
                                            return (
                                                <g
                                                    key={`point-${idx}`}
                                                    onMouseEnter={() => setActiveHoverBar(idx)}
                                                    onMouseLeave={() => setActiveHoverBar(null)}
                                                    className="cursor-pointer"
                                                >
                                                    {isHovered && (
                                                        <circle cx={p.x} cy={p.y} r="10" fill={`${primaryColor}30`} />
                                                    )}
                                                    <circle
                                                        cx={p.x}
                                                        cy={p.y}
                                                        r="5.5"
                                                        fill="#ffffff"
                                                        stroke={primaryColor}
                                                        strokeWidth="3"
                                                        className="transition-transform duration-200"
                                                    />
                                                </g>
                                            );
                                        })}
                                    </svg>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-xs font-semibold text-slate-400">
                                        {overviewLoading ? 'Loading attendance data...' : 'No attendance records in this period'}
                                    </div>
                                )}
                            </div>

                            {comboChart.points.length > 0 && (
                                <div className="flex items-center justify-between pl-9 pr-2 pt-2 border-t border-slate-100 dark:border-white/5">
                                    {comboChart.points.map((p, idx) => (
                                        <div key={idx} className="text-center flex-1">
                                            <span
                                                style={{ color: p.isToday ? primaryColor : undefined }}
                                                className={`text-xs font-black block ${!p.isToday ? 'text-slate-800 dark:text-slate-200' : ''}`}
                                            >
                                                {p.day}
                                            </span>
                                            <span className="text-[10px] font-semibold text-slate-400 block -mt-0.5 whitespace-nowrap">
                                                {p.date}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Summary Stats */}
                        <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-slate-100 dark:border-white/10 md:pl-5 pt-3 md:pt-1 flex flex-col justify-around space-y-4">
                            <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Total Check-ins
                                </span>
                                <div className="flex items-baseline gap-2 mt-0.5">
                                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                        {attendanceSummary.totalCheckins}
                                    </span>
                                    {renderDeltaBadge(attendanceSummary.checkinsDeltaPct)}
                                </div>
                                <span className="text-[10px] font-semibold text-slate-400 block mt-0.5">
                                    {attendanceSummary.comparisonLabel}
                                </span>
                            </div>

                            <div className="border-t border-slate-100 dark:border-white/5 pt-3">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Avg / Day
                                </span>
                                <div className="flex items-baseline gap-2 mt-0.5">
                                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                        {attendanceSummary.avgPerDay}
                                    </span>
                                    {renderDeltaBadge(attendanceSummary.avgDeltaPct)}
                                </div>
                            </div>

                            <div className="border-t border-slate-100 dark:border-white/5 pt-3">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Unique Members
                                </span>
                                <div className="flex items-baseline gap-2 mt-0.5">
                                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                        {attendanceSummary.uniqueMembers}
                                    </span>
                                    {renderDeltaBadge(attendanceSummary.uniqueDeltaPct)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attendance QR Card */}
                <div className="lg:col-span-4 bg-white dark:bg-[#121622]/90 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                            Attendance QR
                        </h3>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400">{qrCountdown}s</span>
                            <div
                                style={{
                                    backgroundColor: `${primaryColor}15`,
                                    color: primaryColor,
                                    borderColor: `${primaryColor}30`
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black border"
                            >
                                <span style={{ backgroundColor: primaryColor }} className="w-1.5 h-1.5 rounded-full animate-pulse" />
                                Live QR
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 my-auto py-1.5">
                        <div className="relative p-2.5 bg-white rounded-xl border border-slate-300/80 shadow-sm flex items-center justify-center shrink-0">
                            <QRCodeCanvas
                                id="gym-attendance-qr-canvas"
                                value={qrPayload}
                                size={120}
                                level="M"
                                fgColor="#0f172a"
                                bgColor="#ffffff"
                                marginSize={0}
                            />
                            <div className="absolute inset-0 m-auto w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center border border-slate-200">
                                <span style={{ color: primaryColor }} className="font-black text-xs">🏋️</span>
                            </div>
                        </div>

                        <div className="space-y-2 flex-1 text-center sm:text-left">
                            <div>
                                <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                                    Scan to Mark Attendance
                                </h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                    Ask facility members to scan this QR code directly from their Gymshood mobile app.
                                </p>
                            </div>

                            <div
                                style={{
                                    backgroundColor: `${primaryColor}12`,
                                    color: primaryColor,
                                    borderColor: `${primaryColor}25`
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold"
                            >
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Official Entry Token</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-white/10">
                        <button
                            type="button"
                            onClick={() => setIsQrFullscreen(true)}
                            style={{
                                background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                                boxShadow: `0 2px 10px ${primaryColor}35`
                            }}
                            className="py-2 px-3 rounded-lg text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                        >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Fullscreen</span>
                        </button>
                        <button
                            type="button"
                            onClick={handlePrintQR}
                            className="py-2 px-3 rounded-lg bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 font-bold text-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                        >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print QR</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ROW 3: ACTIVITY + MEMBERSHIP OVERVIEW + UPCOMING RENEWALS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 w-full">
                {/* 1. Activity Feed */}
                <div className="lg:col-span-4 bg-white dark:bg-[#121622]/90 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                            {activitiesState.scope === 'today' ? "Today's Activity" : 'Recent Activity'}
                        </h3>
                        <button
                            type="button"
                            onClick={() => onSectionChange?.('payment-history')}
                            className="px-2 py-0.5 rounded-md text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            View All
                        </button>
                    </div>

                    {activitiesState.items.length > 0 ? (
                        <div className="space-y-2.5 flex-1 divide-y divide-slate-100 dark:divide-white/5">
                            {activitiesState.items.map((item, idx) => {
                                const meta = mapActivityMeta(item);
                                const ItemIcon = meta.icon;
                                return (
                                    <div
                                        key={item.id || idx}
                                        onClick={() => onSectionChange?.(meta.section)}
                                        className={`flex items-center justify-between gap-2.5 cursor-pointer hover:opacity-85 ${idx > 0 ? 'pt-2' : ''}`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="text-[10px] font-semibold text-slate-400 shrink-0 w-14">
                                                {formatEventTime(item.timestamp, item.isToday)}
                                            </span>
                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.iconBg}`}>
                                                <ItemIcon className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                                    {item.title}
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 truncate">
                                                    {item.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center py-8 text-xs font-medium text-slate-400">
                            {overviewLoading ? 'Loading recent events...' : 'No activity recorded yet.'}
                        </div>
                    )}
                </div>

                {/* 2. Membership Overview Donut */}
                <div className="lg:col-span-4 bg-white dark:bg-[#121622]/90 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                            Membership Overview
                        </h3>
                        <button
                            type="button"
                            onClick={() => onSectionChange?.('plans')}
                            className="px-2 py-0.5 rounded-md text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            View All
                        </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-around gap-4 my-auto py-1">
                        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="40"
                                    fill="transparent"
                                    stroke="currentColor"
                                    strokeWidth="11"
                                    className="text-slate-100 dark:text-white/5"
                                />
                                {activeArcLen > 0 && (
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="transparent"
                                        stroke={primaryColor}
                                        strokeWidth="11"
                                        strokeDasharray={`${activeArcLen} ${CIRC}`}
                                        strokeLinecap="butt"
                                    />
                                )}
                                {expiringArcLen > 0 && (
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="transparent"
                                        stroke="#f59e0b"
                                        strokeWidth="11"
                                        strokeDasharray={`${expiringArcLen} ${CIRC}`}
                                        strokeLinecap="butt"
                                        transform={`rotate(${expiringAngle} 50 50)`}
                                    />
                                )}
                                {expiredArcLen > 0 && (
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="transparent"
                                        stroke="#ef4444"
                                        strokeWidth="11"
                                        strokeDasharray={`${expiredArcLen} ${CIRC}`}
                                        strokeLinecap="butt"
                                        transform={`rotate(${expiredAngle} 50 50)`}
                                    />
                                )}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-lg font-black text-slate-900 dark:text-white leading-none">
                                    {dashboardData.activeMemberships}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 mt-0.5">Active Plans</span>
                                <span style={{ color: primaryColor }} className="text-[9px] font-black mt-0.5">
                                    {dashboardData.membershipPercentage}%
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2.5 w-full sm:w-auto">
                            <div className="flex items-center justify-between sm:justify-start gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span style={{ backgroundColor: primaryColor }} className="w-2 h-2 rounded-full"></span>
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Active</span>
                                </div>
                                <div className="flex items-center gap-2 ml-auto">
                                    <span className="text-xs font-black text-slate-900 dark:text-white">{dashboardData.activeHealthy}</span>
                                    <span className="text-[11px] font-bold text-slate-400">{dashboardData.activePct}%</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-start gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Expiring Soon</span>
                                </div>
                                <div className="flex items-center gap-2 ml-auto">
                                    <span className="text-xs font-black text-slate-900 dark:text-white">{dashboardData.expiringSoon}</span>
                                    <span className="text-[11px] font-bold text-slate-400">{dashboardData.expiringPct}%</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-start gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Expired</span>
                                </div>
                                <div className="flex items-center gap-2 ml-auto">
                                    <span className="text-xs font-black text-slate-900 dark:text-white">{dashboardData.expiredCount}</span>
                                    <span className="text-[11px] font-bold text-slate-400">{dashboardData.expiredPct}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 p-2.5 rounded-lg bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs">👑</span>
                            <p className="text-xs font-bold text-amber-900 dark:text-amber-300 truncate">
                                <span className="font-black text-amber-700 dark:text-amber-400">
                                    {dashboardData.expiringSoon} membership{dashboardData.expiringSoon === 1 ? '' : 's'}
                                </span>{' '}
                                expiring soon
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onSectionChange?.('expiring-soon')}
                            className="px-2.5 py-1 rounded-md bg-amber-100 hover:bg-amber-200 dark:bg-amber-400/20 dark:hover:bg-amber-400/30 text-amber-900 dark:text-amber-300 font-bold text-[10px] shrink-0 transition-colors cursor-pointer"
                        >
                            View Members
                        </button>
                    </div>
                </div>

                {/* 3. Upcoming Renewals */}
                <div className="lg:col-span-4 bg-white dark:bg-[#121622]/90 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                            Upcoming Renewals
                        </h3>
                        <button
                            type="button"
                            onClick={() => onSectionChange?.('expiring-soon')}
                            className="px-2 py-0.5 rounded-md text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            View All
                        </button>
                    </div>

                    {upcomingRenewals.length > 0 ? (
                        <div className="space-y-2 flex-1 divide-y divide-slate-100 dark:divide-white/5">
                            {upcomingRenewals.map((item, idx) => {
                                const avatarText = (item.memberName || 'MB')
                                    .split(' ')
                                    .map((w) => w[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase();
                                return (
                                    <div key={item.id || idx} className={`flex items-center justify-between gap-2.5 ${idx > 0 ? 'pt-2' : ''}`}>
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${getAvatarBg(idx)}`}>
                                                {avatarText}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                                    {item.memberName}
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 truncate">
                                                    {item.planName}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 hidden sm:inline">
                                                {formatExpiryDate(item.expiryDate)}
                                            </span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${getDaysBadgeStyle(item.daysLeft)}`}>
                                                {item.daysLeft} days
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center py-8 text-xs font-medium text-slate-400">
                            {overviewLoading ? 'Loading renewals...' : 'No upcoming renewals scheduled.'}
                        </div>
                    )}
                </div>
            </div>

            {/* FULLSCREEN QR MODAL OVERLAY */}
            {isQrFullscreen && (
                <div
                    onClick={() => setIsQrFullscreen(false)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-[#121622] rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col items-center"
                    >
                        <div className="flex items-center justify-between w-full mb-4">
                            <div className="text-left">
                                <h3 className="text-base font-black text-slate-900 dark:text-white">{gymName}</h3>
                                <p className="text-[11px] text-slate-400">Scan to Mark Attendance</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-400">Rotating in {qrCountdown}s</span>
                                <button
                                    type="button"
                                    onClick={() => setIsQrFullscreen(false)}
                                    className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                                >
                                    <Minimize2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-md">
                            <QRCodeCanvas
                                value={qrPayload}
                                size={220}
                                level="M"
                                fgColor="#0f172a"
                                bgColor="#ffffff"
                            />
                        </div>

                        <div className="mt-4 flex items-center justify-between w-full px-1">
                            <span className="text-xs font-bold text-slate-500">Official Facility QR</span>
                            <button
                                type="button"
                                onClick={handlePrintQR}
                                style={{
                                    background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                                    boxShadow: `0 2px 10px ${primaryColor}35`
                                }}
                                className="px-3.5 py-1.5 rounded-lg text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OverviewSection;
