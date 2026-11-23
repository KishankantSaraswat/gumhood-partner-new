import api from '../../common/utils/api';

/**
 * Payment Gateway API Account Service
 * 
 * Endpoints:
 * - GET    /api/v1/payment-gateways/accounts (?search= &providerId= &status=)
 * - GET    /api/v1/payment-gateways/accounts/:id
 * - POST   /api/v1/payment-gateways/accounts
 * - PUT    /api/v1/payment-gateways/accounts/:id
 * - DELETE /api/v1/payment-gateways/accounts/:id
 */
export const accountService = {
    /**
     * Get all accounts with optional search & filter params
     */
    getAllAccounts: async (params = {}) => {
        try {
            const query = new URLSearchParams();
            if (params.search) query.append('search', params.search);
            if (params.providerId && params.providerId !== 'all') query.append('providerId', params.providerId);
            if (params.status !== undefined && params.status !== 'all') query.append('status', params.status);
            
            const qs = query.toString() ? `?${query.toString()}` : '';
            const res = await api.get(`/api/v1/payment-gateways/accounts${qs}`);
            if (Array.isArray(res?.data)) return res.data;
            if (Array.isArray(res)) return res;
            if (Array.isArray(res?.accounts)) return res.accounts;
            return [];
        } catch (err) {
            console.error('Error fetching accounts:', err);
            throw err;
        }
    },

    /**
     * Get single account by ID
     */
    getAccountById: async (id) => {
        const res = await api.get(`/api/v1/payment-gateways/accounts/${id}`);
        return res?.data || res;
    },

    /**
     * Create new payment account
     */
    createAccount: async (payload) => {
        return await api.post('/api/v1/payment-gateways/accounts', payload);
    },

    /**
     * Update existing account
     */
    updateAccount: async (id, payload) => {
        return await api.put(`/api/v1/payment-gateways/accounts/${id}`, payload);
    },

    /**
     * Delete account
     */
    deleteAccount: async (id) => {
        return await api.delete(`/api/v1/payment-gateways/accounts/${id}`);
    }
};

export default accountService;

