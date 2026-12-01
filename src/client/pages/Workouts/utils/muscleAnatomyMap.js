/**
 * Maps exercise target/secondary muscle strings to react-muscle-highlighter slugs
 * and back to Exercise Library quick-filter muscle groups.
 */

export const IGNORED_SLUGS = new Set(['head', 'hair']);

export const ANATOMY_SLUG_META = {
    chest: { label: 'Chest (Pectorals)', muscleGroup: 'Chest', region: 'Front' },
    abs: { label: 'Abdominals', muscleGroup: 'Abs & Core', region: 'Front' },
    obliques: { label: 'Obliques', muscleGroup: 'Abs & Core', region: 'Front' },
    deltoids: { label: 'Deltoids (Shoulders)', muscleGroup: 'Shoulders', region: 'Front & Back' },
    biceps: { label: 'Biceps', muscleGroup: 'Biceps', region: 'Front' },
    triceps: { label: 'Triceps', muscleGroup: 'Triceps', region: 'Front & Back' },
    forearm: { label: 'Forearms', muscleGroup: 'Forearms', region: 'Front & Back' },
    trapezius: { label: 'Trapezius', muscleGroup: 'Back', region: 'Front & Back' },
    'upper-back': { label: 'Upper Back & Lats', muscleGroup: 'Back', region: 'Back' },
    'lower-back': { label: 'Lower Back (Erector Spinae)', muscleGroup: 'Back', region: 'Back' },
    neck: { label: 'Neck', muscleGroup: 'Shoulders', region: 'Front & Back' },
    gluteal: { label: 'Glutes', muscleGroup: 'Glutes', region: 'Back' },
    quadriceps: { label: 'Quadriceps', muscleGroup: 'Legs', region: 'Front' },
    hamstring: { label: 'Hamstrings', muscleGroup: 'Legs', region: 'Back' },
    adductors: { label: 'Adductors (Inner Thigh)', muscleGroup: 'Legs', region: 'Front & Back' },
    calves: { label: 'Calves', muscleGroup: 'Legs', region: 'Front & Back' },
    tibialis: { label: 'Tibialis Anterior', muscleGroup: 'Legs', region: 'Front' },
    ankles: { label: 'Ankles', muscleGroup: 'Legs', region: 'Front & Back' },
    feet: { label: 'Feet', muscleGroup: 'Legs', region: 'Front & Back' },
    knees: { label: 'Knees', muscleGroup: 'Legs', region: 'Front' },
    hands: { label: 'Hands & Grip', muscleGroup: 'Forearms', region: 'Front & Back' }
};

export const MUSCLE_NAME_TO_SLUGS = {
    pectorals: ['chest'],
    chest: ['chest'],
    'serratus anterior': ['chest', 'obliques'],
    'latissimus dorsi': ['upper-back'],
    lats: ['upper-back'],
    'upper back': ['upper-back'],
    rhomboids: ['upper-back'],
    'erector spinae': ['lower-back'],
    'lower back': ['lower-back'],
    spine: ['lower-back'],
    trapezius: ['trapezius'],
    traps: ['trapezius'],
    'levator scapulae': ['neck', 'trapezius'],
    back: ['upper-back', 'lower-back', 'trapezius'],
    deltoids: ['deltoids'],
    delts: ['deltoids'],
    'rear deltoids': ['deltoids'],
    'rotator cuff': ['deltoids'],
    shoulders: ['deltoids'],
    sternocleidomastoid: ['neck'],
    neck: ['neck'],
    biceps: ['biceps'],
    brachialis: ['biceps'],
    triceps: ['triceps'],
    forearms: ['forearm'],
    forearm: ['forearm'],
    'grip muscles': ['forearm'],
    'wrist extensors': ['forearm'],
    'wrist flexors': ['forearm'],
    wrists: ['forearm'],
    hands: ['hands'],
    abdominals: ['abs'],
    abs: ['abs'],
    'abs & core': ['abs', 'obliques'],
    core: ['abs', 'obliques'],
    obliques: ['obliques'],
    glutes: ['gluteal'],
    gluteal: ['gluteal'],
    abductors: ['gluteal'],
    quadriceps: ['quadriceps'],
    quads: ['quadriceps'],
    'hip flexors': ['quadriceps'],
    hamstrings: ['hamstring'],
    hamstring: ['hamstring'],
    adductors: ['adductors'],
    calves: ['calves'],
    soleus: ['calves'],
    'tibialis anterior': ['tibialis'],
    tibialis: ['tibialis'],
    ankles: ['ankles'],
    'ankle stabilizers': ['ankles'],
    feet: ['feet'],
    legs: ['quadriceps', 'hamstring', 'calves'],
    'cardiovascular system': ['quadriceps', 'hamstring', 'calves', 'gluteal', 'abs'],
    cardio: ['quadriceps', 'hamstring', 'calves', 'gluteal', 'abs']
};

/**
 * Resolves a single muscle name into unique anatomy slugs.
 */
export const mapMuscleNameToSlugs = (name) => {
    if (!name || typeof name !== 'string') return [];
    const normalized = name.trim().toLowerCase();
    if (!normalized) return [];

    if (MUSCLE_NAME_TO_SLUGS[normalized]) {
        return MUSCLE_NAME_TO_SLUGS[normalized];
    }

    // Fallback partial match for custom/user-created exercise entries
    for (const [key, slugs] of Object.entries(MUSCLE_NAME_TO_SLUGS)) {
        if (normalized.includes(key) || key.includes(normalized)) {
            return slugs;
        }
    }

    return [];
};

/**
 * Extracts specific target muscle from "Targets <Muscle> (<MuscleGroup>)..." descriptions,
 * falling back to muscleGroup when description does not follow that prefix.
 */
export const extractPrimaryTargetName = (exercise) => {
    if (!exercise) return '';
    const desc = typeof exercise.description === 'string' ? exercise.description : '';
    const match = desc.match(/^Targets\s+([^(]+?)\s*\(/i);
    if (match?.[1]?.trim()) {
        return match[1].trim();
    }
    return exercise.muscleGroup || '';
};

const parseSecondaryMuscles = (secondaryMuscleGroups) => {
    if (Array.isArray(secondaryMuscleGroups)) {
        return secondaryMuscleGroups.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof secondaryMuscleGroups === 'string' && secondaryMuscleGroups.trim()) {
        return secondaryMuscleGroups
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return [];
};

/**
 * Builds Body highlighter data array plus metadata for primary, secondary, and selected slugs.
 */
export const buildMuscleAnatomyData = (exercise, selectedSlug = null, isDark = false) => {
    const primaryTarget = extractPrimaryTargetName(exercise);
    const primaryCandidateSlugs = mapMuscleNameToSlugs(primaryTarget);
    const fallbackGroupSlugs = mapMuscleNameToSlugs(exercise?.muscleGroup || '');

    const primarySlugs = Array.from(
        new Set(primaryCandidateSlugs.length > 0 ? primaryCandidateSlugs : fallbackGroupSlugs)
    );
    const primarySet = new Set(primarySlugs);

    const secondaryLabels = parseSecondaryMuscles(exercise?.secondaryMuscleGroups);
    const secondarySlugs = [];
    const secondarySeen = new Set();

    secondaryLabels.forEach((label) => {
        mapMuscleNameToSlugs(label).forEach((slug) => {
            if (!primarySet.has(slug) && !secondarySeen.has(slug)) {
                secondarySeen.add(slug);
                secondarySlugs.push(slug);
            }
        });
    });

    const isCardio =
        primaryTarget.toLowerCase() === 'cardiovascular system' ||
        (exercise?.muscleGroup || '').toLowerCase() === 'cardio';

    const bodyData = [];

    primarySlugs.forEach((slug) => {
        const isSelected = selectedSlug === slug;
        bodyData.push({
            slug,
            color: isSelected ? '#dc2626' : '#ef4444',
            styles: {
                fill: isSelected ? '#dc2626' : '#ef4444',
                stroke: isDark ? '#fca5a5' : '#991b1b',
                strokeWidth: isSelected ? 2.5 : 1.5
            }
        });
    });

    secondarySlugs.forEach((slug) => {
        const isSelected = selectedSlug === slug;
        bodyData.push({
            slug,
            color: isSelected ? '#ea580c' : '#fb923c',
            styles: {
                fill: isSelected ? '#ea580c' : '#fb923c',
                stroke: isDark ? '#fed7aa' : '#9a3412',
                strokeWidth: isSelected ? 2.2 : 1.1
            }
        });
    });

    if (selectedSlug && !primarySet.has(selectedSlug) && !secondarySeen.has(selectedSlug) && !IGNORED_SLUGS.has(selectedSlug)) {
        bodyData.push({
            slug: selectedSlug,
            color: '#6366f1',
            styles: {
                fill: '#6366f1',
                stroke: isDark ? '#c7d2fe' : '#3730a3',
                strokeWidth: 2
            }
        });
    }

    return {
        bodyData,
        primarySlugs,
        secondarySlugs,
        primaryLabel: primaryTarget || exercise?.muscleGroup || 'General',
        secondaryLabels,
        isCardio
    };
};
