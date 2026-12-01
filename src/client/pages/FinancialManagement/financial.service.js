import api from '@/common/utils/api';

/**
 * Enterprise Service for Financial Management & Invoicing
 * Base Route: /api/v1/finance
 */
export const financialService = {
    /**
     * Screen 1: Financial Overview Dashboard
     * GET or POST /api/v1/finance/dashboard
     */
    getDashboardData: async ({ gymId, timeframe = 'this_month', startDate, endDate } = {}) => {
        const payload = {
            ...(gymId ? { gymId: Number(gymId) } : {}),
            timeframe,
            ...(startDate ? { startDate } : {}),
            ...(endDate ? { endDate } : {})
        };

        try {
            const res = await api.post('/api/v1/finance/dashboard', payload);
            return res.data || res;
        } catch (err) {
            try {
                const fallback = await api.post('/finance/dashboard', payload);
                return fallback.data || fallback;
            } catch (fallbackErr) {
                console.warn('Finance dashboard API fallback notice:', fallbackErr.message);
                throw err;
            }
        }
    },

    /**
     * Screen 2: Invoices Page KPIs & Tabs
     * GET /api/v1/finance/invoices/page-data
     */
    getInvoicesPageData: async ({ gymId, period = 'this_month' } = {}) => {
        const params = new URLSearchParams();
        if (gymId) params.append('gymId', gymId);
        if (period) params.append('period', period);

        try {
            const res = await api.get(`/api/v1/finance/invoices/page-data?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/invoices/page-data?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 2: Invoices Table Listing (Filtered & Paginated)
     * GET /api/v1/finance/invoices
     */
    getInvoices: async ({
        tab = 'all',
        period,
        memberId,
        invoiceType,
        status,
        paymentMode,
        search,
        page = 1,
        limit = 10,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (tab && tab !== 'all') params.append('tab', tab);
        if (period) params.append('period', period);
        if (memberId) params.append('memberId', memberId);
        if (invoiceType && !invoiceType.toLowerCase().includes('all')) params.append('invoiceType', invoiceType);
        if (status && !status.toLowerCase().includes('all')) params.append('status', status);
        if (paymentMode && !paymentMode.toLowerCase().includes('all')) params.append('paymentMode', paymentMode);
        if (search) params.append('search', search.trim());
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/invoices?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/invoices?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 2 Action: Record Payment Against Invoice
     * POST /api/v1/finance/invoices/:id/payment
     */
    recordPayment: async (invoiceId, payload) => {
        try {
            const res = await api.post(`/api/v1/finance/invoices/${invoiceId}/payment`, payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post(`/finance/invoices/${invoiceId}/payment`, payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 2 Action: Create Credit Note (Billing Adjustment)
     * POST /api/v1/finance/credit-notes
     */
    createCreditNote: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/credit-notes', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/credit-notes', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 2 Action: Export Reports (PDF / Excel / Dues)
     * GET /api/v1/finance/invoices/export?type=pdf&period=this_month
     */
    exportInvoicesReport: async ({ type = 'pdf', period = 'this_month' } = {}) => {
        try {
            const res = await api.get(`/api/v1/finance/invoices/export?type=${type}&period=${period}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/invoices/export?type=${type}&period=${period}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 3: Fetch Modal Metadata & Initial State
     * GET /api/v1/finance/invoices/create-meta
     */
    getCreateInvoiceMeta: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/invoices/create-meta${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/invoices/create-meta${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 3: Create Invoice / Save as Draft Submission
     * POST /api/v1/finance/invoices
     */
    createInvoice: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/invoices', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/invoices', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 3: Update Existing Invoice
     * PUT /api/v1/finance/invoices/:id
     */
    updateInvoice: async (id, payload) => {
        try {
            const res = await api.put(`/api/v1/finance/invoices/${id}`, payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.put(`/finance/invoices/${id}`, payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 3: Get Single Invoice Full Details (For Preview Card & Printable PDF)
     * GET /api/v1/finance/invoices/:id
     */
    getInvoiceById: async (id) => {
        try {
            const res = await api.get(`/api/v1/finance/invoices/${id}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/invoices/${id}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Page 1: Collections Management & Analytics Dashboard
     * GET /api/v1/finance/collections/page-data
     */
    getCollectionsPageData: async ({ period = 'this_month', gymId } = {}) => {
        const params = new URLSearchParams();
        if (period) params.append('period', period);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/collections/page-data?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/collections/page-data?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Page 1: Collection Transactions Table (Filterable & Paginated)
     * GET /api/v1/finance/collections
     */
    getCollections: async ({
        tab = 'all',
        period = 'this_month',
        startDate,
        endDate,
        memberId,
        plan,
        paymentMode,
        status,
        search = '',
        page = 1,
        limit = 10,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (tab && tab !== 'all') params.append('tab', tab);
        if (period) params.append('period', period);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (memberId && memberId !== 'All Members') params.append('memberId', memberId);
        if (plan && plan !== 'All Plans') params.append('plan', plan);
        if (paymentMode && paymentMode !== 'All Payment Modes') params.append('paymentMode', paymentMode);
        if (status && status !== 'All Status') params.append('status', status);
        if (search) params.append('search', search);
        params.append('page', page);
        params.append('limit', limit);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/collections?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/collections?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Page 1 Action: Download / Export Collections Report
     * GET /api/v1/finance/collections/export?type=excel|pdf&period=this_month
     */
    exportCollectionsReport: async ({ type = 'excel', period = 'this_month', gymId } = {}) => {
        const params = new URLSearchParams({ type, period });
        if (gymId) params.append('gymId', gymId);
        try {
            const res = await api.get(`/api/v1/finance/collections/export?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/collections/export?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Page 2: Fetch Record Collection Modal Metadata & Initial State
     * GET /api/v1/finance/collections/record-meta
     */
    getRecordCollectionMeta: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/collections/record-meta${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/collections/record-meta${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Page 2: Submit Collection / Record Payment
     * POST /api/v1/finance/collections
     */
    recordCollection: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/collections', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/collections', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * View Single Receipt
     * GET /api/v1/finance/receipts/:id
     */
    getReceiptById: async (id) => {
        try {
            const res = await api.get(`/api/v1/finance/receipts/${id}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/receipts/${id}`);
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // ACCOUNTING & REPORTS SUITE (Chart of Accounts, Journal Entries, Reports)
    // =========================================================================

    /**
     * Screen 1: Accounting Overview
     * GET / POST /api/v1/finance/accounting/overview
     */
    getAccountingOverview: async ({ financialYear, startDate, endDate, timeframe = 'this_financial_year', gymId } = {}) => {
        const payload = {
            ...(financialYear ? { financialYear } : {}),
            ...(startDate ? { startDate } : {}),
            ...(endDate ? { endDate } : {}),
            ...(timeframe ? { timeframe } : {}),
            ...(gymId ? { gymId: Number(gymId) } : {})
        };

        try {
            const res = await api.post('/api/v1/finance/accounting/overview', payload);
            return res.data || res;
        } catch (err) {
            try {
                const getParams = new URLSearchParams(payload).toString();
                const fallback = await api.get(`/api/v1/finance/accounting/overview?${getParams}`);
                return fallback.data || fallback;
            } catch (fallbackErr) {
                const aliasFallback = await api.get(`/finance/accounting/overview?${new URLSearchParams(payload).toString()}`);
                return aliasFallback.data || aliasFallback;
            }
        }
    },

    /**
     * Omni-Search matching Accounts, Journal Entries, and Reports in real time
     * GET /api/v1/finance/accounting/search?q=...
     */
    searchAccounting: async ({ q, gymId } = {}) => {
        const params = new URLSearchParams();
        if (q) params.append('q', q);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/search?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/search?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Screen 2: Chart of Accounts Paginated Table & Summaries
     * GET /api/v1/finance/accounting/chart-of-accounts
     */
    getChartOfAccounts: async ({
        search = '',
        group = '',
        type = '',
        status = 'all',
        page = 1,
        limit = 12,
        sortBy = 'accountCode',
        sortOrder = 'asc',
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (group && group !== 'all') params.append('group', group);
        if (type && type !== 'all') params.append('type', type);
        if (status && status !== 'all') params.append('status', status);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortOrder) params.append('sortOrder', sortOrder);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/chart-of-accounts?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/chart-of-accounts?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Alias for Chart of Accounts list used by Journal Entries, Ledgers & Trial Balance account filters
     */
    getAccounts: async (params = {}) => {
        return financialService.getChartOfAccounts({ limit: 100, ...params });
    },

    /**
     * Hierarchical Tree of Account Groups and Subgroups
     * GET /api/v1/finance/accounting/account-groups
     */
    getAccountGroups: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/account-groups${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/account-groups${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Create Account Group / Subgroup
     * POST /api/v1/finance/accounting/account-groups
     */
    createAccountGroup: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/account-groups', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/account-groups', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Metadata & Dropdown Options for Add Account Modal
     * GET /api/v1/finance/accounting/accounts/meta
     */
    getAccountMeta: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/accounts/meta${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/accounts/meta${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Add New Account (and auto-post opening balance if balance > 0)
     * POST /api/v1/finance/accounting/accounts
     */
    createAccount: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/accounts', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/accounts', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Update Account Details
     * PUT /api/v1/finance/accounting/accounts/:id
     */
    updateAccount: async (id, payload) => {
        try {
            const res = await api.put(`/api/v1/finance/accounting/accounts/${id}`, payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.put(`/finance/accounting/accounts/${id}`, payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Delete / Deactivate Account
     * DELETE /api/v1/finance/accounting/accounts/:id
     */
    deleteAccount: async (id) => {
        try {
            const res = await api.delete(`/api/v1/finance/accounting/accounts/${id}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.delete(`/finance/accounting/accounts/${id}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Toggle Account Active/Inactive
     * PATCH /api/v1/finance/accounting/accounts/:id/toggle-status
     */
    toggleAccountStatus: async (id, isActive) => {
        try {
            const res = await api.patch(`/api/v1/finance/accounting/accounts/${id}/toggle-status`, { isActive });
            return res.data || res;
        } catch (err) {
            const fallback = await api.patch(`/finance/accounting/accounts/${id}/toggle-status`, { isActive });
            return fallback.data || fallback;
        }
    },

    /**
     * Bulk Import Accounts
     * POST /api/v1/finance/accounting/accounts/import
     */
    importAccounts: async (accounts) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/accounts/import', { accounts });
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/accounts/import', { accounts });
            return fallback.data || fallback;
        }
    },

    /**
     * Export Chart of Accounts
     * GET /api/v1/finance/accounting/accounts/export
     */
    exportChartOfAccounts: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/accounts/export${query}`, {
                responseType: 'blob'
            });
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/accounts/export${query}`, {
                responseType: 'blob'
            });
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // JOURNAL ENTRIES SUITE (Image 1: Create Modal & Image 2: Management Screen)
    // =========================================================================

    /**
     * Fetch Create Journal Entry Meta (Dropdowns, Accounts, Guidelines, Next No)
     * GET /api/v1/finance/accounting/journal-entries/meta
     */
    getJournalEntryMeta: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/journal-entries/meta${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/journal-entries/meta${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Create / Post / Draft Journal Entry
     * POST /api/v1/finance/accounting/journal-entries
     */
    createJournalEntry: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/journal-entries', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/journal-entries', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Get Paginated Journal Entries List & Top Summary Cards
     * GET /api/v1/finance/accounting/journal-entries
     */
    getJournalEntries: async ({
        startDate,
        endDate,
        status = 'All Status',
        entryType = 'All Entry Types',
        accountId = 'All Accounts',
        search = '',
        page = 1,
        limit = 10,
        sortBy = 'transactionDate',
        sortOrder = 'DESC',
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (status && status !== 'All Status') params.append('status', status);
        if (entryType && entryType !== 'All Entry Types') params.append('entryType', entryType);
        if (accountId && accountId !== 'All Accounts') params.append('accountId', accountId);
        if (search) params.append('search', search);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortOrder) params.append('sortOrder', sortOrder);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/journal-entries?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/journal-entries?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * View Details of Single Journal Entry
     * GET /api/v1/finance/accounting/journal-entries/:id
     */
    getJournalEntryById: async (id) => {
        try {
            const res = await api.get(`/api/v1/finance/accounting/journal-entries/${id}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/journal-entries/${id}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Reverse Journal Entry
     * POST /api/v1/finance/accounting/journal-entries/:id/reverse
     */
    reverseJournalEntry: async (id, { reason } = {}) => {
        try {
            const res = await api.post(`/api/v1/finance/accounting/journal-entries/${id}/reverse`, { reason });
            return res.data || res;
        } catch (err) {
            const fallback = await api.post(`/finance/accounting/journal-entries/${id}/reverse`, { reason });
            return fallback.data || fallback;
        }
    },

    /**
     * Post a Draft Journal Entry
     * POST /api/v1/finance/accounting/journal-entries/:id/post
     */
    postDraftJournalEntry: async (id) => {
        try {
            const res = await api.post(`/api/v1/finance/accounting/journal-entries/${id}/post`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post(`/finance/accounting/journal-entries/${id}/post`);
            return fallback.data || fallback;
        }
    },

    /**
     * Delete an unposted Draft entry
     * DELETE /api/v1/finance/accounting/journal-entries/:id
     */
    deleteDraftJournalEntry: async (id) => {
        try {
            const res = await api.delete(`/api/v1/finance/accounting/journal-entries/${id}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.delete(`/finance/accounting/journal-entries/${id}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Bulk Import Journal Entries
     * POST /api/v1/finance/accounting/journal-entries/import
     */
    importJournalEntries: async (entries) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/journal-entries/import', { entries });
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/journal-entries/import', { entries });
            return fallback.data || fallback;
        }
    },

    /**
     * Export Journal Entries
     * GET /api/v1/finance/accounting/journal-entries/export
     */
    exportJournalEntries: async ({ startDate, endDate, status, entryType, gymId } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (status && status !== 'All Status') params.append('status', status);
        if (entryType && entryType !== 'All Entry Types') params.append('entryType', entryType);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/journal-entries/export?${params.toString()}`, {
                responseType: 'blob'
            });
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/journal-entries/export?${params.toString()}`, {
                responseType: 'blob'
            });
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // 1. TRIAL BALANCE API (Tab 5 — Image 1)
    // =========================================================================
    getTrialBalance: async ({
        asOfDate,
        group = 'All Account Groups',
        type = 'All Account Types',
        account = 'All Accounts',
        search = '',
        page = 1,
        limit = 12,
        sortBy = 'accountCode',
        sortOrder = 'ASC',
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (asOfDate) params.append('asOfDate', asOfDate);
        if (group && group !== 'All Account Groups' && group !== 'All Groups') params.append('group', group);
        if (type && type !== 'All Account Types' && type !== 'All Types') params.append('type', type);
        if (account && account !== 'All Accounts') params.append('account', account);
        if (search) params.append('search', search);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortOrder) params.append('sortOrder', sortOrder);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/trial-balance?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/trial-balance?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // 2. LEDGERS API (Tab 4 — Image 2)
    // =========================================================================
    getLedgerStatement: async ({
        accountCode = '1000',
        accountId,
        startDate,
        endDate,
        entryType = 'All Entry Types',
        source = 'All Sources',
        search = '',
        page = 1,
        limit = 10,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (accountCode) params.append('accountCode', accountCode);
        if (accountId) params.append('accountId', accountId);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (entryType && entryType !== 'All Entry Types') params.append('entryType', entryType);
        if (source && source !== 'All Sources') params.append('source', source);
        if (search) params.append('search', search);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/ledgers?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/ledgers?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    getLedgerAccounts: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/ledgers/accounts${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/ledgers/accounts${query}`);
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // 3. PROFIT & LOSS STATEMENT API (Tab 6 — Image 3)
    // =========================================================================
    getProfitAndLoss: async ({
        startDate,
        endDate,
        frequency = 'Monthly',
        financialYear,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (frequency) params.append('frequency', frequency);
        if (financialYear) params.append('financialYear', financialYear);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/profit-and-loss?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/profit-and-loss?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // 4. BALANCE SHEET API (Tab 7 — Image 4)
    // =========================================================================
    getBalanceSheet: async ({
        asOfDate,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (asOfDate) params.append('asOfDate', asOfDate);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/balance-sheet?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/balance-sheet?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    // =========================================================================
    // 5. REPORTS HUB SUITE (Tab 8 — Image 5)
    // =========================================================================

    /**
     * Get Reports Hub Main Dashboard (KPIs, categories with counts, paginated reports, quick/recent reports, banner)
     * GET /api/v1/finance/accounting/reports (or /api/v1/finance/reports/hub)
     */
    getReportsHub: async ({
        startDate,
        endDate,
        category,
        format,
        search,
        page = 1,
        limit = 10,
        gymId
    } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (category && category !== 'all' && category !== 'All Report Categories') params.append('category', category);
        if (format && format !== 'All Formats') params.append('format', format);
        if (search) params.append('search', search);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/reports?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            try {
                const fallback = await api.get(`/api/v1/finance/reports/hub?${params.toString()}`);
                return fallback.data || fallback;
            } catch (fallbackErr) {
                const aliasFallback = await api.get(`/finance/accounting/reports?${params.toString()}`);
                return aliasFallback.data || aliasFallback;
            }
        }
    },

    /**
     * Get Report Preview / Dataset
     * GET /api/v1/finance/reports/:reportId/view
     */
    getReportPreview: async (reportId, { startDate, endDate, frequency, financialYear, gymId } = {}) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (frequency) params.append('frequency', frequency);
        if (financialYear) params.append('financialYear', financialYear);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/reports/${reportId}/view?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/api/v1/finance/accounting/reports/${reportId}/view?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Trigger / Download Report
     * GET /api/v1/finance/reports/:reportId/download
     */
    downloadReport: async (reportId, { format = 'pdf', startDate, endDate, gymId } = {}) => {
        const params = new URLSearchParams();
        if (format) params.append('format', format.toLowerCase());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/reports/${reportId}/download?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/reports/${reportId}/download?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * API 1: Get Master Dropdown & Form Metadata / Report Definitions
     * GET /api/v1/finance/reports/definitions (or /api/v1/finance/accounting/reports/custom/metadata)
     */
    getReportDefinitions: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/reports/definitions${query}`);
            return res.data || res;
        } catch (err) {
            try {
                const alt = await api.get(`/api/v1/finance/accounting/reports/custom/metadata${query}`);
                return alt.data || alt;
            } catch (err2) {
                const fallback = await api.get(`/api/v1/finance/reports/custom/metadata${query}`);
                return fallback.data || fallback;
            }
        }
    },

    /**
     * Get Custom Report Metadata (Alias)
     * GET /api/v1/finance/reports/custom/metadata
     */
    getCustomReportMetadata: async ({ gymId } = {}) => {
        return financialService.getReportDefinitions({ gymId });
    },

    /**
     * API 2: Preview Custom Report (Step 3 & Step 4 Live Preview)
     * POST /api/v1/finance/reports/preview
     */
    previewCustomReport: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/reports/preview', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/api/v1/finance/reports/custom/preview', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * API 3: Final Generate & Archive Report
     * POST /api/v1/finance/reports/generate
     */
    generateCustomReport: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/reports/generate', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/api/v1/finance/reports/custom/generate', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * API 4: Save Custom Report Configuration
     * POST /api/v1/finance/reports/saved
     */
    saveCustomReport: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/reports/saved', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/api/v1/finance/accounting/reports/saved', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * API 5: Schedule Automated Report (Daily / Weekly / Monthly)
     * POST /api/v1/finance/reports/schedules
     */
    scheduleCustomReport: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/reports/schedules', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/api/v1/finance/accounting/reports/schedules', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * API 6: Direct Export / Download
     * GET /api/v1/finance/reports/:reportKey/download?format=PDF|CSV|XLSX&startDate=...&endDate=...
     */
    downloadCustomReportDirect: async (reportKey, { format = 'PDF', startDate, endDate, gymId } = {}) => {
        const params = new URLSearchParams();
        if (format) params.append('format', format);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/reports/${reportKey}/download?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/reports/${reportKey}/download?${params.toString()}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Get Automated Report Schedules
     * GET /api/v1/finance/accounting/reports/schedules
     */
    getReportSchedules: async ({ gymId } = {}) => {
        const query = gymId ? `?gymId=${gymId}` : '';
        try {
            const res = await api.get(`/api/v1/finance/accounting/reports/schedules${query}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/reports/schedules${query}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Create Automated Schedule
     * POST /api/v1/finance/accounting/reports/schedules
     */
    createReportSchedule: async (payload) => {
        try {
            const res = await api.post('/api/v1/finance/accounting/reports/schedules', payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post('/finance/accounting/reports/schedules', payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Update Automated Schedule
     * PUT /api/v1/finance/accounting/reports/schedules/:scheduleId
     */
    updateReportSchedule: async (scheduleId, payload) => {
        try {
            const res = await api.put(`/api/v1/finance/accounting/reports/schedules/${scheduleId}`, payload);
            return res.data || res;
        } catch (err) {
            const fallback = await api.put(`/finance/accounting/reports/schedules/${scheduleId}`, payload);
            return fallback.data || fallback;
        }
    },

    /**
     * Toggle Automated Schedule Active/Paused
     * PATCH /api/v1/finance/accounting/reports/schedules/:scheduleId/toggle
     */
    toggleReportSchedule: async (scheduleId) => {
        try {
            const res = await api.patch(`/api/v1/finance/accounting/reports/schedules/${scheduleId}/toggle`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.patch(`/finance/accounting/reports/schedules/${scheduleId}/toggle`);
            return fallback.data || fallback;
        }
    },

    /**
     * Execute Schedule Immediately
     * POST /api/v1/finance/accounting/reports/schedules/:scheduleId/run-now
     */
    runReportScheduleNow: async (scheduleId) => {
        try {
            const res = await api.post(`/api/v1/finance/accounting/reports/schedules/${scheduleId}/run-now`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.post(`/finance/accounting/reports/schedules/${scheduleId}/run-now`);
            return fallback.data || fallback;
        }
    },

    /**
     * Delete Report Schedule
     * DELETE /api/v1/finance/accounting/reports/schedules/:scheduleId
     */
    deleteReportSchedule: async (scheduleId) => {
        try {
            const res = await api.delete(`/api/v1/finance/accounting/reports/schedules/${scheduleId}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.delete(`/finance/accounting/reports/schedules/${scheduleId}`);
            return fallback.data || fallback;
        }
    },

    /**
     * Get Recent Generated Reports History
     * GET /api/v1/finance/accounting/reports/recent
     */
    getRecentReports: async ({ page = 1, limit = 10, gymId } = {}) => {
        const params = new URLSearchParams();
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);
        if (gymId) params.append('gymId', gymId);

        try {
            const res = await api.get(`/api/v1/finance/accounting/reports/recent?${params.toString()}`);
            return res.data || res;
        } catch (err) {
            const fallback = await api.get(`/finance/accounting/reports/recent?${params.toString()}`);
            return fallback.data || fallback;
        }
    }
};

export default financialService;
