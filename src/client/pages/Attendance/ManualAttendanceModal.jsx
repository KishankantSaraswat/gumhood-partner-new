import React from 'react';
import { 
    Search, User, Phone, Mail, Calendar, Clock, 
    ShieldCheck, CheckCircle2, RotateCw, Edit3, 
    Info, Star, FileText, X
} from 'lucide-react';
import { useManualAttendanceLogic } from './manualAttendance.logic';
import './manualAttendance.css';

/**
 * Enterprise Manual Attendance Dialog
 * Can be rendered either as a standalone page or as a full-featured Modal Dialog.
 */
export const ManualAttendanceModal = ({ isOpen, onClose, gym, onNavigate, onAttendanceMarked }) => {
    const {
        searchQuery,
        onSearchChange,
        handleSearchMembers,
        isSearching,
        searchResults,
        isDropdownOpen,
        setIsDropdownOpen,
        selectedMember,
        handleSelectMember,
        handleClearSelectedMember,
        attendanceDate,
        handleDateChange,
        attendanceTime,
        setAttendanceTime,
        method,
        setMethod,
        remarks,
        setRemarks,
        isSubmitting,
        handleMarkAttendance,
        handleNavigateEditMember
    } = useManualAttendanceLogic({ 
        gym, 
        onNavigate, 
        onAttendanceMarked: (rec) => {
            onAttendanceMarked?.(rec);
            onClose?.();
        }
    });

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
                {/* Dialog Header */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                            <Clock className="w-4 h-4" />
                        </span>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Manual attendance entry
                            </h3>
                            <p className="text-[11px] text-slate-400">
                                Search for a member and record attendance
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
                        
                        {/* Search Member */}
                        <div className="relative">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Search member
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
                                        className="h-9 pl-9 pr-8 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500"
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
                                                    <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-500 font-bold text-[10px] flex items-center justify-center">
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

                        {/* Selected Member Preview Banner */}
                        {selectedMember && (
                            <div className="p-3 bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    {selectedMember.avatarUrl ? (
                                        <img src={selectedMember.avatarUrl} alt={selectedMember.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                                    ) : (
                                        <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-500 font-bold text-xs flex items-center justify-center">
                                            {getInitial(selectedMember.name)}
                                        </div>
                                    )}
                                    <div>
                                        <h5 className="font-bold text-xs text-slate-900 dark:text-white">{selectedMember.name}</h5>
                                        <p className="text-[10px] text-slate-400">{selectedMember.memberId} • {selectedMember.phone}</p>
                                    </div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                                    {selectedMember.plan?.name || selectedMember.planName || 'Active'}
                                </span>
                            </div>
                        )}

                        {/* Form Fields: Date, Time, Method, Remarks */}
                        <form onSubmit={handleMarkAttendance} className="space-y-3.5">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Attendance date
                                    </label>
                                    <input 
                                        type="date"
                                        required
                                        value={attendanceDate}
                                        onChange={(e) => handleDateChange(e.target.value)}
                                        className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Attendance time
                                    </label>
                                    <input 
                                        type="text"
                                        required
                                        value={attendanceTime}
                                        onChange={(e) => setAttendanceTime(e.target.value)}
                                        className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Method
                                    </label>
                                    <select
                                        value={method}
                                        onChange={(e) => setMethod(e.target.value)}
                                        className="h-8 px-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                                    >
                                        <option value="Manual">Manual</option>
                                        <option value="Biometric">Biometric</option>
                                        <option value="Face ID">Face id</option>
                                        <option value="App (QR)">App (QR)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                        Remarks (optional)
                                    </label>
                                    <input 
                                        type="text"
                                        placeholder="Add remarks..."
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                    />
                                </div>
                            </div>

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
                                    disabled={isSubmitting || !selectedMember}
                                    style={{ 
                                        background: 'var(--gradient-primary, var(--app-primary, #f97316))',
                                        boxShadow: 'var(--shadow-primary)'
                                    }}
                                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <RotateCw className="w-3.5 h-3.5 animate-spin" />
                                            <span>Submitting...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            <span>Mark attendance</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                    </div>

                    {/* Right: Member Info & Stats (5 cols) */}
                    <div className="lg:col-span-5 bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/5">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                Member details
                            </span>
                            {selectedMember && (
                                <button
                                    type="button"
                                    onClick={handleNavigateEditMember}
                                    className="text-[11px] font-semibold text-amber-500 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit</span>
                                </button>
                            )}
                        </div>

                        {selectedMember ? (
                            <div className="space-y-2.5 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Name</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedMember.name}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Member id</span>
                                    <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{selectedMember.memberId}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Phone</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{selectedMember.phone}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Plan</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedMember.plan?.name || selectedMember.planName || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Plan validity</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {selectedMember.plan?.validityText || selectedMember.plan?.validityDate || selectedMember.validTill || '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Scan count (today)</span>
                                    <span className="font-black text-slate-900 dark:text-white">{selectedMember.stats?.scanCountToday ?? 0}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Total scans (month)</span>
                                    <span className="font-black text-slate-900 dark:text-white">{selectedMember.stats?.totalScansThisMonth ?? 0}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-400">Last scan time</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{selectedMember.stats?.lastScanTime || '-'}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 text-center text-slate-400 text-xs">
                                Search and choose a member to preview their details and history.
                            </div>
                        )}

                        <div className="mt-auto p-2.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-[11px] text-blue-800 dark:text-blue-300 flex items-start gap-2">
                            <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                            <span>Attendance will be recorded instantly for this member.</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ManualAttendanceModal;

