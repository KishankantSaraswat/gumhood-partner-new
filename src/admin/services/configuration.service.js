import api from '../../common/utils/api';

/**
 * Payment Gateway API Configuration Service
 *
 * Endpoints:
 * - GET    /api/v1/payment-gateways/configurations (?providerId=)
 * - GET    /api/v1/payment-gateways/configurations/:id
 * - POST   /api/v1/payment-gateways/configurations
 * - PUT    /api/v1/payment-gateways/configurations/:id
 * - DELETE /api/v1/payment-gateways/configurations/:id
 */
export const configurationService = {
    /**
     * Get all configurations with optional providerId filter
     */
    getAllConfigurations: async (params = {}) => {
        try {
            const query = new URLSearchParams();
            if (params.providerId) query.append('providerId', params.providerId);
            const qs = query.toString() ? `?${query.toString()}` : '';
            const res = await api.get(`/api/v1/payment-gateways/configurations${qs}`);
            if (Array.isArray(res?.data)) return res.data;
            if (Array.isArray(res)) return res;
            if (Array.isArray(res?.configurations)) return res.configurations;
            return [];
        } catch (err) {
            console.error('Error fetching configurations:', err);
            throw err;
        }
    },

    /**
     * Get single configuration by ID
     */
    getConfigurationById: async (id) => {
        const res = await api.get(`/api/v1/payment-gateways/configurations/${id}`);
        return res?.data || res;
    },

    /**
     * Create a new configuration
     */
    createConfiguration: async (payload) => {
        return await api.post('/api/v1/payment-gateways/configurations', payload);
    },

    /**
     * Update an existing configuration
     */
    updateConfiguration: async (id, payload) => {
        return await api.put(`/api/v1/payment-gateways/configurations/${id}`, payload);
    },

    /**
     * Delete a configuration
     */
    deleteConfiguration: async (id) => {
        return await api.delete(`/api/v1/payment-gateways/configurations/${id}`);
    }
};

export default configurationService;

