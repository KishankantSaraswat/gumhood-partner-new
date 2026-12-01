import React, { useEffect, useMemo, useState } from 'react';
import Body from 'react-muscle-highlighter';
import { HeartPulse, Filter, Check, X } from 'lucide-react';
import {
    ANATOMY_SLUG_META,
    IGNORED_SLUGS,
    buildMuscleAnatomyData
} from '../utils/muscleAnatomyMap';

/**
 * Interactive Front & Back anatomical muscle diagram for the Exercise Details drawer.
 * Highlights primary muscles in red and secondary muscles in warm orange,
 * with male/female silhouette toggle and tap-to-inspect + one-click muscle filter.
 */
export const MuscleAnatomyDiagram = ({
    exercise,
    isDark = false,
    activeMuscleFilter = '',
    onFilterMuscleGroup
}) => {
    const [gender, setGender] = useState('male');
    const [selectedSlug, setSelectedSlug] = useState(null);

    useEffect(() => {
        setSelectedSlug(null);
    }, [exercise?.id]);

    const {
        bodyData,
        primarySlugs,
        secondarySlugs,
        primaryLabel,
        isCardio
    } = useMemo(
        () => buildMuscleAnatomyData(exercise, selectedSlug, isDark),
        [exercise, selectedSlug, isDark]
    );

    const handleBodyPartPress = (part) => {
        const slug = part?.slug;
        if (!slug || IGNORED_SLUGS.has(slug)) return;
        setSelectedSlug((prev) => (prev === slug ? null : slug));
    };

    const selectedMeta = selectedSlug ? ANATOMY_SLUG_META[selectedSlug] : null;
    const selectedRole = useMemo(() => {
        if (!selectedSlug) return null;
        if (primarySlugs.includes(selectedSlug)) return 'primary';
        if (secondarySlugs.includes(selectedSlug)) return 'secondary';
        return 'unworked';
    }, [selectedSlug, primarySlugs, secondarySlugs]);

    const defaultFill = isDark ? '#334155' : '#cbd5e1';
    const defaultStroke = isDark ? '#0f172a' : '#f8fafc';
    const outlineBorder = isDark ? '#475569' : '#94a3b8';

    const isSelectedGroupAlreadyFiltered = Boolean(
        selectedMeta?.muscleGroup && activeMuscleFilter === selectedMeta.muscleGroup
    );

    if (!exercise) return null;

    return (
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] p-3 space-y-2.5">
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                    <div className="p-1 rounded-md bg-red-500/10 text-red-500 shrink-0">
                        <HeartPulse className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        Muscle Anatomy
                    </span>
                    {isCardio && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                            Cardio
                        </span>
                    )}
                </div>

                {/* Gender Toggle */}
                <div
                    className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f131d] p-0.5 shrink-0"
                    role="group"
                    aria-label="Anatomy silhouette model"
                >
                    <button
                        type="button"
                        onClick={() => setGender('male')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                            gender === 'male'
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                    >
                        Male
                    </button>
                    <button
                        type="button"
                        onClick={() => setGender('female')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                            gender === 'female'
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                        }`}
                    >
                        Female
                    </button>
                </div>
            </div>

            {/* Dual Front & Back Anatomical Views */}
            <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0f131d] py-2 px-1.5 flex flex-col items-center">
                    <div className="muscle-anatomy-svg-box w-full">
                        <Body
                            data={bodyData}
                            side="front"
                            gender={gender}
                            scale={0.58}
                            defaultFill={defaultFill}
                            defaultStroke={defaultStroke}
                            defaultStrokeWidth={1}
                            border={outlineBorder}
                            onBodyPartPress={handleBodyPartPress}
                        />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                        Front View
                    </span>
                </div>

                <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0f131d] py-2 px-1.5 flex flex-col items-center">
                    <div className="muscle-anatomy-svg-box w-full">
                        <Body
                            data={bodyData}
                            side="back"
                            gender={gender}
                            scale={0.58}
                            defaultFill={defaultFill}
                            defaultStroke={defaultStroke}
                            defaultStrokeWidth={1}
                            border={outlineBorder}
                            onBodyPartPress={handleBodyPartPress}
                        />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                        Back View
                    </span>
                </div>
            </div>

            {/* Color Legend */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                    <span>Primary: {primaryLabel}</span>
                </div>
                {secondarySlugs.length > 0 && (
                    <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shrink-0" />
                        <span>Secondary</span>
                    </div>
                )}
            </div>

            {/* Interactive Selection & Quick Filter Strip */}
            {selectedMeta ? (
                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f131d] px-2.5 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                                {selectedMeta.label}
                            </span>
                            {selectedRole === 'primary' && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-500/15 text-red-600 dark:text-red-400">
                                    Primary Target
                                </span>
                            )}
                            {selectedRole === 'secondary' && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                                    Secondary
                                </span>
                            )}
                            {selectedRole === 'unworked' && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                                    Not Targeted
                                </span>
                            )}
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {selectedMeta.region} • Group: {selectedMeta.muscleGroup}
                        </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                        {onFilterMuscleGroup && selectedMeta.muscleGroup && (
                            <button
                                type="button"
                                onClick={() => onFilterMuscleGroup(selectedMeta.muscleGroup)}
                                disabled={isSelectedGroupAlreadyFiltered}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition-colors ${
                                    isSelectedGroupAlreadyFiltered
                                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default'
                                        : 'bg-red-500 hover:bg-red-600 text-white cursor-pointer'
                                }`}
                            >
                                {isSelectedGroupAlreadyFiltered ? (
                                    <>
                                        <Check className="w-2.5 h-2.5" />
                                        <span>Filtered</span>
                                    </>
                                ) : (
                                    <>
                                        <Filter className="w-2.5 h-2.5" />
                                        <span>Filter {selectedMeta.muscleGroup}</span>
                                    </>
                                )}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setSelectedSlug(null)}
                            aria-label="Clear selected muscle"
                            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            ) : (
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Tap any muscle on the diagram to inspect or filter exercises.
                </p>
            )}
        </div>
    );
};
