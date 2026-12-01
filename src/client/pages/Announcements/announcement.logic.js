import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '@/common/utils/api';
import { usePagination, useSorting, formatDateTimeDDMMYYYY } from '@/common';
import { useAlert } from '@/context/AlertContext';

export const ANNOUNCEMENT_CATEGORIES = [
    {
        id: 'general',
        label: 'Facility Notice',
        badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
    },
    {
        id: 'timing',
        label: 'Timing & Holidays',
        badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
    },
    {
        id: 'maintenance',
        label: 'Equipment & Maintenance',
        badgeClass: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20'
    },
    {
        id: 'promotion',
        label: 'Special Offer & Events',
        badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
        id: 'alert',
        label: 'Urgent Operational Alert',
        badgeClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
    }
];

const DEFAULT_FILTERS = {
    search: '',
    source: 'all',
    category: 'all',
    priority: 'all'
};

export const useClientAnnouncementLogic = ({ gym } = {}) => {
    const { showAlert } = useAlert();

    // Standard Master Tab State ('list' | 'form')
    const [activeTab, setActiveTab] = useState('list');

    // Filter State (staged in FilterPanel, committed on Apply/Reset)
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

    const { sortKey, sortDirection, handleSort } = useSorting({
        initialSortKey: 'createdAt',
        initialSortDirection: 'desc'
    });
    const pagination = usePagination({ initialRowsPerPage: 15 });
    const { handlePageChange } = pagination;

    // Data State (Strictly Real Backend Data)
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Modal State
    const [viewModalTarget, setViewModalTarget] = useState(null);
    const [deleteModalTarget, setDeleteModalTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // New Announcement Form State
    const [formTitle, setFormTitleState] = useState('');
    const [formMessage, setFormMessageState] = useState('');
    const [formCategory, setFormCategory] = useState('general');
    const [formPriority, setFormPriority] = useState('normal');
    const [formErrors, setFormErrors] = useState({});
    const [formSending, setFormSending] = useState(false);

    const setFormTitle = useCallback((val) => {
        setFormTitleState(val);
    }, []);

    const setFormMessage = useCallback((val) => {
        setFormMessageState(val);
        setFormErrors((prev) => (prev.message ? { ...prev, message: undefined } : prev));
    }, []);

    const resetFormFields = useCallback(() => {
        setFormTitleState('');
        setFormMessageState('');
        setFormCategory('general');
        setFormPriority('normal');
        setFormErrors({});
    }, []);

    const handleOpenForm = useCallback(() => {
        resetFormFields();
        setActiveTab('form');
    }, [resetFormFields]);

    const handleCancelForm = useCallback(() => {
        resetFormFields();
        setActiveTab('list');
    }, [resetFormFields]);

    // Fetch Announcements from Real Endpoints
    const fetchAnnouncements = useCallback(async (isManual = false) => {
        if (isManual) setRefreshing(true);
        else setLoading(true);

        try {
            const [gymData, adminData] = await Promise.allSettled([
                api.get('/gymdb/announcements/gym'),
                api.get('/admin/announcements/user')
            ]);

            const combined = [];

            // 1. Gym announcements
            if (gymData.status === 'fulfilled' && gymData.value?.success && Array.isArray(gymData.value?.announcements)) {
                const list = gymData.value.announcements.map((ann) => ({
                    id: ann.id || ann._id,
                    title: ann.title || 'Facility Announcement',
                    message: ann.message || '',
                    category: ann.category || 'general',
                    priority: ann.priority || 'normal',
                    createdAt: ann.createdAt || new Date().toISOString(),
                    isAdmin: false,
                    senderName: ann.gymId?.name || gym?.name || 'Front Desk Staff',
                    raw: ann
                }));
                combined.push(...list);
            }

            // 2. Admin system announcements
            if (adminData.status === 'fulfilled' && adminData.value?.success && Array.isArray(adminData.value?.announcements)) {
                const adminList = adminData.value.announcements.map((ann) => ({
                    id: ann.id || ann._id,
                    title: ann.title || 'System Broadcast',
                    message: ann.message || '',
                    category: ann.category || 'alert',
                    priority: ann.priority || 'urgent',
                    createdAt: ann.createdAt || new Date().toISOString(),
                    isAdmin: true,
                    senderName: 'Platform Administrator',
                    raw: ann
                }));
                combined.push(...adminList);
            }

            combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAnnouncements(combined);
        } catch (err) {
            console.error('[AnnouncementLogic] Error fetching announcements:', err);
            setAnnouncements([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [gym]);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    // Filter Actions
    const handleApplyFilters = useCallback(() => {
        setAppliedFilters({ ...filters });
        handlePageChange(1);
    }, [filters, handlePageChange]);

    const handleResetFilters = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
        setAppliedFilters(DEFAULT_FILTERS);
        handlePageChange(1);
    }, [handlePageChange]);

    // Handle Create Announcement
    const handleCreateAnnouncement = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const trimmedMessage = formMessage.trim();

        if (!trimmedMessage) {
            setFormErrors({ message: 'Broadcast message is required.' });
            showAlert({
                title: 'Message Required',
                message: 'Please enter announcement details to broadcast.',
                type: 'error'
            });
            return;
        }

        if (trimmedMessage.length < 5) {
            setFormErrors({ message: 'Message must be at least 5 characters long.' });
            return;
        }

        setFormSending(true);
        try {
            const trimmedTitle = formTitle.trim();
            const payload = {
                title: trimmedTitle || 'Facility Announcement',
                message: trimmedTitle ? `[${trimmedTitle}] ${trimmedMessage}` : trimmedMessage,
                category: formCategory,
                priority: formPriority
            };

            const response = await api.post('/gymdb/gyms/announcements', payload);
            if (response && response.success !== false) {
                resetFormFields();
                setActiveTab('list');

                showAlert({
                    title: 'Announcement Published',
                    message: 'Your broadcast notice has been published and sent to gym members.',
                    type: 'success'
                });

                fetchAnnouncements(true);
            } else {
                throw new Error(response?.message || 'Publishing was not acknowledged by the server');
            }
        } catch (err) {
            console.error('[AnnouncementLogic] Create error:', err);
            showAlert({
                title: 'Publish Failed',
                message: err.message || 'We could not publish your announcement. Please verify connection.',
                type: 'error'
            });
        } finally {
            setFormSending(false);
        }
    };

    // Handle Delete Announcement
    const handleDeleteAnnouncement = async () => {
        if (!deleteModalTarget) return;
        const targetId = deleteModalTarget.id;
        setDeleting(true);

        try {
            const data = await api.delete(`/gymdb/announcements/gym/${targetId}`);
            if (data && data.success !== false) {
                setAnnouncements((prev) => prev.filter((item) => item.id !== targetId));
                setDeleteModalTarget(null);
                showAlert({
                    title: 'Announcement Removed',
                    message: 'The announcement has been withdrawn from members.',
                    type: 'success'
                });
            } else {
                throw new Error(data?.message || 'Failed to delete');
            }
        } catch (err) {
            console.error('[AnnouncementLogic] Delete error:', err);
            showAlert({
                title: 'Delete Failed',
                message: err.message || 'Could not delete announcement. It may have expired.',
                type: 'error'
            });
        } finally {
            setDeleting(false);
        }
    };

    // Filter + Sort Logic
    const filteredAnnouncements = useMemo(() => {
        const q = (appliedFilters.search || '').toLowerCase().trim();

        const filtered = announcements.filter((item) => {
            if (appliedFilters.source === 'gym' && item.isAdmin) return false;
            if (appliedFilters.source === 'admin' && !item.isAdmin) return false;
            if (appliedFilters.category !== 'all' && item.category !== appliedFilters.category) return false;
            if (appliedFilters.priority !== 'all' && item.priority !== appliedFilters.priority) return false;

            if (q) {
                const titleMatch = (item.title || '').toLowerCase().includes(q);
                const msgMatch = (item.message || '').toLowerCase().includes(q);
                const senderMatch = (item.senderName || '').toLowerCase().includes(q);
                if (!titleMatch && !msgMatch && !senderMatch) return false;
            }

            return true;
        });

        const dir = sortDirection === 'asc' ? 1 : -1;
        return [...filtered].sort((a, b) => {
            if (sortKey === 'createdAt') {
                return (new Date(a.createdAt) - new Date(b.createdAt)) * dir;
            }
            const valA = String(a[sortKey] || '').toLowerCase();
            const valB = String(b[sortKey] || '').toLowerCase();
            return valA.localeCompare(valB) * dir;
        });
    }, [announcements, appliedFilters, sortKey, sortDirection]);

    // Paginated Slice
    const paginatedAnnouncements = useMemo(() => {
        const start = (pagination.currentPage - 1) * pagination.rowsPerPage;
        return filteredAnnouncements.slice(start, start + pagination.rowsPerPage);
    }, [filteredAnnouncements, pagination.currentPage, pagination.rowsPerPage]);

    // Summary Counts
    const kpiStats = useMemo(() => {
        const gymNotices = announcements.filter((a) => !a.isAdmin);
        const adminNotices = announcements.filter((a) => a.isAdmin);
        const urgentNotices = announcements.filter((a) => a.priority === 'urgent');

        return {
            total: announcements.length,
            gymCount: gymNotices.length,
            adminCount: adminNotices.length,
            urgentCount: urgentNotices.length
        };
    }, [announcements]);

    // Export CSV
    const handleExportCSV = () => {
        if (filteredAnnouncements.length === 0) return;
        const headers = ['ID', 'Title', 'Message', 'Category', 'Priority', 'Sender', 'Is Admin', 'Date'];
        const rows = filteredAnnouncements.map((a) => [
            a.id,
            a.title,
            (a.message || '').replace(/\n/g, ' '),
            a.category,
            a.priority,
            a.senderName,
            a.isAdmin ? 'Yes' : 'No',
            formatDateTimeDDMMYYYY(a.createdAt)
        ]);

        const csvContent =
            'data:text/csv;charset=utf-8,' +
            [headers.join(','), ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `announcements-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return {
        activeTab,
        setActiveTab,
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
        announcements,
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
        setFormErrors,
        formSending,
        handleOpenForm,
        handleCancelForm,
        handleCreateAnnouncement,
        handleDeleteAnnouncement,
        fetchAnnouncements,
        handleExportCSV
    };
};

export default useClientAnnouncementLogic;
