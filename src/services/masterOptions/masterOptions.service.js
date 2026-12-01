import api from '@/common/utils/api';

/**
 * Standard Defaults for Fallback / Safety
 */
export const DEFAULT_MASTER_OPTIONS = {
    workoutPlans: {
        goals: [
            "Muscle Gain",
            "Weight Loss",
            "General Fitness",
            "Strength",
            "Endurance",
            "Hypertrophy",
            "Flexibility & Mobility"
        ],
        levels: [
            { label: "Beginner", value: "beginner" },
            { label: "Intermediate", value: "intermediate" },
            { label: "Advanced", value: "advanced" },
            { label: "All Levels", value: "all" }
        ],
        programTypes: [
            "Weekly Split",
            "Push Pull Legs (PPL)",
            "Upper / Lower Split",
            "Full Body Routine",
            "Cardio & HIIT",
            "Strength & Conditioning"
        ],
        programDurations: [
            { label: "2 Weeks (14 Days)", value: 14 },
            { label: "4 Weeks (28 Days)", value: 28 },
            { label: "6 Weeks (42 Days)", value: 42 },
            { label: "8 Weeks (56 Days)", value: 56 },
            { label: "12 Weeks (84 Days)", value: 84 },
            { label: "16 Weeks (112 Days)", value: 112 }
        ],
        estimatedTimes: [
            "30 – 45 Minutes",
            "45 – 60 Minutes",
            "60 – 75 Minutes",
            "75 – 90 Minutes",
            "90+ Minutes"
        ],
        durations: [
            { label: "3 Days / Week", value: 3 },
            { label: "4 Days / Week", value: 4 },
            { label: "5 Days / Week", value: 5 },
            { label: "6 Days / Week", value: 6 },
            { label: "7 Days / Week", value: 7 }
        ],
        statuses: [
            { label: "Active", value: true },
            { label: "Inactive", value: false }
        ]
    },
    exercises: {
        muscleGroups: [
            "Chest",
            "Back",
            "Shoulders",
            "Legs",
            "Glutes",
            "Biceps",
            "Triceps",
            "Forearms",
            "Abs & Core",
            "Cardio"
        ],
        equipment: [
            "Barbell",
            "Dumbbells",
            "Cable Machine",
            "Machine",
            "Smith Machine",
            "Bodyweight",
            "Kettlebell",
            "Resistance Bands",
            "EZ-Bar",
            "Medicine Ball",
            "Exercise Ball",
            "Foam Roller",
            "Other"
        ],
        exerciseTypes: [
            "Strength",
            "Stretching & Mobility",
            "Cardio & Warm-up",
            "Plyometrics",
            "Powerlifting",
            "Olympic Weightlifting",
            "Strongman"
        ],
        difficultyLevels: [
            { label: "Beginner", value: "beginner" },
            { label: "Intermediate", value: "intermediate" },
            { label: "Advanced", value: "advanced" }
        ],
        statuses: [
            { label: "Active", value: true },
            { label: "Inactive", value: false }
        ]
    },
    attendance: {
        plans: [],
        statuses: [
            { label: "Present", value: "present" },
            { label: "Late", value: "late" },
            { label: "Excused", value: "excused" }
        ],
        methods: [
            { label: "App (QR)", value: "qr" },
            { label: "Manual", value: "manual" },
            { label: "Admin", value: "admin" },
            { label: "Device", value: "device" }
        ]
    }
};

/**
 * Normalizes an array of either raw strings or objects into { label, value } pairs
 */
export const normalizeOptionList = (items = [], defaultEmptyLabel = 'Select option') => {
    if (!Array.isArray(items)) return [];
    return items.map(item => {
        if (item === null || item === undefined) return null;
        if (typeof item === 'object') {
            const val = item.value !== undefined ? item.value : (item.id ?? item.code ?? item.name);
            const lbl = item.label || item.name || item.title || String(val);
            return { label: String(lbl), value: val };
        }
        return { label: String(item), value: item };
    }).filter(Boolean);
};

/**
 * Master Options API Service
 * Centralizes all dropdown and filter option endpoints across the entire application.
 */
class MasterOptionsService {
    /**
     * Cache container to avoid redundant network roundtrips for master options
     */
    constructor() {
        this.cache = new Map();
        this.cacheTimeoutMs = 60 * 1000; // 60 seconds TTL
    }

    /**
     * Helper to retrieve or fetch cached options
     */
    async _fetchWithCache(cacheKey, fetcher) {
        const cached = this.cache.get(cacheKey);
        const now = Date.now();
        if (cached && (now - cached.timestamp < this.cacheTimeoutMs)) {
            return cached.data;
        }

        try {
            const data = await fetcher();
            this.cache.set(cacheKey, { data, timestamp: now });
            return data;
        } catch (err) {
            if (cached) return cached.data;
            throw err;
        }
    }

    /**
     * Clear the cache for a given key or all options
     */
    invalidateCache(key = null) {
        if (key) this.cache.delete(key);
        else this.cache.clear();
    }

    // =========================================================================
    // 1. WORKOUT PLANS / TEMPLATES MASTER OPTIONS
    // =========================================================================
    async getWorkoutPlanOptions({ gymId } = {}) {
        const cacheKey = `workout_plans_${gymId || 'global'}`;
        return this._fetchWithCache(cacheKey, async () => {
            const params = gymId ? { gymId } : {};
            const res = await api.get('/api/v1/workouts/templates/filter-options', { params });
            const data = res?.data || res || {};

            const goals = (Array.isArray(data.goals) && data.goals.length)
                ? data.goals
                : DEFAULT_MASTER_OPTIONS.workoutPlans.goals;

            const levels = (Array.isArray(data.levels) && data.levels.length)
                ? normalizeOptionList(data.levels)
                : DEFAULT_MASTER_OPTIONS.workoutPlans.levels;

            const durations = (Array.isArray(data.durations) && data.durations.length)
                ? data.durations.map(d => ({ label: `${d} Days / Week`, value: Number(d) }))
                : DEFAULT_MASTER_OPTIONS.workoutPlans.durations;

            const statuses = (Array.isArray(data.statuses) && data.statuses.length)
                ? normalizeOptionList(data.statuses)
                : DEFAULT_MASTER_OPTIONS.workoutPlans.statuses;

            const programTypes = (Array.isArray(data.programTypes) && data.programTypes.length)
                ? data.programTypes
                : (Array.isArray(data.types) && data.types.length ? data.types : DEFAULT_MASTER_OPTIONS.workoutPlans.programTypes);

            const programDurations = (Array.isArray(data.programDurations) && data.programDurations.length)
                ? normalizeOptionList(data.programDurations)
                : DEFAULT_MASTER_OPTIONS.workoutPlans.programDurations;

            const estimatedTimes = (Array.isArray(data.estimatedTimes) && data.estimatedTimes.length)
                ? data.estimatedTimes
                : DEFAULT_MASTER_OPTIONS.workoutPlans.estimatedTimes;

            return {
                goals: normalizeOptionList(goals),
                levels,
                durations,
                statuses,
                programTypes: normalizeOptionList(programTypes),
                programDurations,
                estimatedTimes: normalizeOptionList(estimatedTimes)
            };
        });
    }

    // =========================================================================
    // 2. EXERCISE LIBRARY MASTER OPTIONS
    // =========================================================================
    async getExerciseLibraryOptions({ gymId } = {}) {
        const cacheKey = `exercises_${gymId || 'global'}`;
        return this._fetchWithCache(cacheKey, async () => {
            const params = gymId ? { gymId } : {};
            const res = await api.get('/api/v1/workouts/exercises/filter-options', { params });
            const data = res?.data || res || {};

            const muscleGroups = (Array.isArray(data.muscleGroups) && data.muscleGroups.length)
                ? data.muscleGroups
                : DEFAULT_MASTER_OPTIONS.exercises.muscleGroups;

            const equipment = (Array.isArray(data.equipment) && data.equipment.length)
                ? data.equipment
                : DEFAULT_MASTER_OPTIONS.exercises.equipment;

            const exerciseTypes = (Array.isArray(data.exerciseTypes) && data.exerciseTypes.length)
                ? data.exerciseTypes
                : DEFAULT_MASTER_OPTIONS.exercises.exerciseTypes;

            const difficultyLevels = (Array.isArray(data.difficultyLevels) && data.difficultyLevels.length)
                ? normalizeOptionList(data.difficultyLevels)
                : DEFAULT_MASTER_OPTIONS.exercises.difficultyLevels;

            const statuses = (Array.isArray(data.statuses) && data.statuses.length)
                ? normalizeOptionList(data.statuses)
                : DEFAULT_MASTER_OPTIONS.exercises.statuses;

            return {
                muscleGroups: normalizeOptionList(muscleGroups),
                equipment: normalizeOptionList(equipment),
                exerciseTypes: normalizeOptionList(exerciseTypes),
                muscleGroupCounts: Array.isArray(data.muscleGroupCounts) ? data.muscleGroupCounts : [],
                equipmentCounts: Array.isArray(data.equipmentCounts) ? data.equipmentCounts : [],
                exerciseTypeCounts: Array.isArray(data.exerciseTypeCounts) ? data.exerciseTypeCounts : [],
                difficultyLevels,
                statuses
            };
        });
    }

    // =========================================================================
    // 3. ATTENDANCE & ACCESS LOG MASTER OPTIONS
    // =========================================================================
    async getAttendanceOptions({ gymId } = {}) {
        const cacheKey = `attendance_${gymId || 'global'}`;
        return this._fetchWithCache(cacheKey, async () => {
            const params = gymId ? { gymId } : {};
            const res = await api.get('/api/v1/attendance/filter-options', { params });
            const data = res?.data || res || {};

            return {
                plans: normalizeOptionList(data.plans || []),
                statuses: (Array.isArray(data.statuses) && data.statuses.length)
                    ? normalizeOptionList(data.statuses)
                    : DEFAULT_MASTER_OPTIONS.attendance.statuses,
                methods: (Array.isArray(data.methods) && data.methods.length)
                    ? normalizeOptionList(data.methods)
                    : DEFAULT_MASTER_OPTIONS.attendance.methods
            };
        });
    }
}

export const masterOptionsService = new MasterOptionsService();
export default masterOptionsService;

