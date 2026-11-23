import api from '@/common/utils/api';
import { getStoredCompanyId } from './clientRbac.service';

/**
 * Service to interact with the Gym Member CRUD endpoints
 * Base routes: /api/v1/members or /members
 */
export const clientMemberService = {
    /**
     * Get paginated members list with optional search, status, and gymId
     */
    getMembers: async ({ gymId, search, status, page = 1, limit = 50 } = {}) => {
        const targetGymId = gymId || getStoredCompanyId();
        const params = new URLSearchParams();
        if (targetGymId) params.append('gymId', targetGymId);
        if (search) params.append('search', search.trim());
        if (status && status !== 'all') params.append('status', status);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);

        const response = await api.get(`/api/v1/members?${params.toString()}`);
        return response.data || response;
    },

    /**
     * Get single member details by ID
     */
    getMemberById: async (id, gymId) => {
        const targetGymId = gymId || getStoredCompanyId();
        const query = targetGymId ? `?gymId=${targetGymId}` : '';
        const response = await api.get(`/api/v1/members/${id}${query}`);
        return response.data || response;
    },

    /**
     * Create a new gym member
     */
    createMember: async (payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post('/api/v1/members', {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Update an existing member
     */
    updateMember: async (id, payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.put(`/api/v1/members/${id}`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Deactivate / delete member
     */
    deleteMember: async (id, gymId) => {
        const targetGymId = gymId || getStoredCompanyId();
        const query = targetGymId ? `?gymId=${targetGymId}` : '';
        const response = await api.delete(`/api/v1/members/${id}${query}`);
        return response.data || response;
    },

    /**
     * Get member's active plan summary, scheduled change, history, gym plans, and taxes
     */
    getPlanSummary: async (id, gymId) => {
        const targetGymId = gymId || getStoredCompanyId();
        const query = targetGymId ? `?gymId=${targetGymId}` : '';
        const response = await api.get(`/api/v1/members/${id}/plan/summary${query}`);
        return response.data || response;
    },

    /**
     * Server-side dry-run preview of plan renew / upgrade / downgrade calculation
     */
    previewPlanAction: async (id, payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post(`/api/v1/members/${id}/plan/preview`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Execute manual plan renewal
     */
    renewMemberPlan: async (id, payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post(`/api/v1/members/${id}/plan/renew`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Execute manual plan upgrade / downgrade
     */
    changeMemberPlan: async (id, payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post(`/api/v1/members/${id}/plan/change`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Cancel a scheduled plan change
     */
    cancelScheduledPlanChange: async (id, changeId, payload = {}) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post(`/api/v1/members/${id}/plan/scheduled/${changeId}/cancel`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    },

    /**
     * Transfer a member from current Home Branch to another branch
     */
    transferMemberBranch: async (id, payload) => {
        const targetGymId = payload.gymId || getStoredCompanyId();
        const response = await api.post(`/api/v1/members/${id}/transfer-branch`, {
            ...payload,
            gymId: Number(targetGymId)
        });
        return response.data || response;
    }
};

export default clientMemberService;
