import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

export const useAttendanceSettingsLogic = ({ gym } = {}) => {
    const { showAlert } = useAlert();

    // Resolve Active Gym ID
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

    // Main Settings Form State
    const [settings, setSettings] = useState({
        id: 1,
        gymId: 2,
        branchId: null,
        gymName: 'Fitness Corp International',
        branchName: 'Main Branch',
        branchCode: '',
        openingTime: '06:00',
        closingTime: '23:00',
        restrictCheckinToWorkingHours: true,
        qrEnabled: true,
        qrValidScope: 'This Branch Only',
        preventMultipleOpenSessions: true,
        autoCheckOut: false,
        autoCheckOutHours: 2,
        lateAfterMinutes: 15,
        requireActiveMembership: true,
        showSuccessMessage: true,
        defaultAttendanceMethod: 'Manual',
        defaultAttendanceStatus: 'Present',
        allowManualPastDate: true,
        maxManualBackdateDays: 3,
        requireManualRemarks: false,
        notifyMemberOnCheckin: true,
        sendDailySummary: false,
        notifyAdminOnException: true,
        updatedAtFormatted: '30 Oct 2026, 09:15 AM'
    });

    // QR Code Live Data
    const [qrCode, setQrCode] = useState({
        status: 'Active',
        dynamicToken: '',
        staticToken: '',
        qrPayload: '',
        refreshIntervalSeconds: 60,
        gymName: 'Fitness Corp International'
    });

    // Audit / Settings History List
    const [history, setHistory] = useState([]);

    // Loading & Submitting States
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [viewingHistoryItem, setViewingHistoryItem] = useState(null);

    // Dynamic rotation countdown timer (seconds)
    const [rotationCountdown, setRotationCountdown] = useState(60);
    const timerIntervalRef = useRef(null);

    // Fetch Attendance Settings & Live QR
    const fetchSettings = useCallback(async (isSilent = false) => {
        if (!isSilent) setLoading(true);
        try {
            const res = await api.get('/api/v1/attendance/settings', {
                params: { gymId }
            });

            if (res && (res.success || res.data)) {
                const data = res.data || res;
                if (data.settings) {
                    setSettings(prev => ({
                        ...prev,
                        ...data.settings,
                        openingTime: data.settings.openingTime ? data.settings.openingTime.slice(0, 5) : prev.openingTime,
                        closingTime: data.settings.closingTime ? data.settings.closingTime.slice(0, 5) : prev.closingTime
                    }));
                }
                if (data.qrCode) {
                    setQrCode(data.qrCode);
                }
                if (Array.isArray(data.history)) {
                    setHistory(data.history);
                }
                // Reset rotation countdown to interval
                setRotationCountdown(data.qrCode?.refreshIntervalSeconds || 60);
            }
        } catch (err) {
            console.warn('Failed to fetch attendance settings:', err?.message);
        } finally {
            if (!isSilent) setLoading(false);
        }
    }, [gymId]);

    // Update Single or Multiple Settings (Auto-saves switch / form changes)
    const handleUpdateSettings = async (fieldUpdates) => {
        const nextSettings = { ...settings, ...fieldUpdates };
        setSettings(nextSettings);
        setIsSaving(true);

        try {
            const payload = {
                ...nextSettings,
                openingTime: nextSettings.openingTime.length === 5 ? `${nextSettings.openingTime}:00` : nextSettings.openingTime,
                closingTime: nextSettings.closingTime.length === 5 ? `${nextSettings.closingTime}:00` : nextSettings.closingTime,
                gymId
            };

            const res = await api.put('/api/v1/attendance/settings', payload);
            if (res && (res.success !== false)) {
                showAlert?.('Settings updated successfully', 'success');
                if (res.data) {
                    if (res.data.settings) setSettings(prev => ({ ...prev, ...res.data.settings }));
                    if (res.data.qrCode) setQrCode(res.data.qrCode);
                    if (Array.isArray(res.data.history)) setHistory(res.data.history);
                }
            } else {
                showAlert?.(res?.message || 'Failed to update settings', 'error');
            }
        } catch (err) {
            console.error('Update settings failed:', err);
            showAlert?.(err?.response?.data?.message || err?.message || 'Error saving settings', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // Regenerate Secret Key & Issue New QR Code
    const handleRegenerateQR = async () => {
        setIsRegenerating(true);
        try {
            const res = await api.post('/api/v1/attendance/settings/regenerate-qr', { gymId });
            if (res && res.success !== false) {
                showAlert?.('New QR code generated successfully', 'success');
                if (res.data) {
                    if (res.data.qrCode) setQrCode(res.data.qrCode);
                    if (Array.isArray(res.data.history)) setHistory(res.data.history);
                }
                setRotationCountdown(res.data?.qrCode?.refreshIntervalSeconds || 60);
            } else {
                showAlert?.(res?.message || 'Failed to regenerate QR code', 'error');
            }
        } catch (err) {
            showAlert?.(err?.response?.data?.message || err?.message || 'Error regenerating QR', 'error');
        } finally {
            setIsRegenerating(false);
        }
    };

    // Download QR Code (PNG canvas export)
    const handleDownloadQR = () => {
        const canvas = document.getElementById('attendance-settings-qr-canvas');
        if (!canvas) {
            showAlert?.('QR code canvas not found', 'error');
            return;
        }
        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = `${settings.gymName || 'Gym'}_Official_QR.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        showAlert?.('QR code image downloaded', 'success');
    };

    // Print QR Code
    const handlePrintQR = () => {
        const canvas = document.getElementById('attendance-settings-qr-canvas');
        if (!canvas) {
            showAlert?.('QR code canvas not found', 'error');
            return;
        }
        const qrImage = canvas.toDataURL('image/png');
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Official Facility QR - ${settings.gymName}</title>
                    <style>
                        body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #fff; text-align: center; }
                        .card { border: 2px solid #0f172a; border-radius: 24px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); max-width: 400px; width: 100%; }
                        h1 { margin: 0 0 8px 0; font-size: 24px; color: #0f172a; }
                        p { margin: 0 0 24px 0; font-size: 14px; color: #64748b; }
                        img { width: 280px; height: 280px; border-radius: 12px; }
                        .footer { margin-top: 24px; font-weight: 700; font-size: 13px; color: #f97316; }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h1>${settings.gymName || 'Gym'}</h1>
                        <p>Scan with Member App to Mark Attendance</p>
                        <img src="${qrImage}" />
                        <div class="footer">Official Facility Attendance QR</div>
                    </div>
                    <script>
                        window.onload = function() { window.print(); window.close(); }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    // Initial fetch & 60s rotation timer
    useEffect(() => {
        fetchSettings();

        // 60-second periodic background refresh
        const intervalId = setInterval(() => {
            fetchSettings(true);
        }, 60000);

        // 1-second countdown decrement
        timerIntervalRef.current = setInterval(() => {
            setRotationCountdown(prev => (prev > 1 ? prev - 1 : 60));
        }, 1000);

        return () => {
            clearInterval(intervalId);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        };
    }, [fetchSettings]);

    return {
        settings,
        setSettings,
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
    };
};

