import api from '@/common/utils/api';
import { getStoredCompanyId } from './clientRbac.service';

export const getStoredActiveBranchId = () => {
    try {
        return localStorage.getItem('active_branch_id') || '';
    } catch {
        return '';
    }
};

export const getStoredAvailableBranches = () => {
    try {
        const raw = localStorage.getItem('available_branches');
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const isAllBranchesMode = () => {
    return String(getStoredActiveBranchId()).toUpperCase() === 'ALL';
};

export const setStoredBranchSession = ({ activeBranchId, branches } = {}) => {
    try {
        if (activeBranchId !== undefined && activeBranchId !== null) {
            const val = String(activeBranchId);
            localStorage.setItem('active_branch_id', val);
            if (val.toUpperCase() !== 'ALL' && !Number.isNaN(Number(val))) {
                localStorage.setItem('branch_id', val);
            } else {
                localStorage.removeItem('branch_id');
            }
        }
        if (Array.isArray(branches)) {
            localStorage.setItem('available_branches', JSON.stringify(branches));
        }
    } catch {
        // storage unavailable
    }
};

const appendCompanyQuery = (url, companyId = null) => {
    const cid = companyId || getStoredCompanyId();
    if (!cid) return url;
    return `${url}${url.includes('?') ? '&' : '?'}companyId=${encodeURIComponent(cid)}`;
};

export const branchService = {
    getBranches: async (params = {}) => {
        const query = new URLSearchParams();
        const companyId = params.companyId || getStoredCompanyId();
        if (companyId) query.append('companyId', companyId);
        if (params.status) query.append('status', params.status);
        if (params.search) query.append('search', params.search);
        const qs = query.toString();
        const res = await api.get(`/api/v1/client-company/branches${qs ? `?${qs}` : ''}`);
        return res.data || res;
    },

    getBranchById: async (branchId, companyId = null) => {
        const res = await api.get(appendCompanyQuery(`/api/v1/client-company/branches/${branchId}`, companyId));
        return res.data || res;
    },

    createBranch: async (payload) => {
        const companyId = payload.companyId || getStoredCompanyId();
        const res = await api.post('/api/v1/client-company/branches', {
            ...payload,
            companyId: Number(companyId)
        });
        return res.data || res;
    },

    updateBranch: async (branchId, payload) => {
        const companyId = payload.companyId || getStoredCompanyId();
        const res = await api.put(`/api/v1/client-company/branches/${branchId}`, {
            ...payload,
            companyId: Number(companyId)
        });
        return res.data || res;
    },

    toggleBranchStatus: async (branchId, status, companyId = null) => {
        const cid = companyId || getStoredCompanyId();
        const res = await api.put(appendCompanyQuery(`/api/v1/client-company/branches/${branchId}/status`, cid), {
            status,
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    },

    setMainBranch: async (branchId, companyId = null) => {
        const cid = companyId || getStoredCompanyId();
        const res = await api.put(appendCompanyQuery(`/api/v1/client-company/branches/${branchId}/set-main`, cid), {
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    },

    deleteBranch: async (branchId, companyId = null) => {
        const res = await api.delete(appendCompanyQuery(`/api/v1/client-company/branches/${branchId}`, companyId));
        return res.data || res;
    },

    switchActiveBranch: async (branchId, companyId = null) => {
        const cid = companyId || getStoredCompanyId();
        const res = await api.post(appendCompanyQuery('/api/v1/client-company/branches/switch', cid), {
            branchId,
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    },

    getUserBranches: async (userId, companyId = null) => {
        const res = await api.get(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches`, companyId));
        return res.data || res;
    },

    saveUserBranches: async (userId, branchAssignments, companyId = null) => {
        const cid = companyId || getStoredCompanyId();
        const res = await api.put(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches`, cid), {
            branchAssignments,
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    },

    getUserBranchRights: async (userId, branchId, companyId = null) => {
        const res = await api.get(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches/${branchId}/rights`, companyId));
        return res.data || res;
    },

    saveUserBranchRights: async (userId, branchId, payload, companyId = null) => {
        const cid = companyId || payload?.companyId || getStoredCompanyId();
        const res = await api.post(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches/${branchId}/rights`, cid), {
            ...payload,
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    },

    resetUserBranchRights: async (userId, branchId, companyId = null) => {
        const res = await api.delete(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches/${branchId}/rights`, companyId));
        return res.data || res;
    },

    copyUserBranchRights: async (userId, branchId, sourceBranchId, companyId = null) => {
        const cid = companyId || getStoredCompanyId();
        const res = await api.post(appendCompanyQuery(`/api/v1/client-company/users/${userId}/branches/${branchId}/rights/copy-from`, cid), {
            sourceBranchId: Number(sourceBranchId),
            ...(cid ? { companyId: Number(cid) } : {})
        });
        return res.data || res;
    }
};

export default branchService;
