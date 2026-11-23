import api from '../../common/utils/api';

const buildQuery = (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '' && val !== 'all') {
            query.append(key, String(val));
        }
    });
    const qs = query.toString();
    return qs ? `?${qs}` : '';
};

export const platformBillingService = {
    // =========================================================================
    // 1. ADMIN SAAS PLAN MASTER
    // =========================================================================
    getAllPlans: async (params = {}) => {
        const qs = buildQuery(params);
        const res = await api.get(`/api/v1/admin-plans/all${qs}`);
        return res.plans || [];
    },

    getPlanById: async (id) => {
        const res = await api.get(`/api/v1/admin-plans/${id}`);
        return res.plan || res;
    },

    createPlan: async (payload) => {
        return await api.post('/api/v1/admin-plans/create', payload);
    },

    updatePlan: async (id, payload) => {
        return await api.put(`/api/v1/admin-plans/update/${id}`, payload);
    },

    deletePlan: async (id) => {
        return await api.delete(`/api/v1/admin-plans/delete/${id}`);
    },

    getPlanRights: async (id) => {
        return await api.get(`/api/v1/admin-plans/${id}/rights`);
    },

    savePlanRights: async (id, rights, syncSubscribedCompanies = false) => {
        return await api.post(`/api/v1/admin-plans/${id}/rights`, {
            rights,
            syncSubscribedCompanies
        });
    },

    // =========================================================================
    // 2. CLIENT COMPANY SUBSCRIPTIONS & EXPIRY MANAGEMENT
    // =========================================================================
    getSubscriptions: async (params = {}) => {
        const qs = buildQuery(params);
        return await api.get(`/api/v1/admin/billing/subscriptions${qs}`);
    },

    assignPlan: async (payload) => {
        return await api.post('/api/v1/admin/billing/subscriptions/assign', payload);
    },

    previewSubscriptionAction: async (companyId, payload) => {
        return await api.post(`/api/v1/admin/billing/subscriptions/${companyId}/preview`, payload);
    },

    renewOrChangePlan: async (companyId, payload) => {
        return await api.post(`/api/v1/admin/billing/subscriptions/${companyId}/renew`, payload);
    },

    extendSubscription: async (companyId, payload) => {
        return await api.put(`/api/v1/admin/billing/subscriptions/${companyId}/extend`, payload);
    },

    updateQuotas: async (companyId, payload) => {
        return await api.put(`/api/v1/admin/billing/subscriptions/${companyId}/quotas`, payload);
    },

    updateSubscriptionStatus: async (companyId, status) => {
        return await api.put(`/api/v1/admin/billing/subscriptions/${companyId}/status`, { status });
    },

    sendExpiryReminder: async (companyId, message = null) => {
        return await api.post(`/api/v1/admin/billing/subscriptions/${companyId}/remind`, { message });
    },

    syncCompanyRightsFromPlan: async (companyId, planId = null) => {
        return await api.post(`/api/v1/admin/billing/subscriptions/${companyId}/sync-rights`, planId ? { planId } : {});
    },

    // =========================================================================
    // 3. ADMIN REVENUE ANALYTICS, LEDGER & GST INVOICES
    // =========================================================================
    getRevenueSummary: async (params = {}) => {
        const qs = buildQuery(params);
        return await api.get(`/api/v1/admin/billing/revenue/summary${qs}`);
    },

    getRevenueEntries: async (params = {}) => {
        const qs = buildQuery(params);
        return await api.get(`/api/v1/admin/billing/revenue/entries${qs}`);
    },

    createManualRevenueEntry: async (payload) => {
        return await api.post('/api/v1/admin/billing/revenue/entries', payload);
    },

    voidRevenueEntry: async (id, reason = '') => {
        return await api.delete(`/api/v1/admin/billing/revenue/entries/${id}?reason=${encodeURIComponent(reason || '')}`);
    },

    getInvoices: async (params = {}) => {
        const qs = buildQuery(params);
        return await api.get(`/api/v1/admin/billing/invoices${qs}`);
    },

    getInvoiceById: async (id) => {
        const res = await api.get(`/api/v1/admin/billing/invoices/${id}`);
        return res.invoice || res;
    },

    collectInvoiceBalance: async (id, payload) => {
        return await api.post(`/api/v1/admin/billing/invoices/${id}/collect`, payload);
    }
};

export default platformBillingService;
