import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Plus,
    Trash2,
    Copy,
    Check,
    Dumbbell,
    Clock,
    Search,
    X,
    Sparkles,
    Save,
    BedDouble,
    Layers,
    Target,
    Activity,
    Calendar,
    Edit2,
    FileText,
    ListFilter
} from 'lucide-react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';
import { FormFooter, SearchableSelect } from '@/common';

// Standard fallback exercise thumbnail
const FALLBACK_EXERCISE_IMG = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200&auto=format&fit=crop&q=80';

// Default initial schedule day structure
export const createDefaultDay = (dayNumber, title = `Day ${dayNumber}`, muscleGroup = 'Chest & Triceps', isRestDay = false) => ({
    dayNumber,
    dayTitle: title,
    targetMuscleGroup: isRestDay ? 'None' : muscleGroup,
    estimatedMinutes: isRestDay ? 0 : 50,
    isRestDay,
    exercises: []
});

export const WorkoutBuilderSection = ({
    gymId,
    formData,
    setFormData,
    filterOptions = {},
    formSubmitting,
    isEdit = false,
    onSave, // (isDraft: boolean) => void
    onCancel
}) => {
    const { showAlert } = useAlert();

    // 1. Active Selected Day Index (0-based)
    const [selectedDayIdx, setSelectedDayIdx] = useState(0);

    // Editing title inline modal/state
    const [isEditingDayTitle, setIsEditingDayTitle] = useState(false);
    const [dayTitleInput, setDayTitleInput] = useState('');
    const [dayMuscleInput, setDayMuscleInput] = useState('');
    const [dayTimeInput, setDayTimeInput] = useState(50);

    // 2. Exercise Library Picker Modal State
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [librarySearch, setLibrarySearch] = useState('');
    const [libraryMuscle, setLibraryMuscle] = useState('');
    const [libraryExercises, setLibraryExercises] = useState([]);
    const [libraryLoading, setLibraryLoading] = useState(false);
    const [selectedExercisesToInsert, setSelectedExercisesToInsert] = useState([]);

    // Ensure schedules array always exists
    const schedules = useMemo(() => {
        if (Array.isArray(formData.schedules) && formData.schedules.length > 0) {
            return formData.schedules;
        }
        return [
            createDefaultDay(1, 'Chest & Triceps', 'Chest, Triceps', false),
            createDefaultDay(2, 'Back & Biceps', 'Back, Biceps', false),
            createDefaultDay(3, 'Legs & Core', 'Legs, Core', false),
            createDefaultDay(4, 'Shoulder & Abs', 'Shoulder, Abs', false),
            createDefaultDay(5, 'Full Body', 'Full Body', false),
            createDefaultDay(6, 'Cardio & Conditioning', 'Cardio', false),
            createDefaultDay(7, 'Recovery', 'None', true)
        ];
    }, [formData.schedules]);

    // Keep active day safe within bounds
    const safeDayIdx = Math.min(Math.max(selectedDayIdx, 0), Math.max(0, schedules.length - 1));
    const currentDay = schedules[safeDayIdx] || schedules[0] || createDefaultDay(1);

    // Synchronize initial schedules into formData if empty
    useEffect(() => {
        if (!formData.schedules || formData.schedules.length === 0) {
            setFormData(prev => ({
                ...prev,
                schedules: [
                    createDefaultDay(1, 'Chest & Triceps', 'Chest, Triceps', false),
                    createDefaultDay(2, 'Back & Biceps', 'Back, Biceps', false),
                    createDefaultDay(3, 'Legs & Core', 'Legs, Core', false),
                    createDefaultDay(4, 'Shoulder & Abs', 'Shoulder, Abs', false),
                    createDefaultDay(5, 'Full Body', 'Full Body', false),
                    createDefaultDay(6, 'Cardio & Conditioning', 'Cardio', false),
                    createDefaultDay(7, 'Recovery', 'None', true)
                ]
            }));
        }
    }, [formData.schedules, setFormData]);

    // Fetch Exercises from Library Picker Modal
    const fetchLibraryExercises = useCallback(async () => {
        setLibraryLoading(true);
        try {
            const params = {
                gymId,
                page: 1,
                limit: 100,
                isActive: true
            };
            if (librarySearch.trim()) params.search = librarySearch.trim();
            if (libraryMuscle) params.muscleGroup = libraryMuscle;

            const res = await api.get('/api/v1/workouts/exercises', { params });
            const data = res?.data || res || {};
            const list = Array.isArray(data.exercises)
                ? data.exercises
                : (Array.isArray(data) ? data : []);

            setLibraryExercises(list);
        } catch (err) {
            console.error('Failed to load library exercises for picker:', err);
            showAlert?.('Failed to load exercises library.', 'error');
        } finally {
            setLibraryLoading(false);
        }
    }, [gymId, librarySearch, libraryMuscle, showAlert]);

    useEffect(() => {
        if (isLibraryOpen) {
            fetchLibraryExercises();
        }
    }, [isLibraryOpen, fetchLibraryExercises]);

    // -------------------------------------------------------------------------
    // Day Schedule Management
    // -------------------------------------------------------------------------
    const handleAddDay = () => {
        const nextDayNum = schedules.length + 1;
        const newDay = createDefaultDay(nextDayNum, `Day ${nextDayNum}`, 'Full Body', false);
        const updated = [...schedules, newDay];
        setFormData(prev => ({ ...prev, schedules: updated }));
        setSelectedDayIdx(updated.length - 1);
    };

    const handleOpenEditDayMeta = () => {
        setDayTitleInput(currentDay.dayTitle || `Day ${currentDay.dayNumber}`);
        setDayMuscleInput(currentDay.targetMuscleGroup || '');
        setDayTimeInput(currentDay.estimatedMinutes ?? 50);
        setIsEditingDayTitle(true);
    };

    const handleSaveDayMeta = () => {
        const updated = [...schedules];
        updated[safeDayIdx] = {
            ...updated[safeDayIdx],
            dayTitle: dayTitleInput.trim() || `Day ${currentDay.dayNumber}`,
            targetMuscleGroup: dayMuscleInput.trim() || 'General',
            estimatedMinutes: Number(dayTimeInput) || 0
        };
        setFormData(prev => ({ ...prev, schedules: updated }));
        setIsEditingDayTitle(false);
    };

    const handleToggleRestDay = (dayIdx) => {
        const updated = [...schedules];
        const target = updated[dayIdx];
        const nextIsRest = !target.isRestDay;
        updated[dayIdx] = {
            ...target,
            isRestDay: nextIsRest,
            targetMuscleGroup: nextIsRest ? 'None' : (target.targetMuscleGroup === 'None' ? 'Chest, Triceps' : target.targetMuscleGroup),
            estimatedMinutes: nextIsRest ? 0 : (target.estimatedMinutes || 50)
        };
        setFormData(prev => ({ ...prev, schedules: updated }));
    };

    const handleDeleteDay = (dayIdx, e) => {
        if (e) e.stopPropagation();
        if (schedules.length <= 1) {
            showAlert?.('At least one day schedule is required.', 'warning');
            return;
        }
        const updated = schedules.filter((_, idx) => idx !== dayIdx).map((day, idx) => ({
            ...day,
            dayNumber: idx + 1
        }));
        setFormData(prev => ({ ...prev, schedules: updated }));
        setSelectedDayIdx(Math.max(0, dayIdx - 1));
    };

    // -------------------------------------------------------------------------
    // Exercise Row Operations within Selected Day
    // -------------------------------------------------------------------------
    const handleAddEmptyExercise = () => {
        const updated = [...schedules];
        const day = { ...updated[safeDayIdx] };
        const dayExercises = Array.isArray(day.exercises) ? [...day.exercises] : [];

        const newRow = {
            exerciseId: null,
            exerciseName: 'Barbell Bench Press',
            exerciseCode: 'BB-BENCH',
            imageUrl: '',
            muscleGroup: 'Chest • Compound',
            exerciseOrder: dayExercises.length + 1,
            defaultSets: 4,
            defaultReps: '8 - 10',
            defaultWeight: '50 - 70',
            weightUnit: 'kg',
            defaultRestSeconds: 90,
            notes: 'Controlled reps, full range.',
            isOptional: false
        };

        day.exercises = [...dayExercises, newRow];
        updated[safeDayIdx] = day;
        setFormData(prev => ({ ...prev, schedules: updated }));
    };

    const handleOpenLibraryModal = () => {
        setSelectedExercisesToInsert([]);
        setIsLibraryOpen(true);
    };

    const handleToggleSelectLibraryExercise = (ex) => {
        setSelectedExercisesToInsert(prev => {
            const exists = prev.some(item => item.id === ex.id);
            if (exists) return prev.filter(item => item.id !== ex.id);
            return [...prev, ex];
        });
    };

    const handleConfirmInsertFromLibrary = () => {
        if (selectedExercisesToInsert.length === 0) {
            setIsLibraryOpen(false);
            return;
        }

        const updated = [...schedules];
        const day = { ...updated[safeDayIdx] };
        const currentExercises = Array.isArray(day.exercises) ? [...day.exercises] : [];

        const newItems = selectedExercisesToInsert.map((item, idx) => ({
            exerciseId: item.id,
            exerciseName: item.exerciseName,
            exerciseCode: item.exerciseCode || '',
            imageUrl: item.imageUrl || '',
            muscleGroup: `${item.muscleGroup || 'Full Body'} • ${item.exerciseType || 'Compound'}`,
            exerciseType: item.exerciseType || 'Strength',
            exerciseOrder: currentExercises.length + idx + 1,
            defaultSets: 3,
            defaultReps: '8 - 10',
            defaultWeight: '50 - 70',
            weightUnit: 'kg',
            defaultRestSeconds: 60,
            notes: '',
            isOptional: false
        }));

        day.exercises = [...currentExercises, ...newItems];
        updated[safeDayIdx] = day;
        setFormData(prev => ({ ...prev, schedules: updated }));
        setIsLibraryOpen(false);
        showAlert?.(`Added ${newItems.length} exercise(s) to ${day.dayTitle || `Day ${day.dayNumber}`}`, 'success');
    };

    const handleUpdateExerciseRow = (exIdx, field, value) => {
        const updated = [...schedules];
        const day = { ...updated[safeDayIdx] };
        const dayExercises = [...(day.exercises || [])];

        dayExercises[exIdx] = {
            ...dayExercises[exIdx],
            [field]: value
        };

        day.exercises = dayExercises;
        updated[safeDayIdx] = day;
        setFormData(prev => ({ ...prev, schedules: updated }));
    };

    const handleDuplicateExerciseRow = (exIdx) => {
        const updated = [...schedules];
        const day = { ...updated[safeDayIdx] };
        const dayExercises = [...(day.exercises || [])];
        const source = dayExercises[exIdx];

        const cloned = {
            ...source,
            exerciseOrder: dayExercises.length + 1
        };

        dayExercises.splice(exIdx + 1, 0, cloned);
        day.exercises = dayExercises.map((ex, i) => ({ ...ex, exerciseOrder: i + 1 }));
        updated[safeDayIdx] = day;
        setFormData(prev => ({ ...prev, schedules: updated }));
    };

    const handleDeleteExerciseRow = (exIdx) => {
        const updated = [...schedules];
        const day = { ...updated[safeDayIdx] };
        const dayExercises = (day.exercises || []).filter((_, i) => i !== exIdx);
        day.exercises = dayExercises.map((ex, i) => ({ ...ex, exerciseOrder: i + 1 }));
        updated[safeDayIdx] = day;
        setFormData(prev => ({ ...prev, schedules: updated }));
    };

    return (
        <div className="space-y-3 select-none">

            {/* ============================================================== */}
            {/* FIELDSET 1: WORKOUT PLAN DETAILS                               */}
            {/* ============================================================== */}
            <fieldset className="border border-slate-200/80 dark:border-white/10 rounded-xl px-4 py-3 bg-white dark:bg-[#121622]/90 backdrop-blur-md shadow-xs">
                
                {/* Standard Legend */}
                <legend className="px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 bg-white dark:bg-[#151926] rounded-lg border border-slate-200 dark:border-white/10 shadow-xs">
                    <span className="w-4.5 h-4.5 rounded-full bg-linear-to-r from-orange-500 to-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0">
                        1
                    </span>
                    <FileText className="w-3.5 h-3.5 text-orange-500" />
                    <span>Workout Plan Details</span>
                </legend>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-0.5">
                    
                    {/* Plan Title */}
                    <div className="lg:col-span-1">
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Plan Title <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.workoutName || ''}
                            onChange={e => setFormData(prev => ({ ...prev, workoutName: e.target.value }))}
                            placeholder="e.g. 6-Day Hypertrophy & Muscle Gain"
                            className="w-full h-8 px-3 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                        />
                    </div>

                    {/* Fitness Goal */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Fitness Goal <span className="text-rose-500">*</span>
                        </label>
                        <SearchableSelect
                            value={formData.workoutGoal || ''}
                            onChange={val => setFormData(prev => ({ ...prev, workoutGoal: val }))}
                            options={(filterOptions.goals || [
                                "Muscle Gain", "Weight Loss", "General Fitness", "Strength", "Endurance"
                            ]).map(g => {
                                const val = typeof g === 'object' ? g.value : g;
                                const lbl = typeof g === 'object' ? g.label : g;
                                return { value: val, label: lbl };
                            })}
                            placeholder="Select Goal"
                            searchPlaceholder="Search goal..."
                        />
                    </div>

                    {/* Difficulty Level */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Difficulty Level <span className="text-rose-500">*</span>
                        </label>
                        <SearchableSelect
                            value={formData.fitnessLevel || 'intermediate'}
                            onChange={val => setFormData(prev => ({ ...prev, fitnessLevel: val }))}
                            options={(filterOptions.levels || [
                                { label: 'Beginner', value: 'beginner' },
                                { label: 'Intermediate', value: 'intermediate' },
                                { label: 'Advanced', value: 'advanced' }
                            ]).map(lvl => {
                                const val = typeof lvl === 'object' ? lvl.value : lvl;
                                const lbl = typeof lvl === 'object' ? lvl.label : lvl;
                                return { value: val, label: lbl };
                            })}
                            placeholder="Select Difficulty"
                            searchPlaceholder="Search level..."
                        />
                    </div>

                    {/* Program Type */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Program Type <span className="text-rose-500">*</span>
                        </label>
                        <SearchableSelect
                            value={formData.programType || 'Weekly Split'}
                            onChange={val => setFormData(prev => ({ ...prev, programType: val }))}
                            options={(filterOptions.programTypes || [
                                { label: 'Weekly Split', value: 'Weekly Split' },
                                { label: 'Push Pull Legs (PPL)', value: 'Push Pull Legs (PPL)' },
                                { label: 'Upper / Lower Split', value: 'Upper / Lower Split' },
                                { label: 'Full Body Routine', value: 'Full Body Routine' },
                                { label: 'Cardio & HIIT', value: 'Cardio & HIIT' }
                            ]).map(pt => {
                                const val = typeof pt === 'object' ? pt.value : pt;
                                const lbl = typeof pt === 'object' ? pt.label : pt;
                                return { value: val, label: lbl };
                            })}
                            placeholder="Select Program Type"
                            searchPlaceholder="Search program type..."
                        />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Description
                        </label>
                        <textarea
                            rows={2}
                            value={formData.description || ''}
                            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="A 6-day muscle-building program focused on strength, hypertrophy, and overall muscle growth."
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium resize-none leading-relaxed"
                        />
                    </div>

                    {/* Program Duration */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Program Duration <span className="text-rose-500">*</span>
                        </label>
                        <SearchableSelect
                            value={formData.durationDays || 42}
                            onChange={val => setFormData(prev => ({ ...prev, durationDays: Number(val) }))}
                            options={(filterOptions.programDurations || [
                                { label: 'Weeks (42 Days)', value: 42 },
                                { label: '2 Weeks (14 Days)', value: 14 },
                                { label: '4 Weeks (28 Days)', value: 28 },
                                { label: '6 Weeks (42 Days)', value: 42 },
                                { label: '8 Weeks (56 Days)', value: 56 },
                                { label: '12 Weeks (84 Days)', value: 84 }
                            ]).map(pd => {
                                const val = typeof pd === 'object' ? pd.value : pd;
                                const lbl = typeof pd === 'object' ? pd.label : `${pd} Days`;
                                return { value: val, label: lbl };
                            })}
                            placeholder="Select Duration"
                            searchPlaceholder="Search duration..."
                        />
                    </div>

                    {/* Estimated Daily Time */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Estimated Daily Time <span className="text-rose-500">*</span>
                        </label>
                        <SearchableSelect
                            value={formData.estimatedMinutes || 50}
                            onChange={val => setFormData(prev => ({ ...prev, estimatedMinutes: Number(val) }))}
                            options={[
                                { value: 35, label: '30 – 45 Minutes' },
                                { value: 50, label: '45 – 60 Minutes' },
                                { value: 65, label: '60 – 75 Minutes' },
                                { value: 80, label: '75 – 90 Minutes' },
                                { value: 95, label: '90+ Minutes' }
                            ]}
                            placeholder="Select Daily Time"
                            searchPlaceholder="Search time..."
                        />
                    </div>

                </div>
            </fieldset>

            {/* ============================================================== */}
            {/* FIELDSET 2: WEEKLY WORKOUT SCHEDULE                            */}
            {/* ============================================================== */}
            <fieldset className="border border-slate-200/80 dark:border-white/10 rounded-xl px-4 py-3 bg-white dark:bg-[#121622]/90 backdrop-blur-md shadow-xs">
                
                {/* Legend with + Add Day inside */}
                <legend className="px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 bg-white dark:bg-[#151926] rounded-lg border border-slate-200 dark:border-white/10 shadow-xs">
                    <span className="w-4.5 h-4.5 rounded-full bg-linear-to-r from-orange-500 to-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0">
                        2
                    </span>
                    <Calendar className="w-3.5 h-3.5 text-orange-500" />
                    <span>Weekly Workout Schedule</span>
                </legend>

                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Add and organize your workout days. Select a day to configure exercises.
                    </p>

                    {/* Add Day Button */}
                    <button
                        type="button"
                        onClick={handleAddDay}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Day</span>
                    </button>
                </div>

                {/* Day Schedule Cards Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {schedules.map((day, idx) => {
                        const isSelected = idx === safeDayIdx;
                        const isRest = day.isRestDay;

                        const dayIcons = ['💪', '🏋️', '🦵', '🥋', '🥊', '🏃', '🛌'];
                        const dayIcon = isRest ? '🛌' : (dayIcons[idx % dayIcons.length] || '💪');

                        return (
                            <div
                                key={day.dayNumber || idx}
                                onClick={() => setSelectedDayIdx(idx)}
                                className={`relative group p-2.5 rounded-xl border transition-all cursor-pointer select-none flex items-center gap-2 ${
                                    isSelected
                                        ? 'border-orange-500 bg-orange-500/10 shadow-xs ring-2 ring-orange-500/20'
                                        : 'border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] hover:border-slate-300 dark:hover:border-white/20'
                                }`}
                            >
                                {/* Left Icon */}
                                <div className="text-lg shrink-0">
                                    {dayIcon}
                                </div>

                                {/* Text Info */}
                                <div className="min-w-0 flex-1">
                                    <p className={`text-xs font-bold truncate leading-tight ${isSelected ? 'text-orange-600 dark:text-orange-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                        {isRest ? 'Rest Day' : `Day ${day.dayNumber || idx + 1}`}
                                    </p>
                                    <p className="text-[10px] text-slate-400 truncate mt-0.5 leading-none">
                                        {isRest ? 'Recovery' : (day.dayTitle || 'Chest & Triceps')}
                                    </p>
                                </div>

                                {/* Delete Day button */}
                                {schedules.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={(e) => handleDeleteDay(idx, e)}
                                        className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs hover:bg-rose-600 cursor-pointer"
                                        title="Delete Day"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </fieldset>

            {/* ============================================================== */}
            {/* FIELDSET 3: EXERCISES TABLE FOR ACTIVE DAY                     */}
            {/* ============================================================== */}
            <fieldset className="border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#121622]/85 backdrop-blur-md shadow-xs space-y-4">
                
                {/* Legend */}
                <legend className="px-3 py-1 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 bg-white dark:bg-[#151926] rounded-xl border border-slate-200 dark:border-white/10 shadow-xs">
                    <span className="w-5 h-5 rounded-full bg-linear-to-r from-orange-500 to-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0">
                        3
                    </span>
                    <Dumbbell className="w-3.5 h-3.5 text-orange-500" />
                    <span>Prescribed Exercises: {currentDay.dayTitle || `Day ${currentDay.dayNumber || safeDayIdx + 1}`}</span>
                </legend>

                {/* Active Day Header Meta */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-white/5 pt-0.5">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">💪</span>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Day {currentDay.dayNumber || safeDayIdx + 1}: {currentDay.dayTitle || 'Chest & Triceps'}
                                </h4>
                                <button
                                    type="button"
                                    onClick={handleOpenEditDayMeta}
                                    className="text-slate-400 hover:text-orange-500 transition-colors p-1 cursor-pointer"
                                    title="Edit Day Title & Muscles"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <p className="text-[11px] text-slate-400">
                                Add exercises, set the order, and define sets, reps and rest time.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                            <span>Muscle Groups:</span>
                            <span className="px-2.5 py-0.5 rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 font-bold">
                                {currentDay.targetMuscleGroup || 'Chest, Triceps'}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Estimated Time: ~{currentDay.estimatedMinutes ?? 50} min</span>
                        </div>
                    </div>
                </div>

                {/* Day Is Rest Day Notice */}
                {currentDay.isRestDay ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 bg-slate-50/50 dark:bg-[#161a26] rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
                        <BedDouble className="w-10 h-10 text-amber-500 animate-pulse" />
                        <div>
                            <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                This day is marked as a Rest Day (Recovery)
                            </h5>
                            <p className="text-xs text-slate-400 max-w-sm mt-1">
                                Rest and recovery are vital for muscle protein synthesis and nervous system replenishment. No exercises needed.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleToggleRestDay(safeDayIdx)}
                            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                        >
                            Change to Workout Day
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Exercise Table with Full Theme Styling */}
                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-slate-50/80 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 font-bold">
                                        <th className="py-2.5 px-3 w-10 text-center">#</th>
                                        <th className="py-2.5 px-3 min-w-[200px]">Exercise</th>
                                        <th className="py-2.5 px-3 w-24">Sets</th>
                                        <th className="py-2.5 px-3 w-28">Reps</th>
                                        <th className="py-2.5 px-3 w-36">Target Weight (kg)</th>
                                        <th className="py-2.5 px-3 w-28">Rest Time</th>
                                        <th className="py-2.5 px-3 min-w-[220px]">Instructions</th>
                                        <th className="py-2.5 px-3 w-24 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-[#121622]">
                                    {(currentDay.exercises || []).length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-10 text-center text-slate-400 font-medium">
                                                No exercises added for this day yet. Click below to add exercises from your library.
                                            </td>
                                        </tr>
                                    ) : (
                                        (currentDay.exercises || []).map((ex, exIdx) => {
                                            const thumbnail = ex.imageUrl || FALLBACK_EXERCISE_IMG;

                                            return (
                                                <tr key={ex.exerciseId || exIdx} className="hover:bg-slate-50/60 dark:hover:bg-white/5 transition-colors">
                                                    {/* Row # */}
                                                    <td className="py-2.5 px-3 text-center font-bold text-slate-400">
                                                        {exIdx + 1}
                                                    </td>

                                                    {/* Exercise Name & Thumb */}
                                                    <td className="py-2.5 px-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <img
                                                                src={thumbnail}
                                                                alt={ex.exerciseName}
                                                                className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-white/10 shrink-0 border border-slate-200/80 dark:border-white/10"
                                                                onError={(e) => { e.target.src = FALLBACK_EXERCISE_IMG; }}
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="font-bold text-slate-900 dark:text-white truncate text-xs">
                                                                    {ex.exerciseName || 'Barbell Bench Press'}
                                                                </p>
                                                                <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                                                    {ex.muscleGroup || 'Chest • Compound'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Sets Input */}
                                                    <td className="py-2.5 px-3">
                                                        <select
                                                            value={ex.defaultSets || 3}
                                                            onChange={e => handleUpdateExerciseRow(exIdx, 'defaultSets', Number(e.target.value))}
                                                            className="h-8.5 px-2.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 cursor-pointer"
                                                        >
                                                            {[1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                                                                <option key={n} value={n}>{n}</option>
                                                            ))}
                                                        </select>
                                                    </td>

                                                    {/* Reps Input */}
                                                    <td className="py-2.5 px-3">
                                                        <input
                                                            type="text"
                                                            value={ex.defaultReps || '8 - 10'}
                                                            onChange={e => handleUpdateExerciseRow(exIdx, 'defaultReps', e.target.value)}
                                                            placeholder="8 - 10"
                                                            className="h-8.5 px-2.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500"
                                                        />
                                                    </td>

                                                    {/* Target Weight */}
                                                    <td className="py-2.5 px-3">
                                                        <input
                                                            type="text"
                                                            value={ex.defaultWeight || 'Bodyweight'}
                                                            onChange={e => handleUpdateExerciseRow(exIdx, 'defaultWeight', e.target.value)}
                                                            placeholder="50 - 70 or Bodyweight"
                                                            className="h-8.5 px-2.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500"
                                                        />
                                                    </td>

                                                    {/* Rest Time */}
                                                    <td className="py-2.5 px-3">
                                                        <select
                                                            value={ex.defaultRestSeconds || 60}
                                                            onChange={e => handleUpdateExerciseRow(exIdx, 'defaultRestSeconds', Number(e.target.value))}
                                                            className="h-8.5 px-2.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 cursor-pointer"
                                                        >
                                                            <option value={30}>30 sec</option>
                                                            <option value={45}>45 sec</option>
                                                            <option value={60}>60 sec</option>
                                                            <option value={90}>90 sec</option>
                                                            <option value={120}>120 sec</option>
                                                            <option value={180}>3 min</option>
                                                        </select>
                                                    </td>

                                                    {/* Instructions */}
                                                    <td className="py-2.5 px-3">
                                                        <input
                                                            type="text"
                                                            value={ex.notes || ''}
                                                            onChange={e => handleUpdateExerciseRow(exIdx, 'notes', e.target.value)}
                                                            placeholder="Controlled reps, full range."
                                                            className="h-8.5 px-3 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500"
                                                        />
                                                    </td>

                                                    {/* Actions (Copy, Delete) */}
                                                    <td className="py-2.5 px-3 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDuplicateExerciseRow(exIdx)}
                                                                className="p-1 rounded-md text-slate-400 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                                                title="Duplicate Exercise"
                                                            >
                                                                <Copy className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteExerciseRow(exIdx)}
                                                                className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                                                                title="Delete Exercise"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Bottom Buttons for Section 3 */}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                                type="button"
                                onClick={handleAddEmptyExercise}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-orange-500/30 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/20 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Exercise</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleOpenLibraryModal}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-orange-500 to-amber-500 hover:opacity-95 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                            >
                                <Dumbbell className="w-3.5 h-3.5" />
                                <span>Add from Exercise Library</span>
                            </button>
                        </div>
                    </>
                )}
            </fieldset>

            {/* ============================================================== */}
            {/* EXERCISE LIBRARY PICKER MODAL                                  */}
            {/* ============================================================== */}
            {isLibraryOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 select-none animate-fade-in">
                    <div 
                        className="bg-white dark:bg-[#151926] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between bg-slate-50/50 dark:bg-[#161a26]">
                            <div className="flex items-center gap-2">
                                <Dumbbell className="w-4 h-4 text-orange-500" />
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Add from Exercise Library
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsLibraryOpen(false)}
                                className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Search & Filter Bar */}
                        <div className="p-3 bg-white dark:bg-[#121622] border-b border-slate-100 dark:border-white/10 flex flex-wrap gap-2.5 items-center">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                                <input
                                    type="text"
                                    value={librarySearch}
                                    onChange={e => setLibrarySearch(e.target.value)}
                                    placeholder="Search by exercise name, equipment..."
                                    className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500"
                                />
                            </div>

                            <select
                                value={libraryMuscle}
                                onChange={e => setLibraryMuscle(e.target.value)}
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 cursor-pointer"
                            >
                                <option value="">All Muscles</option>
                                {(filterOptions.muscleGroups || [
                                    'Chest', 'Back', 'Quadriceps', 'Shoulders', 'Biceps', 'Triceps', 'Core'
                                ]).map(m => {
                                    const val = typeof m === 'object' ? m.value : m;
                                    const lbl = typeof m === 'object' ? m.label : m;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Exercises List Grid */}
                        <div className="p-4 overflow-y-auto flex-1 max-h-[50vh] divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-[#121622]">
                            {libraryLoading ? (
                                <div className="py-12 text-center text-xs text-slate-400">
                                    Loading exercises from library...
                                </div>
                            ) : libraryExercises.length === 0 ? (
                                <div className="py-12 text-center text-xs text-slate-400">
                                    No exercises found matching your filter criteria.
                                </div>
                            ) : (
                                libraryExercises.map((ex) => {
                                    const isSelected = selectedExercisesToInsert.some(item => item.id === ex.id);

                                    return (
                                        <div
                                            key={ex.id}
                                            onClick={() => handleToggleSelectLibraryExercise(ex)}
                                            className={`py-2.5 px-3 flex items-center justify-between rounded-xl transition-all cursor-pointer ${
                                                isSelected 
                                                    ? 'bg-orange-500/10 border border-orange-500/30' 
                                                    : 'hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                                    isSelected ? 'bg-orange-500 border-orange-500 text-white' : 'border-slate-300 dark:border-white/20'
                                                }`}>
                                                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                                </div>

                                                <img
                                                    src={ex.imageUrl || FALLBACK_EXERCISE_IMG}
                                                    alt={ex.exerciseName}
                                                    className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-white/10 shrink-0 border border-slate-200 dark:border-white/10"
                                                    onError={(e) => { e.target.src = FALLBACK_EXERCISE_IMG; }}
                                                />

                                                <div>
                                                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                                                        {ex.exerciseName}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400">
                                                        {ex.muscleGroup || 'Chest'} • {ex.equipment || 'Barbell'} • {ex.exerciseType || 'Strength'}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 capitalize border border-slate-200 dark:border-white/10">
                                                {ex.difficultyLevel || 'Intermediate'}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-3 bg-slate-50/50 dark:bg-[#161a26] border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                {selectedExercisesToInsert.length} Selected
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsLibraryOpen(false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmInsertFromLibrary}
                                    disabled={selectedExercisesToInsert.length === 0}
                                    className="px-4 py-1.5 rounded-xl bg-linear-to-r from-orange-500 to-amber-500 hover:opacity-95 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                                >
                                    Add to Day
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================== */}
            {/* EDIT DAY META POPUP MODAL                                      */}
            {/* ============================================================== */}
            {isEditingDayTitle && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 select-none animate-fade-in">
                    <div 
                        className="bg-white dark:bg-[#151926] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-sm p-4 shadow-xl space-y-4 text-slate-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Edit Day Details
                        </h4>

                        <div className="space-y-3">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Day Title
                                </label>
                                <input
                                    type="text"
                                    value={dayTitleInput}
                                    onChange={e => setDayTitleInput(e.target.value)}
                                    placeholder="e.g. Chest & Triceps"
                                    className="h-8.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Target Muscle Groups
                                </label>
                                <input
                                    type="text"
                                    value={dayMuscleInput}
                                    onChange={e => setDayMuscleInput(e.target.value)}
                                    placeholder="e.g. Chest, Triceps"
                                    className="h-8.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Estimated Minutes
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="240"
                                    value={dayTimeInput}
                                    onChange={e => setDayTimeInput(Number(e.target.value))}
                                    className="h-8.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsEditingDayTitle(false)}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveDayMeta}
                                className="px-4 py-1.5 rounded-lg bg-linear-to-r from-orange-500 to-amber-500 hover:opacity-95 text-white font-bold text-xs cursor-pointer shadow-xs"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default WorkoutBuilderSection;
