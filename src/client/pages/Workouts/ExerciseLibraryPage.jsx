import React, { useMemo, useState } from 'react';
import { 
    Dumbbell, CheckCircle2, Layers, Cpu, Search, Plus, RotateCw, 
    X, Edit3, MoreVertical, ShieldCheck, Film, ExternalLink, ArrowRight,
    TrendingUp, Activity, Filter, Eye, ChevronRight, Check, RefreshCw,
    Play, Pause, Sparkles, HeartPulse, Shield, Zap, Flame, Award, FileText
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { DataTable, FilterPanel, PageTabs, FormFooter, ActionButtons, ConfirmDialog, formatDateDDMMYYYY } from '@/common';
import { useExerciseLibraryLogic } from './exerciseLibrary.logic';
import { MuscleAnatomyDiagram } from './components/MuscleAnatomyDiagram';
import './exerciseLibrary.css';

const ExerciseThumb = ({ src, alt }) => {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 flex items-center justify-center shrink-0 shadow-2xs text-base">
                🏋️
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0 shadow-2xs bg-white dark:bg-slate-900"
        />
    );
};

/**
 * Enterprise Exercise Library Master Module
 * Pixel-perfect implementation matching the uploaded reference UI:
 * - 3D/Gradient illustrated KPI summary cards (Orange, Emerald, Purple, Blue)
 * - Themed Muscle Group badges with custom icons
 * - Equipment badges with matching iconography
 * - Purple/pink Exercise Type pills
 * - Dot-indicator Active/Inactive status buttons
 * - Quick Eye / Pencil action buttons
 */
export const ExerciseLibraryPage = ({ gym }) => {
    const { isDark } = useTheme();

    const {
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

        // PageTabs Navigation ('list' | 'add' | 'edit')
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
    } = useExerciseLibraryLogic({ gym });

    // Muscle Group Icon & Style Resolver
    const renderMuscleGroupBadge = (group) => {
        const g = (group || '').toLowerCase();
        if (g.includes('chest')) {
            return (
                <span className="muscle-pill muscle-pill-chest">
                    <span className="text-xs">🫀</span>
                    <span>Chest</span>
                </span>
            );
        }
        if (g.includes('back') || g.includes('lat') || g.includes('trap')) {
            return (
                <span className="muscle-pill muscle-pill-back">
                    <span className="text-xs">🛡️</span>
                    <span>Back</span>
                </span>
            );
        }
        if (g.includes('glute')) {
            return (
                <span className="muscle-pill muscle-pill-glutes">
                    <span className="text-xs">🍑</span>
                    <span>Glutes</span>
                </span>
            );
        }
        if (g.includes('tricep')) {
            return (
                <span className="muscle-pill muscle-pill-triceps">
                    <span className="text-xs">🔱</span>
                    <span>Triceps</span>
                </span>
            );
        }
        if (g.includes('forearm')) {
            return (
                <span className="muscle-pill muscle-pill-forearms">
                    <span className="text-xs">✊</span>
                    <span>Forearms</span>
                </span>
            );
        }
        if (g.includes('bicep') || g.includes('arm')) {
            return (
                <span className="muscle-pill muscle-pill-biceps">
                    <span className="text-xs">💪</span>
                    <span>Biceps</span>
                </span>
            );
        }
        if (g.includes('shoulder') || g.includes('neck')) {
            return (
                <span className="muscle-pill muscle-pill-shoulders">
                    <span className="text-xs">🥋</span>
                    <span>Shoulders</span>
                </span>
            );
        }
        if (g.includes('quad') || g.includes('leg') || g.includes('hamstring') || g.includes('calv') || g.includes('adduct') || g.includes('abduct')) {
            return (
                <span className="muscle-pill muscle-pill-legs">
                    <span className="text-xs">🦵</span>
                    <span>{group || 'Legs'}</span>
                </span>
            );
        }
        if (g.includes('core') || g.includes('abs')) {
            return (
                <span className="muscle-pill muscle-pill-core">
                    <span className="text-xs">⚡</span>
                    <span>{group || 'Abs & Core'}</span>
                </span>
            );
        }
        if (g.includes('cardio')) {
            return (
                <span className="muscle-pill muscle-pill-cardio">
                    <Flame className="w-3 h-3" />
                    <span>Cardio</span>
                </span>
            );
        }
        return (
            <span className="muscle-pill muscle-pill-back">
                <Layers className="w-3 h-3" />
                <span>{group || 'General'}</span>
            </span>
        );
    };

    // Equipment Icon Resolver
    const renderEquipmentCell = (equip) => {
        const e = (equip || '').toLowerCase();
        let icon = <Dumbbell className="w-3.5 h-3.5 text-slate-500" />;
        
        if (e.includes('barbell') || e.includes('ez-bar')) {
            icon = <span className="text-slate-600 dark:text-slate-300 font-bold text-xs tracking-tighter">🏋️</span>;
        } else if (e.includes('cable') || e.includes('machine')) {
            icon = <span className="text-slate-600 dark:text-slate-300 font-bold text-xs">🏛️</span>;
        } else if (e.includes('bodyweight') || e.includes('none')) {
            icon = <span className="text-slate-600 dark:text-slate-300 font-bold text-xs">🧘</span>;
        } else if (e.includes('dumbbell') || e.includes('kettlebell')) {
            icon = <span className="text-slate-600 dark:text-slate-300 font-bold text-xs">🦾</span>;
        } else if (e.includes('band')) {
            icon = <span className="text-slate-600 dark:text-slate-300 font-bold text-xs">🎗️</span>;
        }

        return (
            <div className="equipment-badge">
                {icon}
                <span>{equip || 'Bodyweight'}</span>
            </div>
        );
    };

    // Exercise Type Badge
    const renderTypeBadge = (type) => {
        const t = (type || 'Strength').toLowerCase();
        if (t.includes('core')) {
            return (
                <span className="type-pill type-pill-core">
                    <Zap className="w-3 h-3" />
                    <span>Core</span>
                </span>
            );
        }
        if (t.includes('stretch') || t.includes('mobility')) {
            return (
                <span className="type-pill type-pill-mobility">
                    <Sparkles className="w-3 h-3" />
                    <span>{type}</span>
                </span>
            );
        }
        if (t.includes('cardio') || t.includes('warm') || t.includes('plyo')) {
            return (
                <span className="type-pill type-pill-cardio">
                    <Flame className="w-3 h-3" />
                    <span>{type}</span>
                </span>
            );
        }
        return (
            <span className="type-pill">
                <Activity className="w-3 h-3" />
                <span>{type || 'Strength'}</span>
            </span>
        );
    };

    // Difficulty badge class helper
    const getDifficultyClass = (diff) => {
        const d = (diff || '').toLowerCase();
        if (d === 'beginner') return 'difficulty-pill-beginner';
        if (d === 'intermediate') return 'difficulty-pill-intermediate';
        if (d === 'advanced') return 'difficulty-pill-advanced';
        return 'difficulty-pill-intermediate';
    };

    // Columns config for Common DataTable
    const tableColumns = useMemo(() => [
        {
            key: 'actions',
            title: 'Action',
            width: '95px',
            align: 'center',
            render: (row) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <ActionButtons
                        onEdit={() => handleEditClick(row)}
                        onDelete={() => handleDeleteExercise(row)}
                        onView={() => fetchExerciseDetails(row.id)}
                        canEdit={!row.isGlobal}
                        canDelete={!row.isGlobal}
                        canView={true}
                        editTooltip="Edit exercise"
                        deleteTooltip="Delete exercise"
                        viewTooltip="View exercise demo & instructions"
                    />
                </div>
            )
        },
        {
            key: 'exercise',
            title: 'Exercise',
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-3 min-w-0 py-0.5">
                    <ExerciseThumb src={row.imageUrl} alt={row.exerciseName} />
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (row.isGlobal) {
                                        fetchExerciseDetails(row.id);
                                    } else {
                                        handleEditClick(row);
                                    }
                                }}
                                className="font-bold text-xs text-slate-900 dark:text-white truncate block hover:underline text-left cursor-pointer"
                            >
                                {row.exerciseName}
                            </button>
                            {row.isGlobal && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[9px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                                    Library
                                </span>
                            )}
                        </div>
                        {row.exerciseCode && (
                            <span className="text-[10px] text-slate-400 font-mono tracking-wider block">
                                {row.exerciseCode}
                            </span>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'muscleGroup',
            title: 'Muscle group',
            width: '145px',
            sortable: true,
            render: (row) => renderMuscleGroupBadge(row.muscleGroup)
        },
        {
            key: 'equipment',
            title: 'Equipment',
            width: '145px',
            sortable: true,
            render: (row) => renderEquipmentCell(row.equipment)
        },
        {
            key: 'exerciseType',
            title: 'Type',
            width: '115px',
            sortable: true,
            render: (row) => renderTypeBadge(row.exerciseType)
        },
        {
            key: 'difficultyLevel',
            title: 'Difficulty',
            width: '125px',
            sortable: true,
            render: (row) => (
                <span className={`difficulty-pill ${getDifficultyClass(row.difficultyLevel)}`}>
                    {row.difficultyLevel || 'intermediate'}
                </span>
            )
        },
        {
            key: 'status',
            title: 'Status',
            width: '105px',
            sortable: true,
            render: (row) => (
                <button
                    type="button"
                    disabled={Boolean(row.isGlobal)}
                    onClick={(e) => {
                        if (row.isGlobal) return;
                        handleToggleStatus(row, e);
                    }}
                    className={`exercise-status-pill ${row.isActive ? 'active' : 'inactive'} ${row.isGlobal ? 'opacity-85 cursor-default' : ''}`}
                    title={row.isGlobal ? 'Global library exercise' : 'Click to toggle status'}
                >
                    <span className={`w-1.5 h-1.5 rounded-full ${row.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                    <span>{row.isActive ? 'Active' : 'Inactive'}</span>
                </button>
            )
        }
    ], [fetchExerciseDetails, handleEditClick, handleDeleteExercise, handleToggleStatus]);

    // Pagination config
    const paginationConfig = useMemo(() => ({
        currentPage: page,
        totalPages: Math.max(1, pagination.totalPages || 1),
        totalRecords: pagination.total || 0,
        rowsPerPage: limit,
        rowsPerPageOptions: [10, 25, 50, 100],
        onPageChange: (newPage) => setPage(newPage),
        onRowsPerPageChange: (newLimit) => {
            setLimit(Number(newLimit));
            setPage(1);
        }
    }), [page, limit, pagination, setPage, setLimit]);

    const isDrawerVideoImage = Boolean(
        exerciseDetails?.videoUrl &&
        /\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(exerciseDetails.videoUrl)
    );
    const hasDrawerMotionFrames = Boolean(exerciseDetails?.imageUrl && isDrawerVideoImage);
    const activeDrawerImageUrl = hasDrawerMotionFrames && demoFrameIndex === 1
        ? exerciseDetails.videoUrl
        : (exerciseDetails?.imageUrl || (isDrawerVideoImage ? exerciseDetails.videoUrl : null));
    const drawerInstructionSteps = exerciseDetails?.instructions
        ? String(exerciseDetails.instructions)
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    return (
        <div className="exercise-library-container select-none">
            
            {/* ============================================================== */}
            {/* TOP BAR WITH PageTabs                                          */}
            {/* ============================================================== */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200 dark:border-white/10">
                <PageTabs
                    activeTab={pageTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingExercise) {
                                handleCreateClick();
                            } else {
                                setPageTab('form');
                            }
                        } else {
                            handleCancelForm();
                        }
                    }}
                    isEditing={Boolean(editingExercise)}
                    listLabel="All Exercises"
                    addLabel="Add Exercise"
                    editLabel="Edit Exercise"
                    extraTabs={[]}
                    layoutId="exercise-library-tabs"
                />

                {pageTab === 'list' && (
                    <button
                        type="button"
                        onClick={() => fetchExercises(true)}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-xs"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin theme-text' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                )}
            </div>

            {/* ============================================================== */}
            {/* TAB 1: LIST VIEW (MATCHES UPLOADED REFERENCE DESIGN)          */}
            {/* ============================================================== */}
            {pageTab === 'list' && (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-0.5">

                    {/* FILTER PANEL */}
                    <FilterPanel
                        title="Filters"
                        icon={<Filter className="w-3.5 h-3.5 text-orange-500" />}
                        onApply={handleApplyFilters}
                        onReset={handleResetFilters}
                        applyText="Apply"
                        resetText="Reset"
                        gridColsClassName="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
                        compact={true}
                        defaultExpanded={true}
                    >
                        {/* Exercise Name Search */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Exercise name
                            </label>
                            <div className="relative">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={exerciseNameFilter}
                                    onChange={(e) => setExerciseNameFilter(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                                    placeholder="Enter exercise name"
                                    className="h-8 pl-8 pr-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                                />
                            </div>
                        </div>

                        {/* Muscle Group */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Muscle group
                            </label>
                            <select
                                value={selectedMuscleGroup}
                                onChange={(e) => setSelectedMuscleGroup(e.target.value)}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="">All Muscle Groups</option>
                                {(filterOptions.muscleGroups || []).map(mg => {
                                    const val = typeof mg === 'object' ? mg.value : mg;
                                    const lbl = typeof mg === 'object' ? mg.label : mg;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Equipment */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Equipment
                            </label>
                            <select
                                value={selectedEquipment}
                                onChange={(e) => setSelectedEquipment(e.target.value)}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="">All Equipment</option>
                                {(filterOptions.equipment || []).map(eq => {
                                    const val = typeof eq === 'object' ? eq.value : eq;
                                    const lbl = typeof eq === 'object' ? eq.label : eq;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Exercise Type */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Exercise type
                            </label>
                            <select
                                value={selectedExerciseType}
                                onChange={(e) => setSelectedExerciseType(e.target.value)}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="">All Types</option>
                                {(filterOptions.exerciseTypes || []).map(t => {
                                    const val = typeof t === 'object' ? t.value : t;
                                    const lbl = typeof t === 'object' ? t.label : t;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Difficulty */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Difficulty
                            </label>
                            <select
                                value={selectedDifficulty}
                                onChange={(e) => setSelectedDifficulty(e.target.value)}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="">All Levels</option>
                                {(filterOptions.difficultyLevels || []).map(lvl => {
                                    const val = typeof lvl === 'object' ? lvl.value : lvl;
                                    const lbl = typeof lvl === 'object' ? lvl.label : lvl;
                                    return <option key={val} value={val} className="capitalize">{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Status
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="">All Status</option>
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>
                    </FilterPanel>

                    {/* MAIN TABLE & DRAWER WRAPPER */}
                    <div className="flex gap-2.5 items-start relative min-h-0">
                        
                        {/* DATA TABLE */}
                        <div className={`transition-all duration-300 flex-1 min-w-0 ${isDrawerOpen ? 'w-full lg:w-[calc(100%-380px)]' : 'w-full'}`}>
                            <DataTable
                                tableId="exercise-library-table"
                                columns={tableColumns}
                                data={exercises}
                                loading={loading}
                                pagination={paginationConfig}
                                onRowClick={(row) => fetchExerciseDetails(row.id)}
                                emptyMessage="No exercises found matching your search or filters."
                            />
                        </div>

                        {/* RIGHT SIDE DETAILS DRAWER */}
                        {isDrawerOpen && (
                            <div className="w-full lg:w-[360px] shrink-0 bg-white dark:bg-[#141824] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-right-4 duration-200 sticky top-2 z-10 max-h-[84vh]">
                                
                                {/* Drawer Header */}
                                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50/70 dark:bg-white/5">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1 rounded-md bg-orange-500/10 text-orange-500">
                                            <Dumbbell className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            Exercise Details
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={closeDrawer}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Drawer Body */}
                                <div className="p-4 overflow-y-auto space-y-3.5 flex-1 custom-scrollbar">
                                    {drawerLoading ? (
                                        <div className="py-16 text-center space-y-2">
                                            <RotateCw className="w-6 h-6 animate-spin text-orange-500 mx-auto" />
                                            <p className="text-xs text-slate-400 font-medium">Loading details...</p>
                                        </div>
                                    ) : exerciseDetails ? (
                                        <div className="space-y-3.5">
                                            
                                            {/* Animated Start <-> Finish Motion Frame Player */}
                                            <div className="space-y-2">
                                                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 aspect-video bg-white flex items-center justify-center group shadow-xs">
                                                    {activeDrawerImageUrl ? (
                                                        <img
                                                            src={activeDrawerImageUrl}
                                                            alt={exerciseDetails.exerciseName}
                                                            className="w-full h-full object-contain bg-white"
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-2 text-slate-500">
                                                            <Dumbbell className="w-8 h-8 text-slate-600" />
                                                            <span className="text-[11px] font-medium text-slate-400">No demonstration image</span>
                                                        </div>
                                                    )}

                                                    {hasDrawerMotionFrames ? (
                                                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                                                                {demoFrameIndex === 0 ? 'Start Position' : 'Finish / Peak'}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={toggleDemoPlaying}
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-md cursor-pointer transition-colors"
                                                                title={isDemoPlaying ? 'Pause motion preview' : 'Play motion preview'}
                                                            >
                                                                {isDemoPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                                                                <span>{isDemoPlaying ? 'GIF Loop' : 'Paused'}</span>
                                                            </button>
                                                        </div>
                                                    ) : activeDrawerImageUrl && /\.gif(\?.*)?$/i.test(activeDrawerImageUrl) ? (
                                                        <div className="absolute top-2.5 left-2.5">
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/95 text-white shadow-md">
                                                                <Play className="w-2.5 h-2.5" />
                                                                <span>Animated GIF</span>
                                                            </span>
                                                        </div>
                                                    ) : null}

                                                    {/* Top Status Pill on Image */}
                                                    <div className="absolute top-2.5 right-2.5">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-md ${exerciseDetails.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'}`}>
                                                            {exerciseDetails.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Selectable Step 1 & Step 2 Frames */}
                                                {hasDrawerMotionFrames && (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setDemoFrameIndex(0)}
                                                            className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                                                                demoFrameIndex === 0
                                                                    ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-500/10'
                                                                    : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                                                            }`}
                                                        >
                                                            <img
                                                                src={exerciseDetails.imageUrl}
                                                                alt="Start frame"
                                                                className="w-10 h-8 rounded object-cover shrink-0 bg-white"
                                                            />
                                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                                                                1. Start Frame
                                                            </span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDemoFrameIndex(1)}
                                                            className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                                                                demoFrameIndex === 1
                                                                    ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-500/10'
                                                                    : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                                                            }`}
                                                        >
                                                            <img
                                                                src={exerciseDetails.videoUrl}
                                                                alt="Finish frame"
                                                                className="w-10 h-8 rounded object-cover shrink-0 bg-white"
                                                            />
                                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                                                                2. Peak Frame
                                                            </span>
                                                        </button>
                                                    </div>
                                                )}

                                                {exerciseDetails.videoUrl && !isDrawerVideoImage && (
                                                    <a
                                                        href={exerciseDetails.videoUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold theme-text hover:underline"
                                                    >
                                                        <Film className="w-3.5 h-3.5" />
                                                        <span>Watch Demo Video</span>
                                                        <ExternalLink className="w-3 h-3" />
                                                    </a>
                                                )}
                                            </div>

                                            {/* Name & Code */}
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                                        {exerciseDetails.exerciseName}
                                                    </h3>
                                                    {exerciseDetails.isGlobal && (
                                                        <span className="theme-badge px-2 py-0.5 rounded-full text-[10px] font-bold">
                                                            Global Library
                                                        </span>
                                                    )}
                                                </div>
                                                {exerciseDetails.exerciseCode && (
                                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400 inline-block mt-1 font-semibold">
                                                        {exerciseDetails.exerciseCode}
                                                    </span>
                                                )}
                                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                                                    {exerciseDetails.description || 'No detailed description provided.'}
                                                </p>
                                            </div>

                                            {/* Interactive Muscle Anatomy Diagram */}
                                            <MuscleAnatomyDiagram
                                                exercise={exerciseDetails}
                                                isDark={isDark}
                                                activeMuscleFilter={selectedMuscleGroup}
                                                onFilterMuscleGroup={(muscleGroup) => {
                                                    if (muscleGroup && selectedMuscleGroup !== muscleGroup) {
                                                        handleQuickMuscleSelect(muscleGroup);
                                                    }
                                                }}
                                            />

                                            {/* Key Specifications Grid */}
                                            <div className="space-y-2.5 py-3 border-y border-slate-200 dark:border-white/10 text-xs">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                                        <Layers className="w-3.5 h-3.5 text-purple-500" />
                                                        Muscle Group
                                                    </span>
                                                    <div>
                                                        {renderMuscleGroupBadge(exerciseDetails.muscleGroup)}
                                                    </div>
                                                </div>

                                                {exerciseDetails.secondaryMuscleGroups && (
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-slate-500 dark:text-slate-400 font-medium">Secondary</span>
                                                        <span className="font-medium text-slate-600 dark:text-slate-400 text-right">
                                                            {Array.isArray(exerciseDetails.secondaryMuscleGroups) 
                                                                ? exerciseDetails.secondaryMuscleGroups.join(', ') 
                                                                : exerciseDetails.secondaryMuscleGroups}
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                                        <Cpu className="w-3.5 h-3.5 text-amber-500" />
                                                        Equipment
                                                    </span>
                                                    <div>
                                                        {renderEquipmentCell(exerciseDetails.equipment)}
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                                        <Activity className="w-3.5 h-3.5 text-blue-500" />
                                                        Exercise Type
                                                    </span>
                                                    <div>
                                                        {renderTypeBadge(exerciseDetails.exerciseType)}
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                                        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                                                        Difficulty Level
                                                    </span>
                                                    <span className={`difficulty-pill ${getDifficultyClass(exerciseDetails.difficultyLevel)}`}>
                                                        {exerciseDetails.difficultyLevel || 'intermediate'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Execution Notes */}
                                            {drawerInstructionSteps.length > 0 && (
                                                <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl text-xs space-y-1.5">
                                                    <span className="font-bold text-amber-700 dark:text-amber-400 block">
                                                        Execution Instructions
                                                    </span>
                                                    <div className="space-y-1.5">
                                                        {drawerInstructionSteps.map((line, i) => (
                                                            <p key={i} className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                                                {line}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Bottom Drawer Action */}
                                            {!exerciseDetails.isGlobal && (
                                                <div className="pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditClick(exerciseDetails)}
                                                        className="w-full py-2.5 px-3 rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                        <span>Edit Exercise</span>
                                                    </button>
                                                </div>
                                            )}

                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: ADD / EDIT EXERCISE FORM VIEW                           */}
            {/* ============================================================== */}
            {(pageTab === 'add' || pageTab === 'edit' || pageTab === 'form') && (
                <form onSubmit={handleSaveExercise} className="flex-1 min-h-0 flex flex-col animate-in fade-in duration-200" autoComplete="off">
                    
                    {/* Main Form Container */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            
                            {/* Form Header Banner */}
                            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-white/10">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                                            <Dumbbell className="w-4 h-4" />
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                            {editingExercise ? 'Edit Exercise Details' : 'Create New Exercise'}
                                        </h3>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 pl-7">
                                        Configure exercise targeting, mechanics, and coaching instructions
                                    </p>
                                </div>

                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${formData.isActive ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-slate-200 text-slate-600 border-slate-300 dark:bg-white/5 dark:text-slate-400 dark:border-white/10'}`}>
                                    {formData.isActive ? 'Status: Active' : 'Status: Inactive'}
                                </span>
                            </div>

                            {/* Section 1: Basic Identifiers */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                    <ShieldCheck className="w-3.5 h-3.5 text-orange-500" />
                                    <span>Basic Information</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                    
                                    {/* 1. Exercise Name */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Exercise Name<span className="text-rose-500 ml-0.5">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Incline Dumbbell Press"
                                            value={formData.exerciseName}
                                            onChange={(e) => setFormData({ ...formData, exerciseName: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        />
                                    </div>

                                    {/* 2. Exercise Code */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Exercise Code
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. INCL-DB-PRESS"
                                            value={formData.exerciseCode}
                                            onChange={(e) => setFormData({ ...formData, exerciseCode: e.target.value.toUpperCase() })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-mono"
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Section 2: Muscle & Movement Profile */}
                            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                    <Flame className="w-3.5 h-3.5 text-purple-500" />
                                    <span>Targeting & Mechanics</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                    
                                    {/* Primary Muscle Group */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Primary Muscle Group<span className="text-rose-500 ml-0.5">*</span>
                                        </label>
                                        <select
                                            value={formData.muscleGroup}
                                            onChange={(e) => setFormData({ ...formData, muscleGroup: e.target.value })}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        >
                                            <option value="">Select Muscle Group</option>
                                            {(filterOptions.muscleGroups || []).map(mg => {
                                                const val = typeof mg === 'object' ? mg.value : mg;
                                                const lbl = typeof mg === 'object' ? mg.label : mg;
                                                return <option key={val} value={val}>{lbl}</option>;
                                            })}
                                        </select>
                                    </div>

                                    {/* Secondary Muscle Groups */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Secondary Muscles
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Triceps, Front Deltoids"
                                            value={formData.secondaryMuscleGroups}
                                            onChange={(e) => setFormData({ ...formData, secondaryMuscleGroups: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        />
                                    </div>

                                    {/* Equipment */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Required Equipment<span className="text-rose-500 ml-0.5">*</span>
                                        </label>
                                        <select
                                            value={formData.equipment}
                                            onChange={(e) => setFormData({ ...formData, equipment: e.target.value })}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        >
                                            <option value="">Select Equipment</option>
                                            {(filterOptions.equipment || []).map(eq => {
                                                const val = typeof eq === 'object' ? eq.value : eq;
                                                const lbl = typeof eq === 'object' ? eq.label : eq;
                                                return <option key={val} value={val}>{lbl}</option>;
                                            })}
                                        </select>
                                    </div>

                                    {/* Exercise Type */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Exercise Type<span className="text-rose-500 ml-0.5">*</span>
                                        </label>
                                        <select
                                            value={formData.exerciseType}
                                            onChange={(e) => setFormData({ ...formData, exerciseType: e.target.value })}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        >
                                            <option value="">Select Exercise Type</option>
                                            {(filterOptions.exerciseTypes || []).map(t => {
                                                const val = typeof t === 'object' ? t.value : t;
                                                const lbl = typeof t === 'object' ? t.label : t;
                                                return <option key={val} value={val}>{lbl}</option>;
                                            })}
                                        </select>
                                    </div>

                                    {/* Difficulty Level */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Difficulty Level<span className="text-rose-500 ml-0.5">*</span>
                                        </label>
                                        <select
                                            value={formData.difficultyLevel}
                                            onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium capitalize"
                                        >
                                            {(filterOptions.difficultyLevels || []).map(lvl => {
                                                const val = typeof lvl === 'object' ? lvl.value : lvl;
                                                const lbl = typeof lvl === 'object' ? lvl.label : lvl;
                                                return <option key={val} value={val} className="capitalize">{lbl}</option>;
                                            })}
                                        </select>
                                    </div>

                                    {/* Photo / Media URL */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Banner / Photo URL
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="https://... or /files/..."
                                            value={formData.imageUrl}
                                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Section 3: Descriptions & Instructions */}
                            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Descriptions & Coaching Notes</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                    
                                    {/* Description */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Exercise Summary
                                        </label>
                                        <textarea
                                            rows={3}
                                            placeholder="Brief overview of the movement..."
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium resize-none"
                                        />
                                    </div>

                                    {/* Instructions */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Step-by-Step Execution Guide
                                        </label>
                                        <textarea
                                            rows={3}
                                            placeholder="1. Position setup&#10;2. Grip and bar path&#10;3. Controlled execution..."
                                            value={formData.instructions}
                                            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#161a26] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium resize-none"
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Section 4: Status Toggle */}
                            <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                                    <span className="ml-2.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                                        Active in Exercise Catalog
                                    </span>
                                </label>
                                <span className="text-[11px] text-slate-400">
                                    Inactive exercises remain hidden when designing new workout templates
                                </span>
                            </div>

                        </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <FormFooter
                        onSubmit={handleSaveExercise}
                        onCancel={handleCancelForm}
                        isSubmitting={formSubmitting}
                        isEdit={Boolean(editingExercise)}
                        saveLabel="Save Exercise"
                        updateLabel="Update Exercise"
                        createdInfo={editingExercise?.createdAt ? { at: formatDateDDMMYYYY(editingExercise.createdAt) } : undefined}
                        updatedInfo={editingExercise?.updatedAt ? { at: formatDateDDMMYYYY(editingExercise.updatedAt) } : undefined}
                    />
                </form>
            )}

            {/* Common Delete Confirmation Dialog (Matching User Master) */}
            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                title="Delete Exercise"
                message={`Are you sure you want to permanently delete exercise "${deleteModal.exerciseName}"? This action cannot be undone.`}
                confirmText={isDeleting ? 'Deleting...' : 'Delete Exercise'}
                cancelText="Cancel"
                type="danger"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteModal({ isOpen: false, exerciseId: null, exerciseName: '' })}
            />

        </div>
    );
};

export default ExerciseLibraryPage;
