import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';
import { masterOptionsService } from '@/services/masterOptions';

export const useWorkoutPlansLogic = ({ gym } = {}) => {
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

    // PageTabs Navigation State: 'list' | 'add' | 'edit'
    const [pageTab, setPageTab] = useState('list');

    // 1. KPI Stats Summary State
    const [kpiStats, setKpiStats] = useState({
        totalPlans: 0,
        activePlans: 0,
        membersAssigned: 0,
        popularPlanName: '—'
    });

    // 2. Filter Dropdown Options State
    const [filterOptions, setFilterOptions] = useState({
        goals: [],
        levels: [],
        durations: [],
        statuses: [
            { label: "Active", value: "true" },
            { label: "Inactive", value: "false" }
        ]
    });

    // 3. Filter Inputs State
    const [searchFilter, setSearchFilter] = useState('');
    const [selectedGoal, setSelectedGoal] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');
    const [selectedDuration, setSelectedDuration] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');

    // Applied Filters for execution
    const [appliedFilters, setAppliedFilters] = useState({
        search: '',
        workoutGoal: '',
        fitnessLevel: '',
        durationDays: '',
        status: ''
    });

    // Quick Tabs: 'all' | 'active' | 'inactive' | 'beginner' | 'intermediate' | 'advanced'
    const [activeTab, setActiveTab] = useState('all');

    // 4. Workout Plans List & Pagination State
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({
        total: 0,
        activeCount: 0,
        inactiveCount: 0,
        beginnerCount: 0,
        intermediateCount: 0,
        advancedCount: 0,
        totalPages: 1
    });

    // Sorting State
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('DESC');

    // 5. Drawer Details & Active Drawer Tab ('overview' | 'days' | 'members' | 'settings')
    const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
    const [workoutDetails, setWorkoutDetails] = useState(null);
    const [drawerLoading, setDrawerLoading] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [drawerActiveTab, setDrawerActiveTab] = useState('overview');

    // 6. Delete Confirmation Modal
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, workoutId: null, workoutName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    // 7. Assign Plan Modal State
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [assignTargetWorkout, setAssignTargetWorkout] = useState(null);
    const [assignForm, setAssignForm] = useState({
        memberId: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        notes: ''
    });
    const [isAssigning, setIsAssigning] = useState(false);

    // 8. Form State for Create / Edit Form (Workout Builder)
    const initialFormState = {
        workoutName: '',
        workoutCode: '',
        description: '',
        fitnessLevel: 'intermediate',
        workoutGoal: '',
        programType: 'Weekly Split',
        durationDays: 42,
        estimatedMinutes: 50,
        imageUrl: '',
        isDraft: false,
        isActive: true,
        schedules: [
            {
                dayNumber: 1,
                dayTitle: 'Chest & Triceps',
                targetMuscleGroup: 'Chest, Triceps',
                estimatedMinutes: 50,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 2,
                dayTitle: 'Back & Biceps',
                targetMuscleGroup: 'Back, Biceps',
                estimatedMinutes: 55,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 3,
                dayTitle: 'Legs & Core',
                targetMuscleGroup: 'Legs, Core',
                estimatedMinutes: 50,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 4,
                dayTitle: 'Shoulder & Abs',
                targetMuscleGroup: 'Shoulder, Abs',
                estimatedMinutes: 45,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 5,
                dayTitle: 'Full Body',
                targetMuscleGroup: 'Full Body',
                estimatedMinutes: 50,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 6,
                dayTitle: 'Cardio & Conditioning',
                targetMuscleGroup: 'Cardio',
                estimatedMinutes: 40,
                isRestDay: false,
                exercises: []
            },
            {
                dayNumber: 7,
                dayTitle: 'Recovery & Rest',
                targetMuscleGroup: 'None',
                estimatedMinutes: 0,
                isRestDay: true,
                exercises: []
            }
        ]
    };
    const [formData, setFormData] = useState(initialFormState);
    const [editingWorkout, setEditingWorkout] = useState(null);
    const [formSubmitting, setFormSubmitting] = useState(false);

    // 1. Fetch KPI Stats from API
    const fetchKpiStats = useCallback(async () => {
        try {
            const res = await api.get('/api/v1/workouts/templates/stats', {
                params: { gymId }
            });
            if (res?.data) {
                setKpiStats(res.data);
            }
        } catch (err) {
            console.error('Failed to fetch workout stats:', err?.message);
        }
    }, [gymId]);

    // 2. Fetch Master Options from Central Service
    const fetchFilterOptions = useCallback(async () => {
        try {
            const data = await masterOptionsService.getWorkoutPlanOptions({ gymId });
            if (data) {
                setFilterOptions(data);
            }
        } catch (err) {
            console.error('Failed to fetch workout filter options:', err?.message);
        }
    }, [gymId]);

    // 3. Fetch Paginated Workout Templates from API
    const fetchWorkouts = useCallback(async (isSilent = false) => {
        if (!isSilent) setLoading(true);
        else setRefreshing(true);

        try {
            const params = {
                page,
                limit,
                gymId,
                sortBy,
                sortOrder
            };

            if (appliedFilters.search) params.search = appliedFilters.search;
            if (appliedFilters.workoutGoal) params.workoutGoal = appliedFilters.workoutGoal;
            if (appliedFilters.fitnessLevel && appliedFilters.fitnessLevel !== 'all') params.fitnessLevel = appliedFilters.fitnessLevel;
            if (appliedFilters.durationDays) params.durationDays = appliedFilters.durationDays;

            // Active Tab filtering
            if (activeTab === 'active') params.isActive = true;
            else if (activeTab === 'inactive') params.isActive = false;
            else if (['beginner', 'intermediate', 'advanced'].includes(activeTab)) {
                params.fitnessLevel = activeTab;
            } else if (appliedFilters.status !== '') {
                params.isActive = appliedFilters.status === 'true';
            }

            const res = await api.get('/api/v1/workouts/templates', { params });

            if (res && Array.isArray(res.workouts)) {
                setWorkouts(res.workouts);
                setPagination({
                    total: res.total ?? res.workouts.length,
                    activeCount: res.activeCount ?? res.workouts.filter(w => w.isActive).length,
                    inactiveCount: res.inactiveCount ?? res.workouts.filter(w => !w.isActive).length,
                    beginnerCount: res.beginnerCount ?? res.workouts.filter(w => w.fitnessLevel === 'beginner').length,
                    intermediateCount: res.intermediateCount ?? res.workouts.filter(w => w.fitnessLevel === 'intermediate').length,
                    advancedCount: res.advancedCount ?? res.workouts.filter(w => w.fitnessLevel === 'advanced').length,
                    totalPages: res.totalPages ?? (Math.ceil((res.total ?? res.workouts.length) / limit) || 1)
                });
            } else {
                setWorkouts([]);
                setPagination({
                    total: 0,
                    activeCount: 0,
                    inactiveCount: 0,
                    beginnerCount: 0,
                    intermediateCount: 0,
                    advancedCount: 0,
                    totalPages: 1
                });
            }
        } catch (err) {
            console.error('Failed to fetch workouts:', err?.message);
            setWorkouts([]);
            setPagination({
                total: 0,
                activeCount: 0,
                inactiveCount: 0,
                beginnerCount: 0,
                intermediateCount: 0,
                advancedCount: 0,
                totalPages: 1
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, limit, gymId, appliedFilters, activeTab, sortBy, sortOrder]);

    useEffect(() => {
        fetchKpiStats();
        fetchFilterOptions();
    }, [fetchKpiStats, fetchFilterOptions]);

    useEffect(() => {
        fetchWorkouts();
    }, [fetchWorkouts]);

    // Apply & Reset Filters
    const handleApplyFilters = () => {
        setAppliedFilters({
            search: searchFilter.trim(),
            workoutGoal: selectedGoal,
            fitnessLevel: selectedLevel,
            durationDays: selectedDuration,
            status: selectedStatus
        });
        setPage(1);
    };

    const handleResetFilters = () => {
        setSearchFilter('');
        setSelectedGoal('');
        setSelectedLevel('');
        setSelectedDuration('');
        setSelectedStatus('');
        setAppliedFilters({
            search: '',
            workoutGoal: '',
            fitnessLevel: '',
            durationDays: '',
            status: ''
        });
        setPage(1);
    };

    // 4. Fetch Single Workout Details (Right Drawer) from API
    const fetchWorkoutDetails = async (id) => {
        setSelectedWorkoutId(id);
        setIsDrawerOpen(true);
        setDrawerLoading(true);
        setDrawerActiveTab('overview');

        try {
            const res = await api.get(`/api/v1/workouts/templates/${id}`, {
                params: { gymId }
            });
            if (res?.workout) {
                setWorkoutDetails(res.workout);
            } else {
                const found = workouts.find(w => String(w.id) === String(id));
                setWorkoutDetails(found || null);
            }
        } catch (err) {
            console.error('Failed to fetch workout details:', err?.message);
            const found = workouts.find(w => String(w.id) === String(id));
            setWorkoutDetails(found || null);
        } finally {
            setDrawerLoading(false);
        }
    };

    const closeDrawer = () => {
        setIsDrawerOpen(false);
        setSelectedWorkoutId(null);
        setWorkoutDetails(null);
    };

    // 5. Toggle Status (Active / Inactive) via API
    const handleToggleStatus = async (workout, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const nextStatus = !workout.isActive;

        try {
            const res = await api.patch(`/api/v1/workouts/templates/${workout.id}/status`, {
                isActive: nextStatus
            });
            if (res && res.success !== false) {
                showAlert?.(`Workout template marked ${nextStatus ? 'Active' : 'Inactive'}`, 'success');
                setWorkouts(prev => prev.map(w => w.id === workout.id ? { ...w, isActive: nextStatus } : w));
                if (workoutDetails && workoutDetails.id === workout.id) {
                    setWorkoutDetails(prev => ({ ...prev, isActive: nextStatus }));
                }
                fetchKpiStats();
            } else {
                showAlert?.(res?.message || 'Failed to update status', 'error');
            }
        } catch (err) {
            console.error('Toggle workout status failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Failed to update status', 'error');
        }
    };

    // 6. Delete Handlers via API
    const handleDeleteWorkout = (workout, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        setDeleteModal({
            isOpen: true,
            workoutId: workout.id,
            workoutName: workout.workoutName
        });
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.workoutId) return;
        setIsDeleting(true);

        try {
            const res = await api.delete(`/api/v1/workouts/templates/${deleteModal.workoutId}`);
            if (res && res.success !== false) {
                showAlert?.(`Workout "${deleteModal.workoutName}" deleted successfully.`, 'success');
                if (selectedWorkoutId === deleteModal.workoutId) closeDrawer();
                setDeleteModal({ isOpen: false, workoutId: null, workoutName: '' });
                fetchWorkouts(true);
                fetchKpiStats();
            } else {
                showAlert?.(res?.message || 'Failed to delete workout', 'error');
            }
        } catch (err) {
            console.error('Delete workout failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error deleting workout', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // 7. Form Handlers (Create / Edit) via API
    const handleCreateClick = () => {
        setEditingWorkout(null);
        setFormData(initialFormState);
        setPageTab('add');
        closeDrawer();
    };

    const handleEditClick = async (workout) => {
        closeDrawer();
        setPageTab('edit');
        setEditingWorkout(workout);

        // Populate basic info first
        setFormData({
            gymId: Number(gymId) || 2,
            workoutName: workout.workoutName || '',
            workoutCode: workout.workoutCode || '',
            description: workout.description || '',
            fitnessLevel: workout.fitnessLevel || 'intermediate',
            workoutGoal: workout.workoutGoal || '',
            programType: workout.programType || 'Weekly Split',
            durationDays: workout.durationDays || 42,
            estimatedMinutes: workout.estimatedMinutes || 50,
            imageUrl: workout.imageUrl || '',
            isDraft: workout.isDraft || false,
            isActive: workout.isActive !== false,
            schedules: Array.isArray(workout.schedules) && workout.schedules.length > 0
                ? workout.schedules
                : initialFormState.schedules
        });

        // Fetch full plan tree with schedules and exercises if workout.id exists
        if (workout.id) {
            try {
                const res = await api.get(`/api/v1/workouts/templates/${workout.id}`, {
                    params: { gymId }
                });
                const fullData = res?.workout || res?.data?.workout || res?.data || res;
                if (fullData && typeof fullData === 'object') {
                    setEditingWorkout(fullData);
                    setFormData({
                        gymId: Number(gymId) || 2,
                        workoutName: fullData.workoutName || workout.workoutName || '',
                        workoutCode: fullData.workoutCode || workout.workoutCode || '',
                        description: fullData.description || workout.description || '',
                        fitnessLevel: fullData.fitnessLevel || workout.fitnessLevel || 'intermediate',
                        workoutGoal: fullData.workoutGoal || workout.workoutGoal || '',
                        programType: fullData.programType || workout.programType || 'Weekly Split',
                        durationDays: fullData.durationDays || workout.durationDays || 42,
                        estimatedMinutes: fullData.estimatedMinutes || workout.estimatedMinutes || 50,
                        imageUrl: fullData.imageUrl || workout.imageUrl || '',
                        isDraft: fullData.isDraft || false,
                        isActive: fullData.isActive !== false,
                        schedules: Array.isArray(fullData.schedules) && fullData.schedules.length > 0
                            ? fullData.schedules.map(sch => {
                                const rawExercises = sch.workoutExercises || sch.exercises || [];
                                return {
                                    dayNumber: sch.dayNumber || 1,
                                    dayTitle: sch.dayTitle || sch.dayName || `Day ${sch.dayNumber || 1}`,
                                    targetMuscleGroup: sch.targetMuscleGroup || (sch.dayType === 'rest' ? 'None' : (sch.description?.replace('Target: ', '') || 'Full Body')),
                                    estimatedMinutes: sch.estimatedMinutes ?? 50,
                                    isRestDay: sch.isRestDay !== undefined ? sch.isRestDay : sch.dayType === 'rest',
                                    exercises: Array.isArray(rawExercises) ? rawExercises.map((we, i) => {
                                        const ex = we.exercise || we;
                                        return {
                                            exerciseId: we.exerciseId || ex.id,
                                            exerciseName: ex.exerciseName || ex.name || 'Exercise',
                                            exerciseCode: ex.exerciseCode || '',
                                            imageUrl: ex.imageUrl || '',
                                            muscleGroup: ex.muscleGroup || 'Chest',
                                            equipment: ex.equipment || 'Barbell',
                                            exerciseOrder: we.exerciseOrder || i + 1,
                                            defaultSets: we.defaultSets || 3,
                                            defaultReps: we.defaultReps || '8 - 10',
                                            defaultWeight: we.defaultWeight || 'Bodyweight',
                                            weightUnit: we.weightUnit || 'kg',
                                            defaultRestSeconds: we.defaultRestSeconds || 60,
                                            notes: we.notes || '',
                                            isOptional: Boolean(we.isOptional)
                                        };
                                    }) : []
                                };
                            })
                            : initialFormState.schedules
                    });
                }
            } catch (err) {
                console.error('Failed to load full workout plan for editing:', err);
            }
        }
    };

    const handleCancelForm = () => {
        setEditingWorkout(null);
        setFormData(initialFormState);
        setPageTab('list');
    };

    const handleSaveWorkout = async (isDraft = false) => {
        setFormSubmitting(true);

        // Normalize schedules and payload structure
        const payload = {
            ...formData,
            gymId: Number(gymId) || 2,
            isDraft: Boolean(isDraft),
            isActive: !isDraft,
            schedules: (formData.schedules || []).map((sch, schIdx) => ({
                dayNumber: schIdx + 1,
                dayTitle: sch.dayTitle || sch.dayName || `Day ${schIdx + 1}`,
                targetMuscleGroup: sch.targetMuscleGroup || (sch.isRestDay ? 'None' : 'General'),
                estimatedMinutes: Number(sch.estimatedMinutes) || 0,
                isRestDay: Boolean(sch.isRestDay),
                exercises: (sch.exercises || []).map((ex, exIdx) => ({
                    exerciseId: ex.exerciseId || null,
                    exerciseOrder: exIdx + 1,
                    defaultSets: Number(ex.defaultSets) || 3,
                    defaultReps: String(ex.defaultReps || '10'),
                    defaultWeight: String(ex.defaultWeight || 'Bodyweight'),
                    weightUnit: ex.weightUnit || 'kg',
                    defaultRestSeconds: Number(ex.defaultRestSeconds) || 60,
                    notes: ex.notes || '',
                    isOptional: Boolean(ex.isOptional)
                }))
            }))
        };

        try {
            if (editingWorkout?.id) {
                const res = await api.put(`/api/v1/workouts/templates/${editingWorkout.id}`, payload);
                if (res && res.success !== false) {
                    showAlert?.(isDraft ? 'Workout plan saved as draft!' : 'Workout plan updated & published successfully.', 'success');
                    handleCancelForm();
                    fetchWorkouts(true);
                    fetchKpiStats();
                } else {
                    showAlert?.(res?.message || 'Failed to update workout plan', 'error');
                }
            } else {
                const res = await api.post('/api/v1/workouts/templates', payload);
                if (res && res.success !== false) {
                    showAlert?.(isDraft ? 'Workout plan saved as draft!' : 'Workout plan created & published successfully.', 'success');
                    handleCancelForm();
                    fetchWorkouts(true);
                    fetchKpiStats();
                } else {
                    showAlert?.(res?.message || 'Failed to create workout plan', 'error');
                }
            }
        } catch (err) {
            console.error('Save workout template failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error saving workout template', 'error');
        } finally {
            setFormSubmitting(false);
        }
    };

    // 8. Assign Plan to Member Handlers via API
    const handleOpenAssignModal = (workout = null) => {
        const target = workout || workoutDetails;
        setAssignTargetWorkout(target);
        setAssignForm({
            memberId: '',
            startDate: new Date().toISOString().split('T')[0],
            endDate: '',
            notes: ''
        });
        setIsAssignModalOpen(true);
    };

    const handleCloseAssignModal = () => {
        setIsAssignModalOpen(false);
        setAssignTargetWorkout(null);
    };

    const handleConfirmAssign = async (e) => {
        if (e) e.preventDefault();
        if (!assignTargetWorkout) return;

        setIsAssigning(true);
        try {
            const payload = {
                memberId: assignForm.memberId,
                workoutId: assignTargetWorkout.id,
                startDate: assignForm.startDate,
                endDate: assignForm.endDate || undefined,
                notes: assignForm.notes || undefined
            };

            const res = await api.post('/api/v1/workouts/assignments', payload);
            if (res && res.success !== false) {
                showAlert?.(`Plan successfully assigned to member!`, 'success');
                setIsAssignModalOpen(false);
                fetchWorkouts(true);
                fetchKpiStats();
            } else {
                showAlert?.(res?.message || 'Failed to assign plan', 'error');
            }
        } catch (err) {
            console.error('Assign plan failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error assigning workout plan', 'error');
        } finally {
            setIsAssigning(false);
        }
    };

    return {
        gymId,
        kpiStats,
        filterOptions,

        // Filters
        searchFilter,
        setSearchFilter,
        selectedGoal,
        setSelectedGoal,
        selectedLevel,
        setSelectedLevel,
        selectedDuration,
        setSelectedDuration,
        selectedStatus,
        setSelectedStatus,
        handleApplyFilters,
        handleResetFilters,

        // PageTabs
        pageTab,
        setPageTab,

        // Quick Tabs & Table
        activeTab,
        setActiveTab,
        workouts,
        loading,
        refreshing,
        fetchWorkouts,
        page,
        setPage,
        limit,
        setLimit,
        pagination,

        // Drawer
        isDrawerOpen,
        selectedWorkoutId,
        workoutDetails,
        drawerLoading,
        drawerActiveTab,
        setDrawerActiveTab,
        fetchWorkoutDetails,
        closeDrawer,
        handleToggleStatus,

        // Delete Modal
        deleteModal,
        setDeleteModal,
        isDeleting,
        handleDeleteWorkout,
        handleConfirmDelete,

        // Form (Add / Edit)
        editingWorkout,
        formSubmitting,
        formData,
        setFormData,
        handleCreateClick,
        handleEditClick,
        handleCancelForm,
        handleSaveWorkout,

        // Assign to Member Modal
        isAssignModalOpen,
        assignTargetWorkout,
        assignForm,
        setAssignForm,
        isAssigning,
        handleOpenAssignModal,
        handleCloseAssignModal,
        handleConfirmAssign
    };
};
