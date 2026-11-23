import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

// Helper for formatted dates
const getFormattedDate = (d = new Date()) => {
    return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

const getIsoDate = (d = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const get12HourTime = (d = new Date()) => {
    return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
};

export const useManualAttendanceLogic = ({ gym, onNavigate, onAttendanceMarked } = {}) => {
    const { showAlert } = useAlert();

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
        return localStorage.getItem('active_gym_id') || localStorage.getItem('gym_id') || 2;
    }, [gym]);

    // Search Member State
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const searchDebounceRef = useRef(null);

    // Selected Member State (Populates both cards)
    const [selectedMember, setSelectedMember] = useState(null);

    // Manual Attendance Form State
    const [attendanceDate, setAttendanceDate] = useState(getIsoDate());
    const [displayDateText, setDisplayDateText] = useState(getFormattedDate());
    const [attendanceTime, setAttendanceTime] = useState(get12HourTime());
    const [method, setMethod] = useState('Manual');
    const [remarks, setRemarks] = useState('');
    const [status, setStatus] = useState('present');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle Search API
    const handleSearchMembers = useCallback(async (queryStr) => {
        if (!queryStr || queryStr.trim().length < 1) {
            setSearchResults([]);
            setIsDropdownOpen(false);
            return;
        }

        setIsSearching(true);
        try {
            const res = await api.get('/api/v1/attendance/members/search', {
                params: {
                    query: queryStr.trim(),
                    gymId
                }
            });

            if (res && (res.success || Array.isArray(res.data) || Array.isArray(res))) {
                const list = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
                setSearchResults(list);
                setIsDropdownOpen(list.length > 0);
            } else {
                setSearchResults([]);
                setIsDropdownOpen(false);
            }
        } catch (err) {
            console.warn('Member search failed:', err?.message);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    }, [gymId]);

    // Debounced search on input change
    const onSearchChange = (val) => {
        setSearchQuery(val);
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

        if (!val || val.trim().length === 0) {
            setSearchResults([]);
            setIsDropdownOpen(false);
            return;
        }

        searchDebounceRef.current = setTimeout(() => {
            handleSearchMembers(val);
        }, 300);
    };

    // Selecting a member from search results or suggestions
    const handleSelectMember = (member) => {
        setSelectedMember(member);
        setIsDropdownOpen(false);
        setSearchQuery(`${member.name || ''} (${member.memberId || ''})`.trim());
    };

    // Clear Selected Member
    const handleClearSelectedMember = () => {
        setSelectedMember(null);
        setSearchQuery('');
        setSearchResults([]);
        setIsDropdownOpen(false);
    };

    // Update attendance date & display string
    const handleDateChange = (dateVal) => {
        setAttendanceDate(dateVal);
        if (dateVal) {
            const parsed = new Date(dateVal);
            if (!isNaN(parsed.getTime())) {
                setDisplayDateText(getFormattedDate(parsed));
                return;
            }
        }
        setDisplayDateText(dateVal);
    };

    // Submit Mark Attendance API
    const handleMarkAttendance = async (e) => {
        if (e) e.preventDefault();

        if (!selectedMember) {
            showAlert?.('Please search and select a member first', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                memberId: selectedMember.memberId || selectedMember.id,
                userId: selectedMember.userId || selectedMember.id,
                attendanceDate: attendanceDate || getIsoDate(),
                attendanceTime: attendanceTime || get12HourTime(),
                method: method || 'Manual',
                status: status || 'present',
                remarks: remarks.trim() || undefined,
                gymId
            };

            const res = await api.post('/api/v1/attendance/manual', payload);

            if (res && res.success !== false) {
                showAlert?.(res.message || 'Attendance marked successfully', 'success');

                // Update selected member's local stats if updatedStats returned
                if (res.updatedStats) {
                    setSelectedMember(prev => ({
                        ...prev,
                        stats: {
                            ...(prev?.stats || {}),
                            scanCountToday: res.updatedStats.scanCountToday ?? (prev?.stats?.scanCountToday || 0) + 1,
                            totalScansThisMonth: res.updatedStats.totalScansThisMonth ?? (prev?.stats?.totalScansThisMonth || 0) + 1,
                            lastCheckInDate: res.updatedStats.lastCheckInDate || getFormattedDate(),
                            lastScanTime: res.updatedStats.lastScanTime || attendanceTime
                        }
                    }));
                }

                // Callback for parent if needed
                onAttendanceMarked?.(res.record);
            } else {
                showAlert?.(res?.message || 'Failed to mark attendance', 'error');
            }
        } catch (err) {
            console.error('Mark attendance failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error marking attendance', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Edit Member Profile Navigation
    const handleNavigateEditMember = () => {
        if (!selectedMember) return;
        if (onNavigate) {
            onNavigate('member-master', { memberId: selectedMember.memberId || selectedMember.id, isEditing: true });
        } else {
            showAlert?.(`Navigating to edit member ${selectedMember.name}`, 'info');
        }
    };

    return {
        // Search
        searchQuery,
        setSearchQuery,
        onSearchChange,
        handleSearchMembers,
        isSearching,
        searchResults,
        isDropdownOpen,
        setIsDropdownOpen,

        // Selected Member
        selectedMember,
        handleSelectMember,
        handleClearSelectedMember,

        // Attendance Form
        attendanceDate,
        displayDateText,
        handleDateChange,
        attendanceTime,
        setAttendanceTime,
        method,
        setMethod,
        remarks,
        setRemarks,
        status,
        setStatus,
        isSubmitting,
        handleMarkAttendance,

        // Actions
        handleNavigateEditMember
    };
};

