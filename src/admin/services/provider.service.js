import api from '../../common/utils/api';

/**
 * Payment Gateway Provider API Service
 * 
 * Endpoints:
 * - GET    /api/v1/payment-gateways/providers
 * - POST   /api/v1/payment-gateways/providers
 * - PUT    /api/v1/payment-gateways/providers/:id
 * - DELETE /api/v1/payment-gateways/providers/:id
 */
export const providerService = {
    /**
     * Get all providers
     */
    getAllProviders: async () => {
        try {
            const res = await api.get('/api/v1/payment-gateways/providers');
            if (Array.isArray(res?.data)) return res.data;
            if (Array.isArray(res)) return res;
            if (Array.isArray(res?.providers)) return res.providers;
            return [];
        } catch (err) {
            console.error('Error fetching providers:', err);
            throw err;
        }
    },

    /**
     * Create a new provider
     */
    createProvider: async (payload) => {
        return await api.post('/api/v1/payment-gateways/providers', payload);
    },

    /**
     * Update an existing provider
     */
    updateProvider: async (id, payload) => {
        return await api.put(`/api/v1/payment-gateways/providers/${id}`, payload);
    },

    /**
     * Delete a provider
     */
    deleteProvider: async (id) => {
        return await api.delete(`/api/v1/payment-gateways/providers/${id}`);
    }
};

export default providerService;

