import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notifyCompanySettingsUpdated } from '@/common';
import { clientAuthService } from '../../services/auth.service';

export const AUTH_TABS = [
    { id: 'password', label: 'Password' },
    { id: 'otp', label: 'OTP Login' }
];

/**
 * Client Portal Login Business Logic Hook
 * Includes in-place Forgot & Reset Password steps without page navigation
 */
export function useClientLoginLogic() {
    const navigate = useNavigate();

    // Mode: 'password' | 'otp' | 'forgot_password'
    const [authMode, setAuthMode] = useState('password');

    // Forgot password sub-step: 1: Request OTP, 2: Verify OTP, 3: Set New Password
    const [forgotStep, setForgotStep] = useState(1);
    const [resetSessionId, setResetSessionId] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        otp: '',
        // Forgot password fields
        forgotEmail: '',
        forgotOtp: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmMessage, setConfirmMessage] = useState('You are already Logged on another browser/device.\nDo you want to Log in here?');

    const handleTabChange = (mode) => {
        setAuthMode(mode);
        setError('');
        setMessage('');
    };

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    // Switch into in-place Forgot Password mode
    const openForgotPassword = () => {
        setAuthMode('forgot_password');
        setForgotStep(1);
        setResetSessionId('');
        setError('');
        setMessage('');
        // Pre-fill forgotEmail from login email if available
        if (formData.email) {
            setFormData(prev => ({
                ...prev,
                forgotEmail: prev.email,
                forgotOtp: '',
                newPassword: '',
                confirmPassword: ''
            }));
        }
    };

    // Return back to password login mode
    const backToLogin = () => {
        setAuthMode('password');
        setForgotStep(1);
        setResetSessionId('');
        setError('');
        setMessage('');
    };

    /* ─── 1. Password Login ─── */
    const performLogin = async (consent = false) => {
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await clientAuthService.loginWithPassword(
                formData.email.trim(),
                formData.password,
                consent
            );

            // Backend asks for confirmation if already logged in elsewhere
            if (
                data?.requireConsent ||
                data?.require_consent ||
                data?.isAlreadyLoggedIn ||
                data?.data?.requireConsent ||
                data?.data?.require_consent ||
                data?.code === 'SESSION_ACTIVE' ||
                data?.data?.code === 'SESSION_ACTIVE'
            ) {
                const backendMsg = data.message || data.data?.message;
                setConfirmMessage(backendMsg || 'You are already Logged on another browser/device.\nDo you want to Log in here?');
                setShowConfirm(true);
                setLoading(false);
                return;
            }

            if (!data.success && !data.token) throw new Error(data.message || 'Login failed');

            localStorage.clear();
            const token = data.token || 'client_session_token';
            localStorage.setItem('gymshood_token', token);
            localStorage.setItem('token', token);

            if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
                const userTheme = data.user.themeColor || data.user.theme_color;
                if (userTheme) localStorage.setItem('gym_app_theme', userTheme);
                const userMode = data.user.themeMode || data.user.theme_mode;
                if (userMode) localStorage.setItem('gym_theme_mode', userMode);
            }
            if (data.company || data.company_details) {
                const companyData = data.company || data.company_details;
                localStorage.setItem('company', JSON.stringify(companyData));
                localStorage.setItem('client_company', JSON.stringify(companyData));
                notifyCompanySettingsUpdated(companyData);
            }
            if (data.group) {
                localStorage.setItem('group', JSON.stringify(data.group));
            }
            const role = data.group?.group_name || (data.user?.isCompanyOwner ? 'Company Owner' : 'Club Manager');
            localStorage.setItem('role', role);

            if (data.rights || data.effective_rights) {
                const rightsData = data.rights || data.effective_rights;
                localStorage.setItem('rights', JSON.stringify(rightsData));
                localStorage.setItem('user_rights', JSON.stringify(rightsData));
            }
            if (data.menus) {
                localStorage.setItem('menus', JSON.stringify(data.menus));
                localStorage.setItem('client_menus', JSON.stringify(data.menus));
            }
            if (data.gym_id || data.user?.gym_id || data.company?.id) {
                localStorage.setItem('active_gym_id', data.gym_id || data.user?.gym_id || data.company?.id);
                localStorage.setItem('gym_id', data.gym_id || data.user?.gym_id || data.company?.id);
            }
            const resolvedActiveBranch = data.activeBranchId ?? data.branch_id ?? data.user?.branch_id;
            if (resolvedActiveBranch !== undefined && resolvedActiveBranch !== null && resolvedActiveBranch !== '') {
                const branchStr = String(resolvedActiveBranch);
                localStorage.setItem('active_branch_id', branchStr);
                if (branchStr.toUpperCase() !== 'ALL' && !Number.isNaN(Number(branchStr))) {
                    localStorage.setItem('branch_id', branchStr);
                } else {
                    localStorage.removeItem('branch_id');
                }
            }
            if (Array.isArray(data.branches)) {
                localStorage.setItem('available_branches', JSON.stringify(data.branches));
            }

            window.location.href = '/dashboard';
        } catch (err) {
            console.error('Login error:', err);
            const errMsg = (err.message || '').toLowerCase();
            const errCode = (err.code || err.response?.code || err.data?.code || err.response?.data?.code || '').toLowerCase();
            const status = err.status || err.response?.status;
            const respMsg = (err.response?.message || err.data?.message || err.response?.data?.message || '').toLowerCase();
            
            if (
                status === 409 ||
                errCode === 'session_active' ||
                errMsg.includes('already logged') ||
                errMsg.includes('another device') ||
                errMsg.includes('another browser') ||
                errMsg.includes('session active') ||
                errMsg.includes('active session') ||
                respMsg.includes('already logged') ||
                respMsg.includes('another device') ||
                respMsg.includes('another browser') ||
                respMsg.includes('session active') ||
                respMsg.includes('active session')
            ) {
                const backendMsg = err.response?.message || err.data?.message || err.message;
                setConfirmMessage(backendMsg || 'You are already Logged on another browser/device.\nDo you want to Log in here?');
                setShowConfirm(true);
            } else {
                setError(err.message || 'Login failed. Please check credentials.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        await performLogin(false);
    };

    const handleConfirmSessionOverride = async () => {
        setShowConfirm(false);
        if (authMode === 'password') {
            await performLogin(true);
        } else {
            await performVerifyOtp(true);
        }
    };

    /* ─── 2. OTP Login ─── */
    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!formData.email) {
            setError('Please enter your email or phone number');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const res = await clientAuthService.requestLoginOtp(formData.email);
            setOtpSent(true);
            setMessage(res.message || 'Login OTP sent successfully to your email.');
        } catch (err) {
            console.error('Send OTP error:', err);
            setError(err.message || 'Could not dispatch Login OTP.');
        } finally {
            setLoading(false);
        }
    };

    const performVerifyOtp = async (consent = false) => {
        if (!formData.otp) {
            setError('Please enter the OTP');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await clientAuthService.verifyLoginOtp(formData.email, formData.otp);

            if (
                data?.requireConsent ||
                data?.require_consent ||
                data?.isAlreadyLoggedIn ||
                data?.data?.requireConsent ||
                data?.data?.require_consent ||
                data?.code === 'SESSION_ACTIVE' ||
                data?.data?.code === 'SESSION_ACTIVE'
            ) {
                const backendMsg = data.message || data.data?.message;
                setConfirmMessage(backendMsg || 'You are already Logged on another browser/device.\nDo you want to Log in here?');
                setShowConfirm(true);
                setLoading(false);
                return;
            }

            if (!data.success && !data.token) {
                throw new Error(data.message || 'Login failed with OTP');
            }

            localStorage.clear();
            const token = data.token || 'client_session_token';
            localStorage.setItem('gymshood_token', token);
            localStorage.setItem('token', token);

            if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
                const userTheme = data.user.themeColor || data.user.theme_color;
                if (userTheme) localStorage.setItem('gym_app_theme', userTheme);
                const userMode = data.user.themeMode || data.user.theme_mode;
                if (userMode) localStorage.setItem('gym_theme_mode', userMode);
            }
            if (data.company || data.company_details) {
                const companyData = data.company || data.company_details;
                localStorage.setItem('company', JSON.stringify(companyData));
                localStorage.setItem('client_company', JSON.stringify(companyData));
                notifyCompanySettingsUpdated(companyData);
            }
            if (data.group) {
                localStorage.setItem('group', JSON.stringify(data.group));
            }
            const role = data.role || data.group?.group_name || (data.user?.isCompanyOwner ? 'Company Owner' : 'GymOwner');
            localStorage.setItem('role', role);

            if (data.session_id) {
                localStorage.setItem('session_id', data.session_id);
            }
            if (data.rights || data.effective_rights) {
                const rightsData = data.rights || data.effective_rights;
                localStorage.setItem('rights', JSON.stringify(rightsData));
                localStorage.setItem('user_rights', JSON.stringify(rightsData));
            }
            if (data.menus) {
                localStorage.setItem('menus', JSON.stringify(data.menus));
                localStorage.setItem('client_menus', JSON.stringify(data.menus));
            }
            if (data.gym_id || data.user?.gym_id || data.company?.id) {
                localStorage.setItem('active_gym_id', data.gym_id || data.user?.gym_id || data.company?.id);
                localStorage.setItem('gym_id', data.gym_id || data.user?.gym_id || data.company?.id);
            }
            const resolvedActiveBranch = data.activeBranchId ?? data.branch_id ?? data.user?.branch_id;
            if (resolvedActiveBranch !== undefined && resolvedActiveBranch !== null && resolvedActiveBranch !== '') {
                const branchStr = String(resolvedActiveBranch);
                localStorage.setItem('active_branch_id', branchStr);
                if (branchStr.toUpperCase() !== 'ALL' && !Number.isNaN(Number(branchStr))) {
                    localStorage.setItem('branch_id', branchStr);
                } else {
                    localStorage.removeItem('branch_id');
                }
            }
            if (Array.isArray(data.branches)) {
                localStorage.setItem('available_branches', JSON.stringify(data.branches));
            }

            window.location.href = '/dashboard';
        } catch (err) {
            console.error('Verify OTP error:', err);
            setError(err.message || 'Invalid or expired OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        await performVerifyOtp(false);
    };

    /* ─── 3. In-Place Forgot Password Flow ─── */
    // Step 1: Request Reset OTP
    const handleRequestForgotOtp = async (e) => {
        e.preventDefault();
        if (!formData.forgotEmail?.trim()) {
            setError('Please enter your registered email address');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await clientAuthService.sendForgotPasswordOtp(formData.forgotEmail);
            setMessage(data.message || 'Password reset OTP has been sent to your email.');
            setForgotStep(2); // Advance to verify OTP
        } catch (err) {
            setError(err.message || 'Could not send reset OTP. Please check the email.');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify Reset OTP
    const handleVerifyForgotOtp = async (e) => {
        e.preventDefault();
        if (!formData.forgotOtp || formData.forgotOtp.trim().length !== 6) {
            setError('Please enter the 6-digit OTP');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await clientAuthService.verifyResetOtp(formData.forgotEmail, formData.forgotOtp);
            const sessionId = data.resetSessionId || data.data?.resetSessionId || data.sessionId;
            if (!sessionId) {
                throw new Error('Verification failed to return a reset session ID');
            }

            setResetSessionId(sessionId);
            setMessage(data.message || 'OTP verified successfully. Set your new password.');
            setForgotStep(3); // Advance to new password
        } catch (err) {
            setError(err.message || 'Invalid or expired OTP.');
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Complete Reset Password
    const handleCompletePasswordReset = async (e) => {
        e.preventDefault();
        if (!formData.newPassword) {
            setError('Please enter a new password');
            return;
        }
        if (formData.newPassword.length < 6) {
            setError('New password must be at least 6 characters long');
            return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await clientAuthService.resetPasswordWithSession(
                resetSessionId,
                formData.newPassword,
                formData.confirmPassword
            );

            setMessage(data.message || 'Password updated successfully! You can now log in.');
            // Pre-fill login password & return to login mode
            setFormData(prev => ({
                ...prev,
                email: prev.forgotEmail || prev.email,
                password: prev.newPassword,
                forgotOtp: '',
                newPassword: '',
                confirmPassword: ''
            }));

            setTimeout(() => {
                backToLogin();
            }, 1800);
        } catch (err) {
            setError(err.message || 'Failed to update password.');
        } finally {
            setLoading(false);
        }
    };

    return {
        authMode,
        forgotStep,
        setForgotStep,
        formData,
        showPassword,
        showNewPassword,
        showConfirmPassword,
        setShowNewPassword,
        setShowConfirmPassword,
        loading,
        otpSent,
        error,
        message,
        showConfirm,
        setShowConfirm,
        confirmMessage,
        handleConfirmSessionOverride,
        handleTabChange,
        handleInputChange,
        togglePasswordVisibility,
        handlePasswordLogin,
        handleSendOtp,
        handleVerifyOtp,
        setOtpSent,
        openForgotPassword,
        backToLogin,
        handleRequestForgotOtp,
        handleVerifyForgotOtp,
        handleCompletePasswordReset,
        navigateTo: navigate
    };
}

export default useClientLoginLogic;
