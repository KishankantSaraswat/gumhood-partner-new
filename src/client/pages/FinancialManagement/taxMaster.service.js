import api from '@/common/utils/api';
import { getStoredCompanyId } from '../../services/clientRbac.service';

const resolveGymId = (gymId) => gymId || getStoredCompanyId() || localStorage.getItem('active_gym_id') || 2;

export const taxMasterService = {
    getTaxes: async ({ gymId, search, isActive, applicableTo, taxType } = {}) => {
        const gId = resolveGymId(gymId);
        const params = new URLSearchParams();
        if (gId) params.append('gymId', gId);
        if (search) params.append('search', search.trim());
        if (isActive !== undefined && isActive !== 'all') params.append('isActive', isActive);
        if (applicableTo && applicableTo !== 'all') params.append('applicableTo', applicableTo);
        if (taxType && taxType !== 'all') params.append('taxType', taxType);

        const qs = params.toString();
        try {
            const res = await api.get(`/api/v1/finance/taxes?${qs}`);
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.get(`/finance/taxes?${qs}`);
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    getActiveTaxes: async ({ gymId, applicableTo } = {}) => {
        const gId = resolveGymId(gymId);
        const params = new URLSearchParams();
        if (gId) params.append('gymId', gId);
        if (applicableTo) params.append('applicableTo', applicableTo);
        const qs = params.toString();

        try {
            const res = await api.get(`/api/v1/finance/taxes/active?${qs}`);
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.get(`/finance/taxes/active?${qs}`);
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    createTax: async (payload, gymId) => {
        const gId = Number(resolveGymId(gymId));
        const body = { ...payload, gymId: gId };
        try {
            const res = await api.post('/api/v1/finance/taxes', body);
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.post('/finance/taxes', body);
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    updateTax: async (id, payload, gymId) => {
        const gId = Number(resolveGymId(gymId));
        const body = { ...payload, gymId: gId };
        try {
            const res = await api.put(`/api/v1/finance/taxes/${id}`, body);
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.put(`/finance/taxes/${id}`, body);
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    toggleTaxStatus: async (id, gymId) => {
        const gId = Number(resolveGymId(gymId));
        try {
            const res = await api.put(`/api/v1/finance/taxes/${id}/toggle-status`, { gymId: gId });
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.put(`/finance/taxes/${id}/toggle-status`, { gymId: gId });
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    setDefaultTax: async (id, gymId) => {
        const gId = Number(resolveGymId(gymId));
        try {
            const res = await api.put(`/api/v1/finance/taxes/${id}/set-default`, { gymId: gId });
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.put(`/finance/taxes/${id}/set-default`, { gymId: gId });
                return fallback.data || fallback;
            }
            throw err;
        }
    },

    deleteTax: async (id, gymId) => {
        const gId = Number(resolveGymId(gymId));
        try {
            const res = await api.delete(`/api/v1/finance/taxes/${id}?gymId=${gId}`);
            return res.data || res;
        } catch (err) {
            if (err.status === 404) {
                const fallback = await api.delete(`/finance/taxes/${id}?gymId=${gId}`);
                return fallback.data || fallback;
            }
            throw err;
        }
    }
};

export default taxMasterService;
