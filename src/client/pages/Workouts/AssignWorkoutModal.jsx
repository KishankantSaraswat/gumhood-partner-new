import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
    Search, User, Phone, Mail, Calendar, Clock, 
    ShieldCheck, CheckCircle2, RotateCw, Edit3, 
    Info, Star, FileText, X, Dumbbell, Award, Target, Flame
} from 'lucide-react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

const getIsoDate = (d = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getFutureDate = (days = 42) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return getIsoDate(d);
};

/**
 * AssignWorkoutModal
 * Matches the exact two-panel layout of ManualAttendanceModal:
 * - Left (7 cols): Search Member autocomplete, Workout Plan Selector, Start/End Dates, Notes
 * - Right (5 cols): Member Profile preview card, Active Workout status, Guidelines
 */
export const AssignWorkoutModal = ({ 
    isOpen, 
    onClose, 
    gym, 
    preSelectedWorkout = null, 
    onAssignmentSuccess 
}) => {
    const { showAlert } = useAlert();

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

    // Member search
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const searchDebounceRef = useRef(null);

    // Selected Member
    const [selectedMember, setSelectedMember] = useState(null);

    // Workout Plans List for selector
    const [workoutTemplates, setWorkoutTemplates] = useState([]);
    const [selectedWorkoutId, setSelectedWorkoutId] = useState(preSelectedWorkout?.id || '');
    const [selectedWorkout, setSelectedWorkout] = useState(preSelectedWorkout);

    // Form inputs
    const [startDate, setStartDate] = useState(getIsoDate());
    const [endDate, setEndDate] = useState(getFutureDate(42));
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Load available workout templates for the dropdown
    useEffect(() => {
        if (!isOpen) return;

        const loadTemplates = async () => {
            try {
                const res = await api.get('/api/v1/workouts/templates', {
                    params: { gymId, limit: 100, isActive: true }
                });
                if (res && res.workouts) {
                    setWorkoutTemplates(res.workouts);
                    if (preSelectedWorkout?.id) {
                        setSelectedWorkoutId(preSelectedWorkout.id);
                        setSelectedWorkout(preSelectedWorkout);
                        if (preSelectedWorkout.durationDays) {
                            setEndDate(getFutureDate(preSelectedWorkout.durationDays * 7 || 42));
                        }
                    } else if (res.workouts.length > 0 && !selectedWorkoutId) {
                        setSelectedWorkoutId(res.workouts[0].id);
                        setSelectedWorkout(res.workouts[0]);
                    }
                }
            } catch (err) {
                console.warn('Failed to load workout templates:', err);
            }
        };

        loadTemplates();
    }, [isOpen, gymId, preSelectedWorkout]);

    // Update selected workout details when dropdown changes
    const handleWorkoutChange = (id) => {
        setSelectedWorkoutId(id);
        const found = workoutTemplates.find(w => String(w.id) === String(id));
        setSelectedWorkout(found || null);
        if (found?.durationDays) {
            setEndDate(getFutureDate(found.durationDays));
        }
    };

    // Member Search Handler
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

    const handleSelectMember = (member) => {
        setSelectedMember(member);
        setIsDropdownOpen(false);
        setSearchQuery(`${member.name || ''} (${member.memberId || ''})`.trim());
    };

    const handleClearSelectedMember = () => {
        setSelectedMember(null);
        setSearchQuery('');
        setSearchResults([]);
        setIsDropdownOpen(false);
    };

    // Form Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedMember) {
            showAlert?.('Please search and select a member first.', 'warning');
            return;
        }
        if (!selectedWorkoutId) {
            showAlert?.('Please choose a workout plan to assign.', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            const memberId = selectedMember.userId || selectedMember.memberId || selectedMember.id;
            const res = await api.post('/api/v1/workouts/assignments', {
                gymId,
                memberId,
                workoutId: Number(selectedWorkoutId),
                startDate,
                endDate: endDate || null,
                notes: notes.trim()
            });

            if (res && (res.success || res.assignment)) {
                showAlert?.(`Workout "${selectedWorkout?.workoutName || 'Plan'}" successfully assigned to ${selectedMember.name}!`, 'success');
                onAssignmentSuccess?.(res.assignment || res);
                onClose?.();
            } else {
                showAlert?.(res?.message || 'Failed to assign workout.', 'error');
            }
        } catch (err) {
            showAlert?.(err?.response?.data?.message || err?.message || 'Error assigning workout plan.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const getInitial = (name = 'M') => {
        if (!name || typeof name !== 'string') return 'M';
        const ch = name.trim().charAt(0);
        return ch ? ch.toUpperCase() : 'M';
    };

    return (
        <div 
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
        >
            <div 
                onClick={e => e.stopPropagation()}
                className="bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl max-w-5xl w-full shadow-2xl overflow-hidden my-auto select-none"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
                            <Dumbbell className="w-4 h-4" />
                        </span>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Assign Workout Plan
                            </h3>
                            <p className="text-[11px] text-slate-400">
                                Search for a member and assign a structured training routine
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Dialog Body (Grid) */}
                <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    
                    {/* Left: Form & Member Selector (7 cols) */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        
                        {/* Search Member Input */}
                        <div className="relative">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Search member <span className="text-rose-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    <input 
                                        type="text"
                                        placeholder="Search by name, phone or member id..."
                                        value={searchQuery}
                                        onChange={(e) => onSearchChange(e.target.value)}
                                        onFocus={() => searchResults.length > 0 && setIsDropdownOpen(true)}
                                        className="h-9 pl-9 pr-8 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={handleClearSelectedMember}
                                            className="w-4 h-4 rounded-full absolute right-2.5 top-1/2 -translate-y-1/2 bg-slate-200 dark:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center cursor-pointer"
                                        >
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleSearchMembers(searchQuery)}
                                    disabled={isSearching}
                                    style={{ 
                                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                                        boxShadow: '0 2px 6px rgba(249, 115, 22, 0.25)'
                                    }}
                                    className="h-9 px-4 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-95"
                                >
                                    {isSearching ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                                    <span>Search</span>
                                </button>
                            </div>

                            {/* Dropdown Options */}
                            {isDropdownOpen && searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-16 mt-1 bg-white dark:bg-[#1a1f2e] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-20 max-h-52 overflow-y-auto">
                                    {searchResults.map((m) => (
                                        <div
                                            key={m.userId || m.memberId || m.id}
                                            onClick={() => handleSelectMember(m)}
                                            className="px-3 py-2 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer border-b border-slate-100 dark:border-white/5 last:border-b-0"
                                        >
                                            <div className="flex items-center gap-2">
                                                {m.avatarUrl ? (
                                                    <img src={m.avatarUrl} alt={m.name} className="w-6 h-6 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-orange-500/10 text-orange-500 font-bold text-[10px] flex items-center justify-center">
                                                        {getInitial(m.name)}
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">{m.name}</span>
                                                    <span className="text-[10px] text-slate-400">{m.memberId} • {m.phone}</span>
                                                </div>
                                            </div>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-semibold border border-emerald-200">
                                                {m.plan?.name || m.planName || 'Active'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Assignment Details Form */}
                        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                            {/* Workout Plan Dropdown */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Select Workout Plan <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    required
                                    value={selectedWorkoutId}
                                    onChange={(e) => handleWorkoutChange(e.target.value)}
                                    className="h-9 px-3 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500 cursor-pointer"
                                >
                                    <option value="" disabled>-- Select a Workout Plan --</option>
                                    {workoutTemplates.map(w => (
                                        <option key={w.id} value={w.id}>
                                            {w.workoutName} ({w.fitnessLevel} • {w.workoutGoal || 'General'} • {w.durationDays} Days)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Start Date & End Date */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Start Date <span className="text-rose-500">*</span>
                                    </label>
                                    <input 
                                        type="date"
                                        required
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-orange-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Target End Date
                                    </label>
                                    <input 
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-orange-500"
                                    />
                                </div>
                            </div>

                            {/* Trainer Remarks & Instructions */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                    Trainer Instructions / Notes (Optional)
                                </label>
                                <textarea 
                                    rows="2"
                                    placeholder="Add guidance (e.g. Warm up 5 mins, focus on form for first 2 weeks)..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="p-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-orange-500 resize-none"
                                />
                            </div>

                            {/* Buttons */}
                            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-white/5">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !selectedMember || !selectedWorkoutId}
                                    style={{ 
                                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                                        boxShadow: '0 2px 6px rgba(249, 115, 22, 0.25)'
                                    }}
                                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <RotateCw className="w-3.5 h-3.5 animate-spin" />
                                            <span>Assigning...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            <span>Assign Workout</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right: Member Info & Plan Preview (5 cols) */}
                    <div className="lg:col-span-5 bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/5">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                Member Details
                            </span>
                        </div>

                        {selectedMember ? (
                            <div className="space-y-3">
                                {/* Member Card */}
                                <div className="flex items-center gap-3">
                                    {selectedMember.avatarUrl ? (
                                        <img src={selectedMember.avatarUrl} alt={selectedMember.name} className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-white/10" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 font-bold text-base flex items-center justify-center border border-orange-500/20">
                                            {getInitial(selectedMember.name)}
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                            {selectedMember.name}
                                        </h4>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            ID: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedMember.memberId || 'N/A'}</span>
                                        </p>
                                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                            <Phone className="w-2.5 h-2.5" />
                                            <span>{selectedMember.phone || 'No phone'}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Membership Info */}
                                <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 space-y-1 text-[11px]">
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-400">Membership:</span>
                                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                                            {selectedMember.plan?.name || selectedMember.planName || 'Active Membership'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-400">Status:</span>
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                            Active
                                        </span>
                                    </div>
                                </div>

                                {/* Target Workout Summary */}
                                {selectedWorkout && (
                                    <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/15 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-orange-700 dark:text-orange-400 flex items-center gap-1">
                                                <Target className="w-3 h-3" />
                                                Selected Routine
                                            </span>
                                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-600 font-bold">
                                                {selectedWorkout.fitnessLevel?.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">
                                            {selectedWorkout.workoutName}
                                        </p>
                                        <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                                            <div>Goal: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedWorkout.workoutGoal || 'General'}</span></div>
                                            <div>Duration: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedWorkout.durationDays} Days</span></div>
                                        </div>
                                    </div>
                                )}

                                <div className="p-2 bg-blue-500/5 border border-blue-500/15 rounded-lg flex items-start gap-1.5 text-[11px] text-blue-700 dark:text-blue-300">
                                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                    <span>Assigning this plan will activate Day 1 in the member's mobile workout feed immediately.</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                                <User className="w-10 h-10 stroke-1 mb-2 opacity-50" />
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Search and choose a member
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">
                                    Their active membership status and routine preview will show here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssignWorkoutModal;

