import React, { useMemo } from 'react';
import { 
    Calendar, Flame, Users, Sparkles, Plus, Search, RotateCw, Filter, 
    Clock, CheckCircle2, ChevronRight, X, UserPlus, Dumbbell, 
    Layers, Award, Activity, Target, Shield, Check, FileText, Save
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { DataTable, FilterPanel, PageTabs, FormFooter, ActionButtons, ConfirmDialog } from '@/common';
import { useWorkoutPlansLogic } from './workoutPlans.logic';
import { WorkoutBuilderSection } from './WorkoutBuilderSection';
import { AssignWorkoutModal } from './AssignWorkoutModal';
import './workoutPlans.css';

/**
 * Enterprise Workout Plans / Templates Master Module
 * Identical layout to Exercise Library:
 * - 4 Top KPI Cards (Total Plans, Active Plans, Members Assigned, Popular Plan)
 * - 6-Column Filter Panel (Search, Goal, Level, Duration, Status)
 * - Quick Filter Tabs (All, Active, Inactive, Beginner, Intermediate, Advanced)
 * - Common DataTable with S.No -> ActionButtons (Edit, Delete, View) fixed
 * - Right Drawer with Overview, Workout Days, and Assigned Members
 * - Create / Edit Tabbed Form with atomic day & exercise builders
 * - Assign Plan to Member Modal Dialog
 */
export const WorkoutPlansPage = ({ gym }) => {
    const { isDark } = useTheme();

    const {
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

        // Table & Tabs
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

        // Assign Modal
        isAssignModalOpen,
        assignTargetWorkout,
        assignForm,
        setAssignForm,
        isAssigning,
        handleOpenAssignModal,
        handleCloseAssignModal,
        handleConfirmAssign
    } = useWorkoutPlansLogic({ gym });

    // Level Badge styling helper
    const getLevelBadgeClass = (level) => {
        const l = (level || '').toLowerCase();
        if (l === 'beginner') return 'level-pill-beginner';
        if (l === 'intermediate') return 'level-pill-intermediate';
        if (l === 'advanced') return 'level-pill-advanced';
        return 'level-pill-intermediate';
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
                        onDelete={() => handleDeleteWorkout(row)}
                        onView={() => fetchWorkoutDetails(row.id)}
                        canView={true}
                        editTooltip="Edit plan"
                        deleteTooltip="Delete plan"
                        viewTooltip="View plan details"
                    />
                </div>
            )
        },
        {
            key: 'workoutName',
            title: 'Workout plan',
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-3 min-w-0 py-1">
                    {row.imageUrl ? (
                        <img 
                            src={row.imageUrl} 
                            alt={row.workoutName} 
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0 shadow-2xs" 
                        />
                    ) : (
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 flex items-center justify-center shrink-0 shadow-2xs text-base">
                            📋
                        </div>
                    )}
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={() => handleEditClick(row)}
                            className="font-bold text-xs text-slate-900 dark:text-white truncate block hover:underline text-left cursor-pointer"
                        >
                            {row.workoutName}
                        </button>
                        {row.workoutCode && (
                            <span className="text-[10px] text-slate-400 font-mono tracking-wider block">
                                {row.workoutCode}
                            </span>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'workoutGoal',
            title: 'Goal',
            width: '140px',
            sortable: true,
            render: (row) => (
                <span className="goal-pill">
                    <Target className="w-3 h-3" />
                    <span>{row.workoutGoal || 'General Fitness'}</span>
                </span>
            )
        },
        {
            key: 'fitnessLevel',
            title: 'Level',
            width: '125px',
            sortable: true,
            render: (row) => (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-block capitalize ${getLevelBadgeClass(row.fitnessLevel)}`}>
                    {row.fitnessLevel || 'beginner'}
                </span>
            )
        },
        {
            key: 'durationDays',
            title: 'Duration',
            width: '110px',
            sortable: true,
            render: (row) => (
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{row.durationDays} Days</span>
                </span>
            )
        },
        {
            key: 'assignedMembersCount',
            title: 'Assigned',
            width: '120px',
            sortable: true,
            render: (row) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleOpenAssignModal(row);
                    }}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-orange-50 dark:bg-white/5 dark:hover:bg-orange-500/10 text-slate-700 hover:text-orange-600 dark:text-slate-300 transition-colors text-xs font-bold cursor-pointer"
                    title="Click to assign members"
                >
                    <Users className="w-3 h-3" />
                    <span>{row.assignedMembersCount || 0} members</span>
                </button>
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
                    onClick={(e) => handleToggleStatus(row, e)}
                    className={`workout-status-pill ${row.isActive ? 'active' : 'inactive'}`}
                    title="Click to toggle status"
                >
                    <span className={`w-1.5 h-1.5 rounded-full ${row.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <span>{row.isActive ? 'Active' : 'Inactive'}</span>
                </button>
            )
        }
    ], [fetchWorkoutDetails, handleEditClick, handleDeleteWorkout, handleToggleStatus, handleOpenAssignModal]);

    // DataTable Pagination Config
    const dataTablePagination = useMemo(() => ({
        currentPage: page,
        rowsPerPage: limit,
        totalRecords: pagination.total,
        totalPages: pagination.totalPages,
        onPageChange: (newPage) => setPage(newPage),
        onRowsPerPageChange: (newLimit) => {
            setLimit(newLimit);
            setPage(1);
        }
    }), [page, limit, pagination, setPage, setLimit]);

    return (
        <div className="workout-plans-container select-none">
            
            {/* Top PageTabs Navigation Header */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-slate-200 dark:border-white/10">
                <PageTabs
                    tabs={[
                        { id: 'list', label: 'Workout Plans' },
                        { id: 'add', label: pageTab === 'edit' ? 'Edit Workout Plan' : 'Add Workout Plan' }
                    ]}
                    activeTab={pageTab === 'list' ? 'list' : 'add'}
                    onTabChange={(tabId) => {
                        if (tabId === 'list') handleCancelForm();
                        else if (tabId === 'add' && pageTab === 'list') handleCreateClick();
                    }}
                />

                {pageTab === 'list' && (
                    <button
                        type="button"
                        onClick={handleCreateClick}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-linear-to-r from-orange-500 to-amber-500 rounded-lg shadow-xs hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add plan</span>
                    </button>
                )}
            </div>

            {/* ============================================================== */}
            {/* TAB 1: LIST VIEW                                               */}
            {/* ============================================================== */}
            {pageTab === 'list' && (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-4 pr-1 pb-4">
                    
                    {/* 1. TOP FILTER PANEL (6 COLUMNS) */}
                    <FilterPanel
                        title="Filters"
                        icon={<Filter className="w-3.5 h-3.5" />}
                        onApply={handleApplyFilters}
                        onReset={handleResetFilters}
                        applyText="Apply"
                        resetText="Reset"
                        gridColsClassName="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
                        defaultExpanded={true}
                    >
                        {/* Search Input */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Workout plan
                            </label>
                            <div className="relative">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchFilter}
                                    onChange={(e) => setSearchFilter(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                                    placeholder="Search by name or code..."
                                    className="h-8 pl-8 pr-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                />
                            </div>
                        </div>

                        {/* Goal Dropdown */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Goal
                            </label>
                            <select
                                value={selectedGoal}
                                onChange={(e) => setSelectedGoal(e.target.value)}
                                className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                <option value="">All goals</option>
                                {(filterOptions.goals || []).map(g => {
                                    const val = typeof g === 'object' ? g.value : g;
                                    const lbl = typeof g === 'object' ? g.label : g;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Level Dropdown */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Level
                            </label>
                            <select
                                value={selectedLevel}
                                onChange={(e) => setSelectedLevel(e.target.value)}
                                className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer capitalize"
                            >
                                <option value="">All levels</option>
                                {(filterOptions.levels || []).map(lvl => {
                                    const val = typeof lvl === 'object' ? lvl.value : lvl;
                                    const lbl = typeof lvl === 'object' ? lvl.label : lvl;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Duration Dropdown */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Duration
                            </label>
                            <select
                                value={selectedDuration}
                                onChange={(e) => setSelectedDuration(e.target.value)}
                                className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                <option value="">All durations</option>
                                {(filterOptions.durations || []).map(d => {
                                    const val = typeof d === 'object' ? d.value : d;
                                    const lbl = typeof d === 'object' ? d.label : `${d} Days`;
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>

                        {/* Status Dropdown */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Status
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="h-8 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                <option value="">All status</option>
                                {(filterOptions.statuses || [
                                    { label: "Active", value: "true" },
                                    { label: "Inactive", value: "false" }
                                ]).map(st => {
                                    const val = String(typeof st === 'object' ? st.value : st);
                                    const lbl = typeof st === 'object' ? st.label : (st ? 'Active' : 'Inactive');
                                    return <option key={val} value={val}>{lbl}</option>;
                                })}
                            </select>
                        </div>
                    </FilterPanel>

                    {/* 2. 4 TOP KPI STATS SUMMARY CARDS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {/* KPI 1: Total Plans */}
                        <div className="workout-kpi-card">
                            <div className="flex items-center gap-3">
                                <div className="workout-kpi-icon-wrapper bg-amber-50 dark:bg-amber-500/15 text-amber-500">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        Total workout plans
                                    </span>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                        {kpiStats.totalPlans}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-end gap-1 h-6 text-amber-500/80">
                                <div className="w-1 bg-current rounded-full h-[40%]" />
                                <div className="w-1 bg-current rounded-full h-[70%]" />
                                <div className="w-1 bg-current rounded-full h-[55%]" />
                                <div className="w-1 bg-current rounded-full h-[90%]" />
                                <div className="w-1 bg-current rounded-full h-[100%]" />
                            </div>
                        </div>

                        {/* KPI 2: Active Plans */}
                        <div className="workout-kpi-card">
                            <div className="flex items-center gap-3">
                                <div className="workout-kpi-icon-wrapper bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500">
                                    <CheckCircle2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        Active plans
                                    </span>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                        {kpiStats.activePlans}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-end gap-1 h-6 text-emerald-500/80">
                                <div className="w-1 bg-current rounded-full h-[30%]" />
                                <div className="w-1 bg-current rounded-full h-[60%]" />
                                <div className="w-1 bg-current rounded-full h-[75%]" />
                                <div className="w-1 bg-current rounded-full h-[85%]" />
                                <div className="w-1 bg-current rounded-full h-[100%]" />
                            </div>
                        </div>

                        {/* KPI 3: Members Assigned */}
                        <div className="workout-kpi-card">
                            <div className="flex items-center gap-3">
                                <div className="workout-kpi-icon-wrapper bg-purple-50 dark:bg-purple-500/15 text-purple-500">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        Members assigned
                                    </span>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                        {kpiStats.membersAssigned}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-end gap-1 h-6 text-purple-500/80">
                                <div className="w-1 bg-current rounded-full h-[50%]" />
                                <div className="w-1 bg-current rounded-full h-[40%]" />
                                <div className="w-1 bg-current rounded-full h-[80%]" />
                                <div className="w-1 bg-current rounded-full h-[65%]" />
                                <div className="w-1 bg-current rounded-full h-[95%]" />
                            </div>
                        </div>

                        {/* KPI 4: Popular Plan */}
                        <div className="workout-kpi-card">
                            <div className="flex items-center gap-3">
                                <div className="workout-kpi-icon-wrapper bg-blue-50 dark:bg-blue-500/15 text-blue-500">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        Popular plan
                                    </span>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate max-w-[150px]">
                                        {kpiStats.popularPlanName}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-end gap-1 h-6 text-blue-500/80">
                                <div className="w-1 bg-current rounded-full h-[45%]" />
                                <div className="w-1 bg-current rounded-full h-[70%]" />
                                <div className="w-1 bg-current rounded-full h-[60%]" />
                                <div className="w-1 bg-current rounded-full h-[85%]" />
                                <div className="w-1 bg-current rounded-full h-[100%]" />
                            </div>
                        </div>
                    </div>

                    {/* 3. QUICK TABS & MAIN TABLE & RIGHT DRAWER */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                        
                        {/* Left / Main Table */}
                        <div className={`${isDrawerOpen ? 'lg:col-span-8' : 'lg:col-span-12'} transition-all duration-300 flex flex-col min-h-0`}>
                            
                            {/* Quick Filter Tabs */}
                            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10 mb-2">
                                <div className="flex flex-wrap items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('all')}
                                        className={`workout-tab-pill ${activeTab === 'all' ? 'active' : 'inactive'}`}
                                    >
                                        <span>All workouts</span>
                                        <span className="opacity-75 font-mono">({pagination.total})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('active')}
                                        className={`workout-tab-pill ${activeTab === 'active' ? 'active' : 'inactive'}`}
                                    >
                                        <span>Active</span>
                                        <span className="opacity-75 font-mono">({pagination.activeCount})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('inactive')}
                                        className={`workout-tab-pill ${activeTab === 'inactive' ? 'active' : 'inactive'}`}
                                    >
                                        <span>Inactive</span>
                                        <span className="opacity-75 font-mono">({pagination.inactiveCount})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('beginner')}
                                        className={`workout-tab-pill ${activeTab === 'beginner' ? 'active' : 'inactive'}`}
                                    >
                                        <span>Beginner</span>
                                        <span className="opacity-75 font-mono">({pagination.beginnerCount})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('intermediate')}
                                        className={`workout-tab-pill ${activeTab === 'intermediate' ? 'active' : 'inactive'}`}
                                    >
                                        <span>Intermediate</span>
                                        <span className="opacity-75 font-mono">({pagination.intermediateCount})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('advanced')}
                                        className={`workout-tab-pill ${activeTab === 'advanced' ? 'active' : 'inactive'}`}
                                    >
                                        <span>Advanced</span>
                                        <span className="opacity-75 font-mono">({pagination.advancedCount})</span>
                                    </button>
                                </div>
                            </div>

                            <DataTable
                                tableId="workout-templates-table"
                                columns={tableColumns}
                                data={workouts}
                                loading={loading}
                                showSno={true}
                                snoTitle="S.no"
                                pagination={dataTablePagination}
                                onRowClick={(row) => fetchWorkoutDetails(row.id)}
                                rowClassName={(row) => selectedWorkoutId === row.id ? 'bg-orange-50/60 dark:bg-orange-500/10' : ''}
                                toolbarExtra={
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => fetchWorkouts(true)}
                                            className="p-1 rounded-lg bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-slate-50 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                                            title="Refresh"
                                        >
                                            <RotateCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                                        </button>
                                    </div>
                                }
                            />
                        </div>

                        {/* Right Details Drawer */}
                        {isDrawerOpen && (
                            <div className="lg:col-span-4 min-w-0">
                                <div className="workout-drawer-card sticky top-3 overflow-hidden">
                                    
                                    {/* Drawer Header */}
                                    <div className="p-3.5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                            Workout plan details
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={closeDrawer}
                                            className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    {/* Drawer Sub-Tabs */}
                                    <div className="flex items-center border-b border-slate-100 dark:border-white/5 px-3 pt-2 text-xs font-semibold gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setDrawerActiveTab('overview')}
                                            className={`pb-2 border-b-2 transition-colors cursor-pointer ${drawerActiveTab === 'overview' ? 'border-orange-500 text-orange-500 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                                        >
                                            Overview
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDrawerActiveTab('days')}
                                            className={`pb-2 border-b-2 transition-colors cursor-pointer ${drawerActiveTab === 'days' ? 'border-orange-500 text-orange-500 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                                        >
                                            Workout days ({workoutDetails?.schedules?.length || 0})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDrawerActiveTab('assigned')}
                                            className={`pb-2 border-b-2 transition-colors cursor-pointer ${drawerActiveTab === 'assigned' ? 'border-orange-500 text-orange-500 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                                        >
                                            Assigned ({workoutDetails?.assignedMembersCount || 0})
                                        </button>
                                    </div>

                                    {drawerLoading ? (
                                        <div className="py-20 flex flex-col items-center justify-center gap-2">
                                            <RotateCw className="w-6 h-6 animate-spin text-amber-500" />
                                            <span className="text-xs font-medium text-slate-400">Loading plan details...</span>
                                        </div>
                                    ) : workoutDetails ? (
                                        <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto">
                                            
                                            {/* TAB 1: OVERVIEW */}
                                            {drawerActiveTab === 'overview' && (
                                                <>
                                                    <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 aspect-video bg-slate-900">
                                                        {workoutDetails.imageUrl ? (
                                                            <img 
                                                                src={workoutDetails.imageUrl} 
                                                                alt={workoutDetails.workoutName} 
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-600">
                                                                <Calendar className="w-12 h-12" />
                                                            </div>
                                                        )}
                                                        <div className="absolute top-2.5 right-2.5">
                                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${workoutDetails.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'}`}>
                                                                {workoutDetails.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                                                            {workoutDetails.workoutName}
                                                        </h4>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                                            {workoutDetails.description || 'No description provided.'}
                                                        </p>
                                                    </div>

                                                    {/* Key Specs */}
                                                    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl space-y-2 text-xs">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-slate-400 font-medium">Primary goal</span>
                                                            <span className="font-bold text-slate-800 dark:text-slate-200">{workoutDetails.workoutGoal}</span>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-slate-400 font-medium">Fitness level</span>
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${getLevelBadgeClass(workoutDetails.fitnessLevel)}`}>
                                                                {workoutDetails.fitnessLevel}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-slate-400 font-medium">Duration</span>
                                                            <span className="font-bold text-slate-800 dark:text-slate-200">{workoutDetails.durationDays} Days / Week</span>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-slate-400 font-medium">Estimated time</span>
                                                            <span className="font-bold text-slate-800 dark:text-slate-200">{workoutDetails.estimatedMinutes || 45} mins / session</span>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-slate-400 font-medium">Assigned members</span>
                                                            <span className="font-bold text-orange-600 dark:text-orange-400">{workoutDetails.assignedMembersCount || 0}</span>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* TAB 2: WORKOUT DAYS & EXERCISES */}
                                            {drawerActiveTab === 'days' && (
                                                <div className="space-y-3">
                                                    {(workoutDetails.schedules || []).map((sch) => (
                                                        <div key={sch.id || sch.dayNumber} className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-bold text-xs text-slate-900 dark:text-white">
                                                                    Day {sch.dayNumber}: {sch.dayName}
                                                                </span>
                                                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${sch.dayType === 'rest' ? 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' : 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400'}`}>
                                                                    {sch.dayType === 'rest' ? 'Rest Day' : `${sch.estimatedMinutes || 45} min`}
                                                                </span>
                                                            </div>
                                                            {sch.exercises && sch.exercises.length > 0 ? (
                                                                <div className="space-y-1.5 pt-1">
                                                                    {sch.exercises.map((ex, idx) => (
                                                                        <div key={ex.id || idx} className="flex items-center justify-between text-[11px] p-1.5 rounded bg-white dark:bg-black/20 border border-slate-100 dark:border-white/5">
                                                                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{ex.exerciseName}</span>
                                                                            <span className="text-slate-400 font-mono text-[10px] shrink-0">
                                                                                {ex.defaultSets} sets × {ex.defaultReps} reps {ex.defaultWeight ? `(${ex.defaultWeight}${ex.weightUnit || 'kg'})` : ''}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : sch.dayType === 'rest' ? (
                                                                <p className="text-[11px] text-slate-400 italic">Full muscle recovery & hydration.</p>
                                                            ) : (
                                                                <p className="text-[11px] text-slate-400 italic">No exercises configured for this day.</p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* TAB 3: ASSIGNED MEMBERS */}
                                            {drawerActiveTab === 'assigned' && (
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                            Active Assignments
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenAssignModal(workoutDetails)}
                                                            className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
                                                        >
                                                            <UserPlus className="w-3.5 h-3.5" />
                                                            <span>Assign member</span>
                                                        </button>
                                                    </div>
                                                    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl text-center space-y-1">
                                                        <Users className="w-6 h-6 text-slate-400 mx-auto" />
                                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                            {workoutDetails.assignedMembersCount || 0} Members Currently Following
                                                        </p>
                                                        <p className="text-[11px] text-slate-400">
                                                            Assigned members receive this daily plan in their Gymshood mobile app.
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Drawer Bottom Action Buttons */}
                                            <div className="pt-2 flex flex-col gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenAssignModal(workoutDetails)}
                                                    className="w-full py-2 px-3 rounded-lg bg-linear-to-r from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer hover:opacity-95"
                                                >
                                                    <UserPlus className="w-3.5 h-3.5" />
                                                    <span>Assign to member</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditClick(workoutDetails)}
                                                    className="w-full py-2 px-3 rounded-lg border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                    <span>Edit workout plan</span>
                                                </button>
                                            </div>

                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: ADD / EDIT WORKOUT PLAN FORM (WORKOUT BUILDER)          */}
            {/* ============================================================== */}
            {pageTab !== 'list' && (
                <div className="flex-1 min-h-0 flex flex-col animate-in fade-in duration-200">
                    {/* Middle Content: Scrollable Workout Builder */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <WorkoutBuilderSection
                            gymId={gym?.id || 2}
                            formData={formData}
                            setFormData={setFormData}
                            filterOptions={filterOptions}
                            formSubmitting={formSubmitting}
                            isEdit={Boolean(editingWorkout)}
                            onSave={(isDraft) => handleSaveWorkout(isDraft)}
                            onCancel={handleCancelForm}
                        />
                    </div>

                    {/* Bottom Action Footer: Static and Sticky */}
                    <FormFooter
                        onCancel={handleCancelForm}
                        onSubmit={() => handleSaveWorkout(false)}
                        isSubmitting={formSubmitting}
                        isEdit={Boolean(editingWorkout)}
                        cancelText="Cancel"
                        saveLabel="Publish Plan"
                        updateLabel="Update Plan"
                        createdInfo={editingWorkout?.createdOn ? { at: new Date(editingWorkout.createdOn).toLocaleDateString() } : undefined}
                        extraActions={
                            <button
                                type="button"
                                onClick={() => handleSaveWorkout(true)}
                                disabled={formSubmitting}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                            >
                                <Save className="w-3.5 h-3.5 text-slate-400" />
                                <span>Save as Draft</span>
                            </button>
                        }
                    />
                </div>
            )}

            {/* Delete Confirmation Modal (Common Dialog) */}
            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                title="Delete Workout Plan"
                message={`Are you sure you want to permanently delete "${deleteModal.workoutName}"? This action cannot be undone.`}
                confirmText={isDeleting ? 'Deleting...' : 'Delete Plan'}
                cancelText="Cancel"
                type="danger"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteModal({ isOpen: false, workoutId: null, workoutName: '' })}
            />

            {/* Enterprise 2-Panel Assign Workout Modal (reusing Manual Attendance UX) */}
            <AssignWorkoutModal
                isOpen={isAssignModalOpen}
                onClose={handleCloseAssignModal}
                gym={gym}
                preSelectedWorkout={assignTargetWorkout}
                onAssignmentSuccess={() => {
                    fetchWorkouts();
                }}
            />

        </div>
    );
};
export default WorkoutPlansPage;

