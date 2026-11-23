import React from 'react';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft, ShieldCheck, KeyRound, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { AnimatedTabs, ConfirmDialog, OtpInput } from '../../../common';
import { useClientLoginLogic, AUTH_TABS } from './login.logic';

const FORGOT_STEPS = [
    { step: 1, label: 'Email' },
    { step: 2, label: 'Verify OTP' },
    { step: 3, label: 'New Password' }
];

/**
 * Client Portal Login Page
 * Supports Password Login, OTP Login, and Modern In-Place Forgot/Reset Password
 */
export const LoginPage = () => {
    const {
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
        navigateTo
    } = useClientLoginLogic();

    return (
        <div className="auth-page-container">
            <div className="auth-content-wrapper">
                <div className="auth-card animate-scale-up">
                    
                    {/* Header */}
                    <div className="text-center mb-6">
                        {authMode === 'forgot_password' ? (
                            <>
                                <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3 shadow-inner">
                                    <KeyRound className="w-6 h-6 stroke-[2.2]" />
                                </div>
                                <h2 className="auth-card-title !tracking-widest">
                                    Reset Password
                                </h2>
                                <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
                                    {forgotStep === 1 && 'Enter your registered email to receive an OTP'}
                                    {forgotStep === 2 && `Enter the 6-digit code sent to ${formData.forgotEmail}`}
                                    {forgotStep === 3 && 'Create a strong new password for your account'}
                                </p>
                            </>
                        ) : (
                            <>
                                <h2 className="auth-card-title">
                                    Account Login
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    GymsHood Partner &amp; Facility Management
                                </p>
                            </>
                        )}
                        <div className="auth-card-divider" />
                    </div>

                    {/* Animated Tab Switcher (Only visible in normal login mode) */}
                    {authMode !== 'forgot_password' && (
                        <div className="mb-5">
                            <AnimatedTabs
                                tabs={AUTH_TABS}
                                activeTab={authMode}
                                onChange={handleTabChange}
                                layoutId="loginAuthModeTab"
                            />
                        </div>
                    )}

                    {/* Feedback Messages */}
                    {error && (
                        <div className="form-alert-error animate-fade-in mb-4">
                            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                            <span>{error}</span>
                        </div>
                    )}
                    {message && (
                        <div className="form-alert-success animate-fade-in mb-4">
                            <Check className="w-4 h-4 shrink-0 text-emerald-600 stroke-[2.5] mt-0.5" />
                            <span>{message}</span>
                        </div>
                    )}

                    {/* ─── 1. Password Login Form ─── */}
                    {authMode === 'password' && (
                        <form onSubmit={handlePasswordLogin} className="space-y-4" autoComplete="off">
                            <div>
                                <label className="form-label">
                                    Username / Email ID <span className="form-label-required">*</span>
                                </label>
                                <div className="form-input-wrapper">
                                    <div className="form-input-icon">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <input
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Enter registered email or username"
                                        required
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        disabled={loading}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="form-label !mb-0">
                                        Password <span className="form-label-required">*</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={openForgotPassword}
                                        className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline cursor-pointer"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <div className="form-input-wrapper">
                                    <div className="form-input-icon">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="Enter your password"
                                        required
                                        value={formData.password}
                                        onChange={(e) => handleInputChange('password', e.target.value)}
                                        disabled={loading}
                                        className="form-input form-input-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        className="form-password-toggle form-toggle-password-btn"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="form-submit-btn btn-submit-primary"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Authenticating...
                                    </span>
                                ) : (
                                    'Secure Login'
                                )}
                            </button>
                        </form>
                    )}

                    {/* ─── 2. OTP Login Form ─── */}
                    {authMode === 'otp' && (
                        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4" autoComplete="off">
                            <div>
                                <label className="form-label">
                                    Email or Phone <span className="form-label-required">*</span>
                                </label>
                                <div className="form-input-wrapper">
                                    <div className="form-input-icon">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <input
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Enter registered email or mobile"
                                        required
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        disabled={loading || otpSent}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            {otpSent && (
                                <div className="animate-fade-in space-y-2">
                                    <label className="form-label">
                                        Enter 6-Digit OTP <span className="form-label-required">*</span>
                                    </label>
                                    <OtpInput
                                        length={6}
                                        value={formData.otp}
                                        onChange={(val) => handleInputChange('otp', val)}
                                        disabled={loading}
                                        autoFocus
                                    />
                                    <div className="pt-1 flex items-center justify-between text-xs">
                                        <button
                                            type="button"
                                            onClick={() => setOtpSent(false)}
                                            className="text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                                        >
                                            Change email
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            disabled={loading}
                                            className="text-orange-600 hover:text-orange-700 font-bold hover:underline cursor-pointer flex items-center gap-1"
                                        >
                                            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                                            <span>Resend OTP</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="form-submit-btn btn-submit-primary"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Processing...
                                    </span>
                                ) : otpSent ? (
                                    'Verify OTP & Enter'
                                ) : (
                                    'Send Security Code'
                                )}
                            </button>
                        </form>
                    )}

                    {/* ─── 3. In-Place Forgot Password Flow ─── */}
                    {authMode === 'forgot_password' && (
                        <div className="space-y-4">
                            {/* Segmented Stepper Bar */}
                            <div className="flex items-center justify-between p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/80 mb-5">
                                {FORGOT_STEPS.map((item) => {
                                    const isCompleted = forgotStep > item.step;
                                    const isCurrent = forgotStep === item.step;

                                    return (
                                        <div
                                            key={item.step}
                                            className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all duration-200 select-none ${
                                                isCurrent
                                                    ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-orange-600 text-white shadow-sm'
                                                    : isCompleted
                                                        ? 'text-emerald-700 bg-emerald-500/10'
                                                        : 'text-slate-500'
                                            }`}
                                        >
                                            <span
                                                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                                    isCurrent
                                                        ? 'bg-white/25 text-white'
                                                        : isCompleted
                                                            ? 'bg-emerald-500 text-white'
                                                            : 'bg-slate-200 text-slate-600'
                                                }`}
                                            >
                                                {isCompleted ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : item.step}
                                            </span>
                                            <span className="truncate">{item.label}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Sub-step 1: Request OTP */}
                            {forgotStep === 1 && (
                                <form onSubmit={handleRequestForgotOtp} className="space-y-4" autoComplete="off">
                                    <div>
                                        <label className="form-label">
                                            Registered Email Address <span className="form-label-required">*</span>
                                        </label>
                                        <div className="form-input-wrapper">
                                            <div className="form-input-icon">
                                                <Mail className="w-4 h-4" />
                                            </div>
                                            <input
                                                type="email"
                                                autoComplete="off"
                                                required
                                                placeholder="Enter your registered email"
                                                value={formData.forgotEmail}
                                                onChange={(e) => handleInputChange('forgotEmail', e.target.value)}
                                                disabled={loading}
                                                className="form-input"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || !formData.forgotEmail}
                                        className="form-submit-btn btn-submit-primary"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Sending OTP...
                                            </span>
                                        ) : (
                                            'Send Reset OTP'
                                        )}
                                    </button>
                                </form>
                            )}

                            {/* Sub-step 2: Verify OTP */}
                            {forgotStep === 2 && (
                                <form onSubmit={handleVerifyForgotOtp} className="space-y-4" autoComplete="off">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="form-label !mb-0">
                                                6-Digit Security Code <span className="form-label-required">*</span>
                                            </label>
                                            <span className="text-[11px] text-slate-400">Valid for 10 mins</span>
                                        </div>
                                        <OtpInput
                                            length={6}
                                            value={formData.forgotOtp}
                                            onChange={(val) => handleInputChange('forgotOtp', val)}
                                            disabled={loading}
                                            autoFocus
                                        />
                                        <div className="pt-1 flex items-center justify-between text-xs">
                                            <button
                                                type="button"
                                                onClick={() => setForgotStep(1)}
                                                className="text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                                            >
                                                Change email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleRequestForgotOtp}
                                                disabled={loading}
                                                className="text-orange-600 hover:text-orange-700 font-bold hover:underline cursor-pointer flex items-center gap-1"
                                            >
                                                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                                                <span>Resend OTP</span>
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || formData.forgotOtp?.length !== 6}
                                        className="form-submit-btn btn-submit-primary"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Verifying OTP...
                                            </span>
                                        ) : (
                                            'Verify & Continue'
                                        )}
                                    </button>
                                </form>
                            )}

                            {/* Sub-step 3: Set New Password */}
                            {forgotStep === 3 && (
                                <form onSubmit={handleCompletePasswordReset} className="space-y-4" autoComplete="off">
                                    <div>
                                        <label className="form-label">
                                            New Password <span className="form-label-required">*</span>
                                        </label>
                                        <div className="form-input-wrapper">
                                            <div className="form-input-icon">
                                                <Lock className="w-4 h-4" />
                                            </div>
                                            <input
                                                type={showNewPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                                placeholder="Enter new password (min. 6 characters)"
                                                value={formData.newPassword}
                                                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                                                disabled={loading}
                                                className="form-input form-input-password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="form-password-toggle form-toggle-password-btn"
                                            >
                                                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="form-label">
                                            Confirm New Password <span className="form-label-required">*</span>
                                        </label>
                                        <div className="form-input-wrapper">
                                            <div className="form-input-icon">
                                                <Lock className="w-4 h-4" />
                                            </div>
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                                placeholder="Re-enter your new password"
                                                value={formData.confirmPassword}
                                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                                disabled={loading}
                                                className="form-input form-input-password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="form-password-toggle form-toggle-password-btn"
                                            >
                                                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || !formData.newPassword || !formData.confirmPassword}
                                        className="form-submit-btn btn-submit-primary"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Updating Password...
                                            </span>
                                        ) : (
                                            'Reset & Login'
                                        )}
                                    </button>
                                </form>
                            )}

                            {/* Back to Login Link */}
                            <div className="text-center pt-2">
                                <button
                                    type="button"
                                    onClick={backToLogin}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-orange-600 hover:bg-orange-50/50 transition-all cursor-pointer"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Back to Login</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Footer Nav */}
                    {authMode !== 'forgot_password' && (
                        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-500">
                            <p>
                                Don't have a Partner account?{' '}
                                <button
                                    type="button"
                                    onClick={() => navigateTo('/signup')}
                                    className="font-bold text-orange-600 hover:text-orange-700 hover:underline cursor-pointer"
                                >
                                    Sign Up as Gym Partner
                                </button>
                            </p>
                            <p className="text-[11px] text-slate-400">
                                Super Administrator?{' '}
                                <button
                                    type="button"
                                    onClick={() => navigateTo('/admin/login')}
                                    className="font-bold text-slate-600 hover:text-orange-600 hover:underline cursor-pointer"
                                >
                                    Admin Portal &rarr;
                                </button>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Concurrent Session Override Dialog */}
            <ConfirmDialog
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleConfirmSessionOverride}
                title="Confirm"
                message={confirmMessage || "You are already Logged on another browser/device.\nDo you want to Log in here?"}
                confirmText="Yes"
                cancelText="Cancel"
                type="warning"
            />
        </div>
    );
};

export default LoginPage;
