import api from '../../common/utils/api';

/**
 * Client Portal & Partner Authentication Service
 */
export const clientAuthService = {
    /**
     * Authenticate client partner / company staff
     * Supports login via email, login_id, or username
     */
    loginWithPassword: async (identifier, password, consent = false) => {
        const cleanId = (identifier || '').trim();
        const payload = {
            email: cleanId,
            login_id: cleanId,
            username: cleanId,
            password,
            consent
        };

        const isSessionActiveErr = (err) => {
            const msg = (err?.message || '').toLowerCase();
            const code = (err?.data?.code || err?.response?.code || '').toLowerCase();
            return (
                err?.status === 409 ||
                code === 'session_active' ||
                msg.includes('already logged') ||
                msg.includes('another device') ||
                msg.includes('another browser') ||
                msg.includes('session active') ||
                msg.includes('active session')
            );
        };

        try {
            return await api.post('/api/v1/client-company/login', payload);
        } catch (clientErr) {
            if (isSessionActiveErr(clientErr)) throw clientErr;
            if (clientErr.status !== 404 && !clientErr.message?.includes('Cannot POST')) {
                throw clientErr;
            }
            try {
                return await api.post('/client-company/login', payload);
            } catch (fallbackErr) {
                if (isSessionActiveErr(fallbackErr)) throw fallbackErr;
                if (fallbackErr.status !== 404 && !fallbackErr.message?.includes('Cannot POST')) {
                    throw fallbackErr;
                }
                try {
                    return await api.post('/client/login', payload);
                } catch (err3) {
                    if (isSessionActiveErr(err3)) throw err3;
                    return await api.post('/auth/login', {
                        email: cleanId,
                        password,
                        role: 'GymOwner',
                        consent
                    });
                }
            }
        }
    },

    /**
     * Fetch authenticated client profile / session context (/me)
     */
    getProfileMe: async () => {
        try {
            return await api.get('/api/v1/client-company/me');
        } catch {
            return await api.get('/client-company/me');
        }
    },

    /**
     * Direct Client Company Staff login
     */
    loginClientCompany: async (identifier, password, consent = false) => {
        const cleanId = (identifier || '').trim();
        const payload = {
            email: cleanId,
            login_id: cleanId,
            username: cleanId,
            password,
            consent
        };
        try {
            return await api.post('/api/v1/client-company/login', payload);
        } catch {
            return await api.post('/client-company/login', payload);
        }
    },

    /**
     * Request Login OTP (Company Partner)
     * POST /api/v1/company/login/otp/request (or /company/login/otp/request)
     */
    requestLoginOtp: async (email) => {
        const payload = { email: (email || '').trim() };
        try {
            return await api.post('/api/v1/company/login/otp/request', payload);
        } catch {
            try {
                return await api.post('/company/login/otp/request', payload);
            } catch {
                return await api.post('/auth/login/otp/request', payload);
            }
        }
    },

    /**
     * Verify Login OTP & Complete Login
     * POST /api/v1/company/login/otp/verify (or /company/login-with-otp)
     */
    verifyLoginOtp: async (email, otp) => {
        const payload = { email: (email || '').trim(), otp: (otp || '').trim() };
        try {
            return await api.post('/api/v1/company/login/otp/verify', payload);
        } catch {
            try {
                return await api.post('/company/login/otp/verify', payload);
            } catch {
                try {
                    return await api.post('/company/login-with-otp', payload);
                } catch {
                    return await api.post('/auth/login-with-otp', payload);
                }
            }
        }
    },

    /**
     * Request an OTP for password recovery (Company Partner)
     * POST /api/v1/company/password/forgot (or /company/password/forgot)
     */
    sendForgotPasswordOtp: async (email) => {
        const payload = { email: (email || '').trim() };
        try {
            return await api.post('/api/v1/company/password/forgot', payload);
        } catch {
            try {
                return await api.post('/company/password/forgot', payload);
            } catch {
                return await api.post('/auth/password/forgot', payload);
            }
        }
    },

    /**
     * Verify password recovery OTP
     * POST /api/v1/company/password/verify-otp (or /company/password/verify-otp)
     * Returns: { success, message, resetSessionId }
     */
    verifyResetOtp: async (email, otp) => {
        const payload = { email: (email || '').trim(), otp: (otp || '').trim() };
        try {
            return await api.post('/api/v1/company/password/verify-otp', payload);
        } catch {
            try {
                return await api.post('/company/password/verify-otp', payload);
            } catch {
                return await api.post('/auth/password/verify-reset-otp', payload);
            }
        }
    },

    /**
     * Reset password with resetSessionId
     * PUT /api/v1/company/password/reset (or /company/password/reset)
     */
    resetPasswordWithSession: async (resetSessionId, newPassword, confirmPassword) => {
        const payload = {
            resetSessionId,
            newPassword,
            confirmPassword: confirmPassword || newPassword
        };
        try {
            return await api.put('/api/v1/company/password/reset', payload);
        } catch {
            try {
                return await api.put('/company/password/reset', payload);
            } catch {
                return await api.put('/auth/password/reset', {
                    resetSessionId,
                    password: newPassword,
                    confirmPassword: confirmPassword || newPassword
                });
            }
        }
    },

    /**
     * Update Password (Logged-In Partner)
     * PUT /api/v1/company/password/update (or /company/password/update)
     * Requires Authorization Bearer header
     */
    updatePassword: async (oldPassword, newPassword, confirmPassword) => {
        const payload = {
            oldPassword,
            newPassword,
            confirmPassword: confirmPassword || newPassword
        };
        try {
            return await api.put('/api/v1/company/password/update', payload);
        } catch {
            return await api.put('/company/password/update', payload);
        }
    },

    /**
     * Legacy reset password with token fallback
     */
    resetPassword: async (token, newPassword) => {
        return await api.post('/auth/password/reset', {
            token,
            password: newPassword
        });
    },

    /**
     * Clear client session
     */
    logout: () => {
        localStorage.removeItem('gymshood_token');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('company');
        localStorage.removeItem('client_company');
        localStorage.removeItem('group');
        localStorage.removeItem('role');
        localStorage.removeItem('user_rights');
        localStorage.removeItem('client_menus');
        localStorage.removeItem('active_gym_id');
        localStorage.removeItem('gym_id');
        localStorage.removeItem('active_branch_id');
        localStorage.removeItem('branch_id');
        localStorage.removeItem('available_branches');
        window.location.href = '/login';
    }
};

export default clientAuthService;
