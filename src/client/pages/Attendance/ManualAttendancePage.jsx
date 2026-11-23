import React from 'react';
import { 
    Search, User, Phone, Mail, Calendar, Clock, 
    ShieldCheck, CheckCircle2, RotateCw, Edit3, 
    Info, Star, FileText, ChevronDown, Check, X
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useManualAttendanceLogic } from './manualAttendance.logic';
import './manualAttendance.css';

/**
 * Enterprise Manual Attendance Form Page
 * Matches reference design with Search Member bar, Member Information Card,
 * 3 micro-stats widgets, and comprehensive Mark Attendance form.
 */
export const ManualAttendancePage = ({ gym, onNavigate, onAttendanceMarked }) => {
    const { currentThemeConfig } = useTheme();

    const {
        searchQuery,
        setSearchQuery,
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
        displayDateText,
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
    } = useManualAttendanceLogic({ gym, onNavigate, onAttendanceMarked });

    // Safe initial getter
    const getInitial = (name = 'M') => {
        if (!name || typeof name !== 'string') return 'M';
        const ch = name.trim().charAt(0);
        return ch ? ch.toUpperCase() : 'M';
    };

    return (
        <div className="manual-attendance-container select-none">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                
                {/* ============================================================== */}
                {/* LEFT COLUMN: SEARCH & MARK ATTENDANCE FORM (8 COLS)            */}
                {/* ============================================================== */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    
                    {/* 1. Search Member Card */}
                    <div className="bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                                <Search className="w-3.5 h-3.5" />
                            </span>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Search member
                            </h3>
                        </div>
                        <p className="text-xs text-slate-400 mb-3.5">
                            Search by member name, phone number or member id
                        </p>

                        {/* Search Input Box with Action Button */}
                        <div className="relative">
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    <input 
                                        type="text"
                                        placeholder="Search member name, phone or member id..."
                                        value={searchQuery}
                                        onChange={(e) => onSearchChange(e.target.value)}
                                        onFocus={() => searchResults.length > 0 && setIsDropdownOpen(true)}
                                        className="h-10 pl-10 pr-9 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500 transition-all"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={handleClearSelectedMember}
                                            className="w-5 h-5 rounded-full absolute right-3 top-1/2 -translate-y-1/2 bg-slate-200 dark:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center cursor-pointer"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleSearchMembers(searchQuery)}
                                    disabled={isSearching}
                                    style={{ 
                                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                                        boxShadow: '0 2px 8px rgba(249, 115, 22, 0.25)'
                                    }}
                                    className="h-10 px-5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer hover:opacity-95 active:scale-98"
                                >
                                    {isSearching ? (
                                        <RotateCw className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Search className="w-3.5 h-3.5" />
                                    )}
                                    <span>Search</span>
                                </button>
                            </div>

                            {/* Autocomplete Dropdown */}
                            {isDropdownOpen && searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-16 mt-1.5 bg-white dark:bg-[#1a1f2e] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-20 max-h-60 overflow-y-auto">
                                    {searchResults.map((m) => (
                                        <div
                                            key={m.userId || m.memberId || m.id}
                                            onClick={() => handleSelectMember(m)}
                                            className="px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer border-b border-slate-100 dark:border-white/5 last:border-b-0"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                {m.avatarUrl ? (
                                                    <img src={m.avatarUrl} alt={m.name} className="w-7 h-7 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-500 font-bold text-xs flex items-center justify-center">
                                                        {getInitial(m.name)}
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                                                        {m.name}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 font-medium">
                                                        {m.memberId} • {m.phone}
                                                    </span>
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

                        {/* 2. Selected Member Preview Card */}
                        {selectedMember ? (
                            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-2 mb-1">
                                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                                        Select member
                                    </h4>
                                </div>
                                <p className="text-[11px] text-slate-400 mb-3">
                                    Choose a member from search results to mark attendance
                                </p>

                                <div className="p-3.5 bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        {selectedMember.avatarUrl ? (
                                            <img 
                                                src={selectedMember.avatarUrl} 
                                                alt={selectedMember.name} 
                                                className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-white/10" 
                                            />
                                        ) : (
                                            <div className="w-11 h-11 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold text-sm flex items-center justify-center">
                                                {getInitial(selectedMember.name)}
                                            </div>
                                        )}
                                        <div>
                                            <h5 className="font-bold text-xs text-slate-900 dark:text-white">
                                                {selectedMember.name}
                                            </h5>
                                            <p className="text-[11px] text-slate-400 font-medium">
                                                {selectedMember.phone}
                                            </p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                                                    {selectedMember.memberId}
                                                </span>
                                                <span className="px-2 py-0.2 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400">
                                                    {selectedMember.memberStatusBadge || selectedMember.status || 'Active member'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Plan meta snippet */}
                                    <div className="text-left sm:text-right">
                                        <span className="text-[10px] text-slate-400 font-medium block">Plan</span>
                                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                                            {selectedMember.plan?.name || selectedMember.planName || '-'}
                                        </span>
                                        <span className="text-[10px] text-slate-400 block">
                                            {selectedMember.plan?.validityDate ? `Valid till ${selectedMember.plan.validityDate}` : selectedMember.validTill ? `Valid till ${selectedMember.validTill}` : ''}
                                        </span>
                                    </div>

                                    {/* Membership Type */}
                                    <div className="text-left sm:text-right">
                                        <span className="text-[10px] text-slate-400 font-medium block">Membership type</span>
                                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                                            {selectedMember.plan?.membershipType || 'Monthly'}
                                        </span>
                                    </div>

                                    {/* Status Badge */}
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-medium block mb-1">Status</span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400">
                                            {selectedMember.status || 'Active'}
                                        </span>
                                    </div>

                                    {/* Last Check-in snippet */}
                                    <div className="text-left sm:text-right">
                                        <span className="text-[10px] text-slate-400 font-medium block">Last check-in</span>
                                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                                            {selectedMember.stats?.lastCheckInDate || selectedMember.lastCheckInDate || 'Today'}
                                        </span>
                                        <span className="text-[10px] text-slate-400 block">
                                            {selectedMember.stats?.lastScanTime || selectedMember.lastScanTime || '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        {/* 3. Three Micro-Stats Widgets */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                            {/* Scan Count Today */}
                            <div className="manual-stat-box">
                                <div className="manual-stat-icon-wrapper">
                                    <Calendar className="w-4 h-4" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-medium text-slate-400 block">
                                        Scan count (today)
                                    </span>
                                    <span className="text-base font-black text-slate-900 dark:text-white">
                                        {selectedMember?.stats?.scanCountToday ?? 0}
                                    </span>
                                </div>
                            </div>

                            {/* Total Scans This Month */}
                            <div className="manual-stat-box">
                                <div className="manual-stat-icon-wrapper">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-medium text-slate-400 block">
                                        Total scans (this month)
                                    </span>
                                    <span className="text-base font-black text-slate-900 dark:text-white">
                                        {selectedMember?.stats?.totalScansThisMonth ?? 0}
                                    </span>
                                </div>
                            </div>

                            {/* Last Scan Time */}
                            <div className="manual-stat-box">
                                <div className="manual-stat-icon-wrapper">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-medium text-slate-400 block">
                                        Last scan time
                                    </span>
                                    <span className="text-base font-black text-slate-900 dark:text-white">
                                        {selectedMember?.stats?.lastScanTime || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* 4. Form Fields & Mark Attendance Button */}
                        <form onSubmit={handleMarkAttendance} className="mt-5 pt-4 border-t border-slate-100 dark:border-white/5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                                
                                {/* Attendance Date */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Attendance date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input 
                                            type="date"
                                            value={attendanceDate}
                                            onChange={(e) => handleDateChange(e.target.value)}
                                            className="manual-input-box pl-8 w-full"
                                        />
                                    </div>
                                </div>

                                {/* Attendance Time */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Attendance time
                                    </label>
                                    <div className="relative">
                                        <Clock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input 
                                            type="text"
                                            placeholder="09:15 AM"
                                            value={attendanceTime}
                                            onChange={(e) => setAttendanceTime(e.target.value)}
                                            className="manual-input-box pl-8 w-full"
                                        />
                                    </div>
                                </div>

                                {/* Method */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Method
                                    </label>
                                    <div className="relative">
                                        <FileText className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <select
                                            value={method}
                                            onChange={(e) => setMethod(e.target.value)}
                                            className="manual-input-box pl-8 w-full cursor-pointer"
                                        >
                                            <option value="Manual">Manual</option>
                                            <option value="Biometric">Biometric</option>
                                            <option value="Face ID">Face id</option>
                                            <option value="App (QR)">App (QR)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Remarks (Optional) */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Remarks (optional)
                                    </label>
                                    <input 
                                        type="text"
                                        placeholder="Add remarks..."
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        className="manual-input-box w-full"
                                    />
                                </div>

                            </div>

                            {/* Mark Attendance Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || !selectedMember}
                                className="manual-submit-button w-full"
                            >
                                {isSubmitting ? (
                                    <>
                                        <RotateCw className="w-4 h-4 animate-spin" />
                                        <span>Marking attendance...</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Mark attendance</span>
                                    </>
                                )}
                            </button>
                        </form>

                    </div>

                </div>

                {/* ============================================================== */}
                {/* RIGHT COLUMN: MEMBER INFORMATION PANEL (4 COLS)                */}
                {/* ============================================================== */}
                <div className="lg:col-span-4">
                    <div className="bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col gap-4">
                        
                        {/* Header with Edit Member link */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                            <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center">
                                    <User className="w-3.5 h-3.5" />
                                </span>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Member information
                                </h3>
                            </div>

                            {selectedMember && (
                                <button
                                    type="button"
                                    onClick={handleNavigateEditMember}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                                >
                                    <Edit3 className="w-3 h-3 text-slate-400" />
                                    <span>Edit member</span>
                                </button>
                            )}
                        </div>

                        {selectedMember ? (
                            <div className="space-y-4">
                                
                                {/* Member Avatar & Meta */}
                                <div className="flex items-center gap-3">
                                    {selectedMember.avatarUrl ? (
                                        <img 
                                            src={selectedMember.avatarUrl} 
                                            alt={selectedMember.name} 
                                            className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-white/10" 
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center justify-center">
                                            {getInitial(selectedMember.name)}
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-1">
                                            <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                                {selectedMember.name}
                                            </h4>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400">
                                                {selectedMember.memberStatusBadge || selectedMember.status || 'Active member'}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                                            {selectedMember.memberId} • {selectedMember.phone}
                                        </p>
                                        {selectedMember.email && (
                                            <p className="text-[10px] text-slate-400 truncate">
                                                {selectedMember.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Spec Attributes List */}
                                <div className="space-y-2.5 pt-1 text-xs">
                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <ShieldCheck className="w-3.5 h-3.5" />
                                            Plan
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.plan?.name || selectedMember.planName || '-'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Plan validity
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.plan?.validityText || selectedMember.plan?.validityDate || selectedMember.validTill || '-'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <User className="w-3.5 h-3.5" />
                                            Membership type
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.plan?.membershipType || 'Monthly'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Joining date
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.joiningDate || '-'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" />
                                            Total scans (this month)
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.stats?.totalScansThisMonth ?? 0}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Scan count (today)
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.stats?.scanCountToday ?? 0}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" />
                                            Last scan time
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {selectedMember.stats?.lastScanTime || '-'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between py-1">
                                        <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            Status
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400">
                                            {selectedMember.status || 'Active'}
                                        </span>
                                    </div>
                                </div>

                            </div>
                        ) : (
                            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-center">
                                <User className="w-8 h-8 opacity-30" />
                                <p className="text-xs font-semibold text-slate-500">No member selected</p>
                                <p className="text-[11px] max-w-xs">
                                    Type a member's name or id in the search bar to view their profile.
                                </p>
                            </div>
                        )}

                        {/* Informational Blue Callout Box */}
                        <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/20 flex items-start gap-2.5 text-xs text-blue-900 dark:text-blue-300">
                            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                            <p className="text-[11px] leading-relaxed">
                                Manual attendance will be marked for the selected member with the given date and time.
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default ManualAttendancePage;

