import { useState, useEffect, useCallback, useMemo } from 'react';
import { financialService } from './financial.service';

export const ACCOUNTING_TABS = [
    { key: 'overview', label: 'Overview', icon: 'LayoutDashboard' },
    { key: 'chart-of-accounts', label: 'Chart of Accounts', icon: 'Layers' },
    { key: 'journal-entries', label: 'Journal Entries', icon: 'FileText' },
    { key: 'ledgers', label: 'Ledgers', icon: 'BookOpen' },
    { key: 'trial-balance', label: 'Trial Balance', icon: 'Scale' },
    { key: 'profit-loss', label: 'Profit & Loss', icon: 'TrendingUp' },
    { key: 'balance-sheet', label: 'Balance Sheet', icon: 'Building2' },
    { key: 'reports', label: 'Reports', icon: 'BarChart3' }
];

export const ACCOUNT_GROUPS = [
    { key: 'all', label: 'All Groups' },
    { key: 'Assets', label: 'Assets' },
    { key: 'Liabilities', label: 'Liabilities' },
    { key: 'Equity', label: 'Equity' },
    { key: 'Income', label: 'Income' },
    { key: 'Expenses', label: 'Expenses' }
];

export const ACCOUNT_TYPES = [
    { key: 'all', label: 'All Types' },
    { key: 'Current Asset', label: 'Current Asset' },
    { key: 'Non-Current Asset', label: 'Non-Current Asset' },
    { key: 'Current Liability', label: 'Current Liability' },
    { key: 'Non-Current Liability', label: 'Non-Current Liability' },
    { key: 'Equity', label: 'Equity' },
    { key: 'Operating Income', label: 'Operating Income' },
    { key: 'Other Income', label: 'Other Income' },
    { key: 'Operating Expense', label: 'Operating Expense' },
    { key: 'Non-Operating Expense', label: 'Non-Operating Expense' }
];

export const ACCOUNT_STATUSES = [
    { key: 'all', label: 'All Status' },
    { key: 'active', label: 'Active' },
    { key: 'inactive', label: 'Inactive' }
];

export const FINANCIAL_YEARS = [
    '2026 - 2027',
    '2025 - 2026',
    '2024 - 2025'
];

/**
 * Custom Logic Hook for Accounting Overview, Chart of Accounts, and Account Modal
 */
export const useAccountingLogic = ({ gym, initialTab = 'overview' } = {}) => {
    const gymId = gym?.id || gym?.gym_id;

    // Navigation & Tab state
    const [activeTab, setActiveTab] = useState(initialTab);
    const [financialYear, setFinancialYear] = useState('2026 - 2027');

    // Omni-Search State
    const [omniSearchOpen, setOmniSearchOpen] = useState(false);
    const [omniSearchQuery, setOmniSearchQuery] = useState('');
    const [omniSearchResults, setOmniSearchResults] = useState({ accounts: [], journalEntries: [], reports: [] });
    const [omniLoading, setOmniLoading] = useState(false);

    // Screen 1: Accounting Overview State
    const [overviewData, setOverviewData] = useState(null);
    const [overviewLoading, setOverviewLoading] = useState(false);
    const [overviewError, setOverviewError] = useState(null);

    // Screen 2: Chart of Accounts State
    const [accountsData, setAccountsData] = useState({ accounts: [], total: 0, summary: {}, totals: {} });
    const [accountGroupsTree, setAccountGroupsTree] = useState([]);
    const [selectedGroupNode, setSelectedGroupNode] = useState(null);
    const [expandedGroupNodes, setExpandedGroupNodes] = useState({
        'Assets': true,
        'Liabilities': true,
        'Equity': true,
        'Income': true,
        'Expenses': true
    });

    const [accountsLoading, setAccountsLoading] = useState(false);
    const [accountsError, setAccountsError] = useState(null);

    // Filters for Chart of Accounts
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGroup, setSelectedGroup] = useState('all');
    const [selectedType, setSelectedType] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(12);

    // Screen 3: Add / Edit Account Drawer Modal State
    const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [accountMeta, setAccountMeta] = useState(null);

    // ---------------------------------------------------------
    // 1. Fetch Accounting Overview Data
    // ---------------------------------------------------------
    const fetchOverviewData = useCallback(async () => {
        setOverviewLoading(true);
        setOverviewError(null);
        try {
            const res = await financialService.getAccountingOverview({
                financialYear,
                timeframe: 'this_financial_year',
                gymId
            });
            setOverviewData(res.data || res);
        } catch (err) {
            console.error('Failed to load accounting overview:', err);
            setOverviewError(err?.message || 'Failed to fetch accounting overview');
        } finally {
            setOverviewLoading(false);
        }
    }, [financialYear, gymId]);

    // ---------------------------------------------------------
    // 2. Fetch Chart of Accounts & Groups Tree
    // ---------------------------------------------------------
    const fetchChartOfAccounts = useCallback(async () => {
        setAccountsLoading(true);
        setAccountsError(null);
        try {
            const res = await financialService.getChartOfAccounts({
                search: searchTerm,
                group: selectedGroupNode || selectedGroup,
                type: selectedType,
                status: selectedStatus,
                page: currentPage,
                limit: pageSize,
                sortBy: 'accountCode',
                sortOrder: 'asc',
                gymId
            });
            setAccountsData(res.data || res);
        } catch (err) {
            console.error('Failed to load chart of accounts:', err);
            setAccountsError(err?.message || 'Failed to fetch chart of accounts');
        } finally {
            setAccountsLoading(false);
        }
    }, [searchTerm, selectedGroupNode, selectedGroup, selectedType, selectedStatus, currentPage, pageSize, gymId]);

    const fetchAccountGroupsTree = useCallback(async () => {
        try {
            const res = await financialService.getAccountGroups({ gymId });
            const groups = res.data?.groups || res.data || res.groups || [];
            setAccountGroupsTree(Array.isArray(groups) ? groups : []);
        } catch (err) {
            console.warn('Could not load account groups tree:', err);
        }
    }, [gymId]);

    const fetchAccountMeta = useCallback(async () => {
        try {
            const res = await financialService.getAccountMeta({ gymId });
            setAccountMeta(res.data || res);
        } catch (err) {
            console.warn('Could not load account metadata:', err);
        }
    }, [gymId]);

    // Trigger loads based on active tab
    useEffect(() => {
        if (activeTab === 'overview') {
            fetchOverviewData();
        } else if (activeTab === 'chart-of-accounts') {
            fetchChartOfAccounts();
            fetchAccountGroupsTree();
            fetchAccountMeta();
        }
    }, [activeTab, fetchOverviewData, fetchChartOfAccounts, fetchAccountGroupsTree, fetchAccountMeta]);

    // Handle group node collapse/expand
    const toggleGroupNode = (nodeName) => {
        setExpandedGroupNodes(prev => ({
            ...prev,
            [nodeName]: !prev[nodeName]
        }));
    };

    // Omni-Search Keyboard Shortcut (Cmd+K / Ctrl+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOmniSearchOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Perform Omni Search
    useEffect(() => {
        if (!omniSearchQuery.trim()) {
            setOmniSearchResults({ accounts: [], journalEntries: [], reports: [] });
            return;
        }

        const timer = setTimeout(async () => {
            setOmniLoading(true);
            try {
                const res = await financialService.searchAccounting({ q: omniSearchQuery, gymId });
                setOmniSearchResults(res.data || res || { accounts: [], journalEntries: [], reports: [] });
            } catch (err) {
                console.error('Omni-search error:', err);
            } finally {
                setOmniLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [omniSearchQuery, gymId]);

    // Account Actions
    const handleToggleAccountStatus = async (account) => {
        try {
            const newStatus = !account.isActive;
            await financialService.toggleAccountStatus(account.id, newStatus);
            fetchChartOfAccounts();
        } catch (err) {
            console.error('Toggle status error:', err);
            alert(err?.response?.data?.message || 'Failed to update account status');
        }
    };

    const handleDeleteAccount = async (account) => {
        if (account.isSystemAccount) {
            alert('System accounts are required by the application and cannot be deleted.');
            return;
        }
        if (!window.confirm(`Are you sure you want to delete or deactivate account "${account.accountName}"?`)) {
            return;
        }
        try {
            await financialService.deleteAccount(account.id);
            fetchChartOfAccounts();
        } catch (err) {
            console.error('Delete account error:', err);
            alert(err?.response?.data?.message || 'Failed to delete account');
        }
    };

    const handleExportAccounts = async () => {
        try {
            const blob = await financialService.exportChartOfAccounts({ gymId });
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Chart_of_Accounts_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export error:', err);
            alert('Failed to export Chart of Accounts');
        }
    };

    return {
        // Tab & Navigation
        activeTab,
        setActiveTab,
        financialYear,
        setFinancialYear,

        // Overview
        overviewData,
        overviewLoading,
        overviewError,
        refetchOverview: fetchOverviewData,

        // Chart of Accounts
        accounts: accountsData.accounts || [],
        accountsTotal: accountsData.total || accountsData.accounts?.length || 0,
        accountsSummary: accountsData.summary || accountsData.totals || {},
        accountGroupsTree,
        selectedGroupNode,
        setSelectedGroupNode,
        expandedGroupNodes,
        toggleGroupNode,
        accountsLoading,
        accountsError,
        refetchAccounts: fetchChartOfAccounts,

        // Filters & Pagination
        searchTerm,
        setSearchTerm,
        selectedGroup,
        setSelectedGroup,
        selectedType,
        setSelectedType,
        selectedStatus,
        setSelectedStatus,
        currentPage,
        setCurrentPage,
        pageSize,
        totalPages: Math.ceil((accountsData.total || accountsData.accounts?.length || 1) / pageSize) || 1,

        // Modal
        isAddAccountModalOpen,
        setIsAddAccountModalOpen,
        editingAccount,
        setEditingAccount,
        accountMeta,
        handleToggleAccountStatus,
        handleDeleteAccount,
        handleExportAccounts,

        // Omni-Search
        omniSearchOpen,
        setOmniSearchOpen,
        omniSearchQuery,
        setOmniSearchQuery,
        omniSearchResults,
        omniLoading
    };
};
