import React from 'react';
import { 
    Clock, QrCode, Shield, Settings, Bell, 
    RotateCw, Download, Printer, CheckCircle2, 
    AlertCircle, Sparkles, User, History, Eye,
    Building2, MapPin, Check, Info, Lock
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useAttendanceSettingsLogic } from './attendanceSettings.logic';
import './attendanceSettings.css';

/**
 * Enterprise Attendance Settings Page
 * Features Gym Working Hours, Live Rotating QR Code, Attendance Rules,
 * Default Settings, Notification Settings, and Settings Audit History.
 */
export const AttendanceSettingsPage = ({ gym }) => {
    const {
        settings,
        qrCode,
        history,
        loading,
        isSaving,
        isRegenerating,
        rotationCountdown,
        fetchSettings,
        handleUpdateSettings,
        handleRegenerateQR,
        handleDownloadQR,
        handlePrintQR,
        viewingHistoryItem,
        setViewingHistoryItem
    } = useAttendanceSettingsLogic({ gym });

    return (
        <div className="attendance-settings-container select-none">
            
            {/* ============================================================== */}
            {/* 1. TOP 4 STATUS & SUMMARY KPI CARDS                            */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                
                {/* 1. QR Status */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-amber-50 dark:bg-amber-500/15 text-amber-500">
                            <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                QR status
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    {qrCode.status || 'Active'}
                                </span>
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Members can scan to check-in</span>
                        </div>
                    </div>
                </div>

                {/* 2. Working Hours */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-blue-50 dark:bg-blue-500/15 text-blue-500">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Working hours
                            </span>
                            <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                                {settings.openingTime} - {settings.closingTime}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Gym operating hours</span>
                        </div>
                    </div>
                </div>

                {/* 3. Allowed Visits Limit */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-rose-50 dark:bg-rose-500/15 text-rose-500">
                            <Lock className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Allowed visits limit
                            </span>
                            <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                                Based on plan
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">Daily visit limit configured in plans</span>
                        </div>
                    </div>
                </div>

                {/* 4. Last Updated */}
                <div className="attendance-kpi-card">
                    <div className="flex items-center gap-3">
                        <div className="attendance-kpi-icon-wrapper bg-purple-50 dark:bg-purple-500/15 text-purple-500">
                            <RotateCw className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Last updated
                            </span>
                            <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 truncate max-w-[160px]">
                                {settings.updatedAtFormatted || '30 Oct 2026, 09:15 AM'}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">By Amit Kumar (Admin)</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* ============================================================== */}
            {/* 2. MAIN 3-COLUMN SETTINGS GRID                                 */}
            {/* ============================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                
                {/* ========================================================== */}
                {/* COLUMN 1 (4 COLS): WORKING HOURS & ATTENDANCE RULES        */}
                {/* ========================================================== */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    
                    {/* Gym Working Hours Card */}
                    <div className="settings-panel-card">
                        <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-amber-500" />
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Gym working hours
                            </h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mb-3.5">
                            Set your gym opening and closing time for attendance
                        </p>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                    Opening time
                                </label>
                                <div className="relative">
                                    <Clock className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="time"
                                        value={settings.openingTime}
                                        onChange={(e) => handleUpdateSettings({ openingTime: e.target.value })}
                                        className="h-8 pl-8 pr-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                    Closing time
                                </label>
                                <div className="relative">
                                    <Clock className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="time"
                                        value={settings.closingTime}
                                        onChange={(e) => handleUpdateSettings({ closingTime: e.target.value })}
                                        className="h-8 pl-8 pr-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Toggle: Restrict Check-in to Working Hours */}
                        <div className="flex items-start justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Restrict check-in to working hours
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Members can check-in only within gym working hours
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ restrictCheckinToWorkingHours: !settings.restrictCheckinToWorkingHours })}
                                className={`settings-toggle-switch ${settings.restrictCheckinToWorkingHours ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>
                    </div>

                    {/* Attendance Rules Card */}
                    <div className="settings-panel-card space-y-4">
                        <div className="flex items-center gap-2 mb-0.5">
                            <Shield className="w-4 h-4 text-amber-500" />
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Attendance rules
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                    Configure attendance validation and behavior
                                </p>
                            </div>
                        </div>

                        {/* Rule 1: Prevent Multiple Open Sessions */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Prevent multiple open sessions
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Member cannot check-in again without checking out
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ preventMultipleOpenSessions: !settings.preventMultipleOpenSessions })}
                                className={`settings-toggle-switch ${settings.preventMultipleOpenSessions ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* Rule 2: Auto Check-out */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Auto check-out
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Automatically check-out after selected duration
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ autoCheckOut: !settings.autoCheckOut })}
                                className={`settings-toggle-switch ${settings.autoCheckOut ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* Rule 3: Late Marking After */}
                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Late marking after
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Mark attendance as late if check-in is after this time
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <input 
                                    type="number"
                                    min="0"
                                    max="120"
                                    value={settings.lateAfterMinutes}
                                    onChange={(e) => handleUpdateSettings({ lateAfterMinutes: Number(e.target.value) })}
                                    className="h-8 w-14 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold text-slate-800 dark:text-slate-200 text-center outline-none focus:border-amber-500"
                                />
                                <span className="text-[11px] text-slate-400 font-medium">minutes</span>
                            </div>
                        </div>

                        {/* Rule 4: Require Membership Validation */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Require membership validation
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Check active membership before allowing check-in
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ requireActiveMembership: !settings.requireActiveMembership })}
                                className={`settings-toggle-switch ${settings.requireActiveMembership ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* Rule 5: Show Success Message in App */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Show success message in app
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Display confirmation message to member
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ showSuccessMessage: !settings.showSuccessMessage })}
                                className={`settings-toggle-switch ${settings.showSuccessMessage ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>
                    </div>

                </div>

                {/* ========================================================== */}
                {/* COLUMN 2 (4 COLS): QR CODE SETTINGS & DEFAULT SETTINGS     */}
                {/* ========================================================== */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    
                    {/* QR Code Settings Card */}
                    <div className="settings-panel-card space-y-4">
                        <div className="flex items-center gap-2 mb-0.5">
                            <QrCode className="w-4 h-4 text-amber-500" />
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    QR code settings
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                    Manage your gym QR code and its settings
                                </p>
                            </div>
                        </div>

                        {/* Toggle: Enable Gym QR Code */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Enable gym QR code
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Allows members to scan and mark attendance
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ qrEnabled: !settings.qrEnabled })}
                                className={`settings-toggle-switch ${settings.qrEnabled ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* Dropdown: QR Code Valid For */}
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                QR code valid for
                            </label>
                            <select
                                value={settings.qrValidScope}
                                onChange={(e) => handleUpdateSettings({ qrValidScope: e.target.value })}
                                className="h-8 px-2.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                <option value="This Branch Only">This branch only</option>
                                <option value="All Branches">All branches</option>
                            </select>
                        </div>

                        {/* Orange Button: Generate New QR Code */}
                        <button
                            type="button"
                            onClick={handleRegenerateQR}
                            disabled={isRegenerating}
                            className="btn-regenerate-qr"
                        >
                            <RotateCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                            <span>{isRegenerating ? 'Generating...' : 'Generate new QR code'}</span>
                        </button>
                    </div>

                    {/* Default Settings Card */}
                    <div className="settings-panel-card space-y-4">
                        <div className="flex items-center gap-2 mb-0.5">
                            <Settings className="w-4 h-4 text-amber-500" />
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Default settings
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                    Set default values for manual and system attendance
                                </p>
                            </div>
                        </div>

                        {/* Default Method & Status Selectors */}
                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                    Default attendance method
                                </label>
                                <select
                                    value={settings.defaultAttendanceMethod}
                                    onChange={(e) => handleUpdateSettings({ defaultAttendanceMethod: e.target.value })}
                                    className="h-8 px-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                                >
                                    <option value="Manual">Manual</option>
                                    <option value="Biometric">Biometric</option>
                                    <option value="Face ID">Face id</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                    Default attendance status
                                </label>
                                <select
                                    value={settings.defaultAttendanceStatus}
                                    onChange={(e) => handleUpdateSettings({ defaultAttendanceStatus: e.target.value })}
                                    className="h-8 px-2 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                                >
                                    <option value="Present">Present</option>
                                    <option value="Late">Late</option>
                                    <option value="Excused">Excused</option>
                                </select>
                            </div>
                        </div>

                        {/* Toggle: Allow Staff to Mark Past Attendance */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Allow staff to mark past attendance
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Staff can select past date for manual attendance
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ allowManualPastDate: !settings.allowManualPastDate })}
                                className={`settings-toggle-switch ${settings.allowManualPastDate ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* Input: Maximum Back Date */}
                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Maximum back date
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    How many days back manual attendance can be marked
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <input 
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={settings.maxManualBackdateDays}
                                    onChange={(e) => handleUpdateSettings({ maxManualBackdateDays: Number(e.target.value) })}
                                    className="h-8 w-14 px-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold text-slate-800 dark:text-slate-200 text-center outline-none focus:border-amber-500"
                                />
                                <span className="text-[11px] text-slate-400 font-medium">days</span>
                            </div>
                        </div>

                        {/* Toggle: Require Remarks for Manual Attendance */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Require remarks for manual attendance
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Staff must enter remarks when marking manually
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ requireManualRemarks: !settings.requireManualRemarks })}
                                className={`settings-toggle-switch ${settings.requireManualRemarks ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>
                    </div>

                </div>

                {/* ========================================================== */}
                {/* COLUMN 3 (4 COLS): LIVE QR CODE & NOTIFICATION SETTINGS   */}
                {/* ========================================================== */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    
                    {/* Live QR Code Display Box */}
                    <div className="settings-panel-card items-center text-center">
                        <div className="flex items-center justify-between w-full mb-3">
                            <div className="flex items-center gap-1.5">
                                <QrCode className="w-4 h-4 text-amber-500" />
                                <span className="text-sm font-bold text-slate-900 dark:text-white">
                                    Your gym QR code
                                </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                Active
                            </span>
                        </div>

                        {/* QR Canvas Presentation Frame */}
                        <div className="p-3 bg-white rounded-xl border border-slate-200/90 shadow-xs relative mb-2.5">
                            <QRCodeCanvas
                                id="attendance-settings-qr-canvas"
                                value={qrCode.dynamicToken || qrCode.qrPayload || JSON.stringify({ gymId: settings.gymId })}
                                size={170}
                                level="M"
                                fgColor="#0f172a"
                                bgColor="#ffffff"
                            />
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {settings.gymName || qrCode.gymName || 'Fitness Corp International'}
                        </h4>
                        <div className="flex items-center justify-center gap-1.5 mt-1 mb-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                <MapPin className="w-3 h-3" />
                                <span>{qrCode.branchName || settings.branchName || 'Main Branch'}</span>
                                {(qrCode.branchCode || settings.branchCode) && (
                                    <span className="font-mono text-[10px] opacity-80">
                                        ({qrCode.branchCode || settings.branchCode})
                                    </span>
                                )}
                            </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 px-2">
                            Check-ins using this QR are restricted strictly to members whose Home Branch matches this branch.
                        </p>

                        {/* Rotating countdown badge */}
                        <div className="text-[10px] text-slate-400 font-mono mb-3">
                            Auto-rotating in <span className="text-amber-500 font-bold">{rotationCountdown}s</span>
                        </div>

                        {/* Download & Print QR Actions */}
                        <div className="grid grid-cols-2 gap-2 w-full pt-3 border-t border-slate-100 dark:border-white/5">
                            <button
                                type="button"
                                onClick={handleDownloadQR}
                                className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download QR</span>
                            </button>

                            <button
                                type="button"
                                onClick={handlePrintQR}
                                className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print QR</span>
                            </button>
                        </div>
                    </div>

                    {/* Notification Settings Card */}
                    <div className="settings-panel-card space-y-4">
                        <div className="flex items-center gap-2 mb-0.5">
                            <Bell className="w-4 h-4 text-amber-500" />
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Notification settings
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                    Send notifications on attendance events
                                </p>
                            </div>
                        </div>

                        {/* 1. Send Check-in Notification to Member */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Send check-in notification to member
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Notify member after successful check-in
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ notifyMemberOnCheckin: !settings.notifyMemberOnCheckin })}
                                className={`settings-toggle-switch ${settings.notifyMemberOnCheckin ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* 2. Send Daily Summary to Member */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Send daily summary to member
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Send daily attendance summary (optional)
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ sendDailySummary: !settings.sendDailySummary })}
                                className={`settings-toggle-switch ${settings.sendDailySummary ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>

                        {/* 3. Notify Admin on Exception */}
                        <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                            <div>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                                    Notify admin on exception
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                    Notify when check-in fails or limit exceeded
                                </span>
                            </div>
                            <div 
                                onClick={() => handleUpdateSettings({ notifyAdminOnException: !settings.notifyAdminOnException })}
                                className={`settings-toggle-switch ${settings.notifyAdminOnException ? 'is-active' : ''}`}
                            >
                                <div className="settings-toggle-knob" />
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            {/* ============================================================== */}
            {/* 3. SETTINGS AUDIT HISTORY TABLE                                */}
            {/* ============================================================== */}
            <div className="settings-panel-card">
                <div className="flex items-center gap-2 mb-1">
                    <History className="w-4 h-4 text-amber-500" />
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Settings history
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Recent changes made to attendance settings
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto mt-3">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] text-slate-400 font-bold bg-slate-50 dark:bg-white/[0.02]">
                                <th className="py-2.5 px-3 w-12 text-center">#</th>
                                <th className="py-2.5 px-3">Changed by</th>
                                <th className="py-2.5 px-3">Changes</th>
                                <th className="py-2.5 px-3">Date & time</th>
                                <th className="py-2.5 px-3 text-center w-16">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-6 text-center text-slate-400">
                                        No recent changes recorded
                                    </td>
                                </tr>
                            ) : (
                                history.map((item, idx) => (
                                    <tr key={item.id || idx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="py-2.5 px-3 text-center text-slate-400 font-bold">
                                            {idx + 1}
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-500 font-bold text-[10px] flex items-center justify-center">
                                                    {item.initials || 'AD'}
                                                </div>
                                                <div>
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                                                        {item.changedBy}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 block">
                                                        {item.role || 'Admin'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-medium">
                                            {item.action || item.changes}
                                        </td>
                                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                                            {item.dateFormatted || item.date}
                                        </td>
                                        <td className="py-2.5 px-3 text-center">
                                            <button
                                                type="button"
                                                onClick={() => setViewingHistoryItem(item)}
                                                className="px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View History Audit Modal */}
            {viewingHistoryItem && (
                <div 
                    onClick={() => setViewingHistoryItem(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
                >
                    <div 
                        onClick={e => e.stopPropagation()}
                        className="bg-white dark:bg-[#121622] rounded-2xl p-5 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-white/10"
                    >
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                            Audit log details
                        </h4>
                        <div className="space-y-2 text-xs">
                            <div>
                                <span className="text-slate-400 block">Admin:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {viewingHistoryItem.changedBy} ({viewingHistoryItem.role})
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 block">Action taken:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {viewingHistoryItem.action || viewingHistoryItem.changes}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 block">Timestamp:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {viewingHistoryItem.dateFormatted || viewingHistoryItem.date}
                                </span>
                            </div>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setViewingHistoryItem(null)}
                                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AttendanceSettingsPage;

