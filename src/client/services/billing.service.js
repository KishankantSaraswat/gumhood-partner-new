import api from '@/common/utils/api';

export const billingService = {
    getOverview: async () => {
        return await api.get('/api/v1/partner-subscription/overview');
    },

    previewPlanAction: async ({ targetPlanId, actionType = 'renew', cycles = 1 }) => {
        return await api.post('/api/v1/partner-subscription/preview', {
            targetPlanId: Number(targetPlanId),
            actionType,
            cycles: Number(cycles || 1)
        });
    },

    initiateCheckout: async ({ targetPlanId, actionType = 'renew', cycles = 1, returnUrl }) => {
        return await api.post('/api/v1/partner-subscription/checkout', {
            targetPlanId: Number(targetPlanId),
            actionType,
            cycles: Number(cycles || 1),
            returnUrl: returnUrl || (typeof window !== 'undefined' ? `${window.location.origin}/payment/status` : undefined)
        });
    },

    verifyCheckout: async (payload) => {
        return await api.post('/api/v1/partner-subscription/verify', payload);
    },

    getInvoices: async (params = {}) => {
        return await api.get('/api/v1/partner-subscription/invoices', { params });
    },

    getInvoiceById: async (id) => {
        const res = await api.get(`/api/v1/partner-subscription/invoices/${id}`);
        return res.invoice || res;
    }
};

export default billingService;
