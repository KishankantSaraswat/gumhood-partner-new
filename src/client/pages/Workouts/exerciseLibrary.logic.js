import { useState, useEffect, useMemo, useCallback } from 'react';
import { useCompanyPageSize } from '@/common';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';
import { masterOptionsService } from '@/services/masterOptions';

export const useExerciseLibraryLogic = ({ gym } = {}) => {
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
        totalExercises: 0,
        activeExercises: 0,
        inactiveExercises: 0,
        totalMuscleGroups: 0,
        totalEquipmentTypes: 0
    });

    // 2. Filter Dropdown Options State
    const [filterOptions, setFilterOptions] = useState({
        muscleGroups: [],
        equipment: [],
        exerciseTypes: [],
        difficultyLevels: [],
        statuses: [
            { label: "Active", value: "true" },
            { label: "Inactive", value: "false" }
        ]
    });

    // 3. Filter Inputs State
    const [exerciseNameFilter, setExerciseNameFilter] = useState('');
    const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('');
    const [selectedEquipment, setSelectedEquipment] = useState('');
    const [selectedExerciseType, setSelectedExerciseType] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');

    // Applied Filters for query execution
    const [appliedFilters, setAppliedFilters] = useState({
        search: '',
        muscleGroup: '',
        equipment: '',
        exerciseType: '',
        difficultyLevel: '',
        status: ''
    });

    // 4. Exercises List & Pagination State
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useCompanyPageSize(10);
    const [pagination, setPagination] = useState({
        total: 0,
        activeCount: 0,
        inactiveCount: 0,
        totalPages: 1
    });

    // 5. Drawer / Details State
    const [selectedExerciseId, setSelectedExerciseId] = useState(null);
    const [exerciseDetails, setExerciseDetails] = useState(null);
    const [drawerLoading, setDrawerLoading] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [demoFrameIndex, setDemoFrameIndex] = useState(0);
    const [isDemoPlaying, setIsDemoPlaying] = useState(true);

    // 6. Form State (Add / Edit)
    const [editingExercise, setEditingExercise] = useState(null);
    const [formSubmitting, setFormSubmitting] = useState(false);

    const initialFormState = {
        exerciseName: '',
        exerciseCode: '',
        description: '',
        muscleGroup: '',
        secondaryMuscleGroups: '',
        equipment: '',
        exerciseType: 'Strength',
        difficultyLevel: 'intermediate',
        instructions: '',
        imageUrl: '',
        videoUrl: '',
        isActive: true
    };

    const [formData, setFormData] = useState(initialFormState);

    // Delete Confirmation Modal State
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, exerciseId: null, exerciseName: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    // 1. Fetch KPI Stats from API
    const fetchKpiStats = useCallback(async () => {
        try {
            const res = await api.get(`/api/v1/workouts/exercises/stats`, {
                params: { gymId }
            });
            if (res?.data) {
                setKpiStats(res.data);
            }
        } catch (err) {
            console.error('Failed to fetch exercise stats:', err?.message);
        }
    }, [gymId]);

    // 2. Fetch Master Filter Options from Central Service
    const fetchFilterOptions = useCallback(async () => {
        try {
            const data = await masterOptionsService.getExerciseLibraryOptions({ gymId });
            if (data) {
                setFilterOptions(data);
            }
        } catch (err) {
            console.error('Failed to fetch exercise filter options:', err?.message);
        }
    }, [gymId]);

    // 3. Fetch Exercises List from API
    const fetchExercises = useCallback(async (isSilent = false) => {
        if (!isSilent) setLoading(true);
        else setRefreshing(true);

        try {
            const params = {
                page,
                limit,
                gymId,
                sortBy: 'exerciseName',
                sortOrder: 'ASC'
            };

            if (appliedFilters.search) params.search = appliedFilters.search;
            if (appliedFilters.muscleGroup) params.muscleGroup = appliedFilters.muscleGroup;
            if (appliedFilters.equipment) params.equipment = appliedFilters.equipment;
            if (appliedFilters.exerciseType) params.exerciseType = appliedFilters.exerciseType;
            if (appliedFilters.difficultyLevel) params.difficultyLevel = appliedFilters.difficultyLevel;
            if (appliedFilters.status !== '') params.isActive = appliedFilters.status === 'true';

            const res = await api.get('/api/v1/workouts/exercises', { params });

            if (res && Array.isArray(res.exercises)) {
                setExercises(res.exercises);
                const resolvedTotal = Number(res.total ?? res.exercises.length) || 0;
                const resolvedTotalPages = Math.max(
                    1,
                    Number(res.totalPages) || Math.ceil(resolvedTotal / (limit || 10)) || 1
                );
                setPagination({
                    total: resolvedTotal,
                    activeCount: res.activeCount ?? res.exercises.filter(e => e.isActive).length,
                    inactiveCount: res.inactiveCount ?? res.exercises.filter(e => !e.isActive).length,
                    totalPages: resolvedTotalPages
                });
            } else {
                setExercises([]);
                setPagination({ total: 0, activeCount: 0, inactiveCount: 0, totalPages: 1 });
            }
        } catch (err) {
            console.error('Failed to fetch exercises:', err?.message);
            setExercises([]);
            setPagination({ total: 0, activeCount: 0, inactiveCount: 0, totalPages: 1 });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, limit, gymId, appliedFilters]);

    // Lifecycle mount
    useEffect(() => {
        fetchKpiStats();
        fetchFilterOptions();
    }, [fetchKpiStats, fetchFilterOptions]);

    useEffect(() => {
        fetchExercises();
    }, [fetchExercises]);

    // Handle Filters Apply & Reset
    const handleApplyFilters = () => {
        setAppliedFilters({
            search: exerciseNameFilter.trim(),
            muscleGroup: selectedMuscleGroup,
            equipment: selectedEquipment,
            exerciseType: selectedExerciseType,
            difficultyLevel: selectedDifficulty,
            status: selectedStatus
        });
        setPage(1);
    };

    const handleResetFilters = () => {
        setExerciseNameFilter('');
        setSelectedMuscleGroup('');
        setSelectedEquipment('');
        setSelectedExerciseType('');
        setSelectedDifficulty('');
        setSelectedStatus('');
        setAppliedFilters({
            search: '',
            muscleGroup: '',
            equipment: '',
            exerciseType: '',
            difficultyLevel: '',
            status: ''
        });
        setPage(1);
    };

    const handleQuickMuscleSelect = (muscleGroup) => {
        setSelectedMuscleGroup(muscleGroup);
        setAppliedFilters((prev) => ({
            ...prev,
            muscleGroup
        }));
        setPage(1);
    };

    const handleQuickEquipmentSelect = (equipment) => {
        setSelectedEquipment(equipment);
        setAppliedFilters((prev) => ({
            ...prev,
            equipment
        }));
        setPage(1);
    };

    const toggleDemoPlaying = () => setIsDemoPlaying((prev) => !prev);

    useEffect(() => {
        const hasTwoFrames = Boolean(
            isDrawerOpen &&
            exerciseDetails?.imageUrl &&
            exerciseDetails?.videoUrl &&
            /\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(exerciseDetails.videoUrl)
        );
        if (!hasTwoFrames || !isDemoPlaying) {
            return undefined;
        }
        const timer = setInterval(() => {
            setDemoFrameIndex((prev) => (prev === 0 ? 1 : 0));
        }, 900);
        return () => clearInterval(timer);
    }, [isDrawerOpen, exerciseDetails?.imageUrl, exerciseDetails?.videoUrl, isDemoPlaying]);

    // 4. Fetch Exercise Details (Right Drawer) from API
    const fetchExerciseDetails = async (exerciseId) => {
        setSelectedExerciseId(exerciseId);
        setDemoFrameIndex(0);
        setIsDemoPlaying(true);
        setIsDrawerOpen(true);
        setDrawerLoading(true);

        try {
            const res = await api.get(`/api/v1/workouts/exercises/${exerciseId}`, {
                params: { gymId }
            });
            if (res?.exercise) {
                setExerciseDetails(res.exercise);
            } else {
                const found = exercises.find(e => String(e.id) === String(exerciseId));
                setExerciseDetails(found || null);
            }
        } catch (err) {
            console.error('Failed to fetch exercise details:', err?.message);
            const found = exercises.find(e => String(e.id) === String(exerciseId));
            setExerciseDetails(found || null);
        } finally {
            setDrawerLoading(false);
        }
    };

    const closeDrawer = () => {
        setIsDrawerOpen(false);
        setSelectedExerciseId(null);
        setExerciseDetails(null);
    };

    // 5. Toggle Status (Active / Inactive) via API
    const handleToggleStatus = async (exercise, e) => {
        if (e) e.stopPropagation();
        const nextStatus = !exercise.isActive;

        try {
            const res = await api.patch(`/api/v1/workouts/exercises/${exercise.id}/status`, {
                isActive: nextStatus
            });
            if (res && res.success !== false) {
                showAlert?.(`Exercise marked ${nextStatus ? 'Active' : 'Inactive'}`, 'success');
                setExercises(prev => prev.map(item => item.id === exercise.id ? { ...item, isActive: nextStatus } : item));
                if (exerciseDetails && exerciseDetails.id === exercise.id) {
                    setExerciseDetails(prev => ({ ...prev, isActive: nextStatus }));
                }
                fetchKpiStats();
            } else {
                showAlert?.(res?.message || 'Failed to update exercise status', 'error');
            }
        } catch (err) {
            console.error('Toggle status failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Failed to update status', 'error');
        }
    };

    // 6. Form Handlers (Create / Edit)
    const handleCreateClick = () => {
        setEditingExercise(null);
        setFormData(initialFormState);
        setPageTab('add');
        closeDrawer();
    };

    const handleEditClick = (exercise) => {
        setEditingExercise(exercise);
        setFormData({
            exerciseName: exercise.exerciseName || '',
            exerciseCode: exercise.exerciseCode || '',
            description: exercise.description || '',
            muscleGroup: exercise.muscleGroup || '',
            secondaryMuscleGroups: Array.isArray(exercise.secondaryMuscleGroups) 
                ? exercise.secondaryMuscleGroups.join(', ') 
                : (exercise.secondaryMuscleGroups || ''),
            equipment: exercise.equipment || '',
            exerciseType: exercise.exerciseType || 'Strength',
            difficultyLevel: exercise.difficultyLevel || 'intermediate',
            instructions: exercise.instructions || '',
            imageUrl: exercise.imageUrl || '',
            videoUrl: exercise.videoUrl || '',
            isActive: exercise.isActive !== false
        });
        setPageTab('edit');
        closeDrawer();
    };

    const handleCancelForm = () => {
        setEditingExercise(null);
        setFormData(initialFormState);
        setPageTab('list');
    };

    // 7. Save Exercise (POST Create / PUT Edit) via API
    const handleSaveExercise = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setFormSubmitting(true);

        const payload = {
            ...formData,
            secondaryMuscleGroups: formData.secondaryMuscleGroups 
                ? formData.secondaryMuscleGroups.split(',').map(s => s.trim()).filter(Boolean)
                : []
        };

        try {
            if (editingExercise?.id) {
                const res = await api.put(`/api/v1/workouts/exercises/${editingExercise.id}`, payload);
                if (res && res.success !== false) {
                    showAlert?.('Exercise updated successfully.', 'success');
                    handleCancelForm();
                    fetchExercises(true);
                    fetchKpiStats();
                } else {
                    showAlert?.(res?.message || 'Failed to update exercise', 'error');
                }
            } else {
                const res = await api.post('/api/v1/workouts/exercises', payload);
                if (res && res.success !== false) {
                    showAlert?.('Exercise created successfully.', 'success');
                    handleCancelForm();
                    fetchExercises(true);
                    fetchKpiStats();
                } else {
                    showAlert?.(res?.message || 'Failed to create exercise', 'error');
                }
            }
        } catch (err) {
            console.error('Save exercise failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error saving exercise', 'error');
        } finally {
            setFormSubmitting(false);
        }
    };

    // 8. Delete Exercise via API
    const handleDeleteExercise = (exercise, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        setDeleteModal({
            isOpen: true,
            exerciseId: exercise.id,
            exerciseName: exercise.exerciseName
        });
    };

    const handleConfirmDelete = async () => {
        if (!deleteModal.exerciseId) return;
        setIsDeleting(true);

        try {
            const res = await api.delete(`/api/v1/workouts/exercises/${deleteModal.exerciseId}`);
            if (res && res.success !== false) {
                showAlert?.(`Exercise "${deleteModal.exerciseName}" deleted successfully.`, 'success');
                if (selectedExerciseId === deleteModal.exerciseId) closeDrawer();
                setDeleteModal({ isOpen: false, exerciseId: null, exerciseName: '' });
                if (exercises.length <= 1 && page > 1) {
                    setPage((prev) => Math.max(1, prev - 1));
                } else {
                    fetchExercises(true);
                }
                fetchKpiStats();
            } else {
                showAlert?.(res?.message || 'Failed to delete exercise', 'error');
            }
        } catch (err) {
            console.error('Delete exercise failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error deleting exercise', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        gymId,
        kpiStats,
        filterOptions,

        // Filters
        exerciseNameFilter,
        setExerciseNameFilter,
        selectedMuscleGroup,
        setSelectedMuscleGroup,
        selectedEquipment,
        setSelectedEquipment,
        selectedExerciseType,
        setSelectedExerciseType,
        selectedDifficulty,
        setSelectedDifficulty,
        selectedStatus,
        setSelectedStatus,
        handleApplyFilters,
        handleResetFilters,
        handleQuickMuscleSelect,
        handleQuickEquipmentSelect,

        // PageTabs
        pageTab,
        setPageTab,

        // Exercises Data & Table
        exercises,
        loading,
        refreshing,
        fetchExercises,
        page,
        setPage,
        limit,
        setLimit,
        pagination,

        // Drawer
        isDrawerOpen,
        selectedExerciseId,
        exerciseDetails,
        drawerLoading,
        demoFrameIndex,
        setDemoFrameIndex,
        isDemoPlaying,
        toggleDemoPlaying,
        fetchExerciseDetails,
        closeDrawer,
        handleToggleStatus,

        // Form (Add / Edit / Delete)
        editingExercise,
        formSubmitting,
        formData,
        setFormData,
        deleteModal,
        setDeleteModal,
        isDeleting,
        handleCreateClick,
        handleEditClick,
        handleDeleteExercise,
        handleConfirmDelete,
        handleCancelForm,
        handleSaveExercise
    };
};
