import React, { useState } from 'react';
import {
    LayoutDashboard, Layers, FileText, BookOpen, Scale,
    TrendingUp, Building2, BarChart3, Search, Calendar,
    ChevronDown, Plus, Sparkles, RefreshCw
} from 'lucide-react';
import {
    useAccountingLogic,
    ACCOUNTING_TABS,
    FINANCIAL_YEARS
} from './accounting.logic';
import AccountingOverviewTab from './components/AccountingOverviewTab';
import ChartOfAccountsTab from './components/ChartOfAccountsTab';
import AddAccountDrawer from './components/AddAccountDrawer';
import AccountingOmniSearchModal from './components/AccountingOmniSearchModal';
import JournalEntriesTab from './components/JournalEntriesTab';
import CreateJournalEntry from './components/CreateJournalEntry';
import LedgersTab from './components/LedgersTab';
import TrialBalanceTab from './components/TrialBalanceTab';
import ProfitLossTab from './components/ProfitLossTab';
import BalanceSheetTab from './components/BalanceSheetTab';
import ReportsHubTab from './components/ReportsHubTab';

/**
 * Enterprise Accounting & Reports Main Page
 * Matches User Design:
 * Image 1: Accounting Overview (KPIs, Charts, Reports, Journal Entries, Balances)
 * Image 2: Chart of Accounts (Tree, Paginated Accounts Table, Summary)
 * Image 3: Add / Edit Account Drawer Modal
 */
export const AccountingReportsPage = ({ gym, defaultTab = 'overview' }) => {

    const {
        activeTab,
        setActiveTab,
        financialYear,
        setFinancialYear,

        // Overview
        overviewData,
        overviewLoading,
        overviewError,
        refetchOverview,

        // Chart of Accounts
        accounts,
        accountsTotal,
        accountsSummary,
        accountGroupsTree,
        selectedGroupNode,
        setSelectedGroupNode,
        expandedGroupNodes,
        toggleGroupNode,
        accountsLoading,
        accountsError,
        refetchAccounts,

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
        totalPages,

        // Add / Edit Account Modal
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
    } = useAccountingLogic({ gym, initialTab: defaultTab });

    const [isCreateJournalOpen, setIsCreateJournalOpen] = useState(false);

    const openAddAccountModal = () => {
        setEditingAccount(null);
        setIsAddAccountModalOpen(true);
    };

    const openEditAccountModal = (account) => {
        setEditingAccount(account);
        setIsAddAccountModalOpen(true);
    };

    // Render tab icon based on name
    const getTabIcon = (tabKey) => {
        switch (tabKey) {
            case 'overview':
                return <LayoutDashboard className="w-3.5 h-3.5" />;
            case 'chart-of-accounts':
                return <Layers className="w-3.5 h-3.5" />;
            case 'journal-entries':
                return <FileText className="w-3.5 h-3.5" />;
            case 'ledgers':
                return <BookOpen className="w-3.5 h-3.5" />;
            case 'trial-balance':
                return <Scale className="w-3.5 h-3.5" />;
            case 'profit-loss':
                return <TrendingUp className="w-3.5 h-3.5" />;
            case 'balance-sheet':
                return <Building2 className="w-3.5 h-3.5" />;
            case 'reports':
                return <BarChart3 className="w-3.5 h-3.5" />;
            default:
                return <FileText className="w-3.5 h-3.5" />;
        }
    };

    return (
        <div className="space-y-4 pb-12 animate-in fade-in duration-300">
            {/* 1. Page Navigation Tabs Strip matching exact UI (Overview, Chart of Accounts, Journal Entries, etc.) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {ACCOUNTING_TABS.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-4 py-2 rounded-2xl text-xs font-black whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                                isActive
                                    ? 'theme-gradient-bg shadow-md'
                                    : 'bg-white dark:bg-[#121622] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/10'
                            }`}
                        >
                            {getTabIcon(tab.key)}
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* 2. Tab Contents */}
            {activeTab === 'overview' && (
                <AccountingOverviewTab
                    data={overviewData}
                    loading={overviewLoading}
                    error={overviewError}
                    financialYear={financialYear}
                    onNavigateTab={setActiveTab}
                    onOpenAddAccount={openAddAccountModal}
                    onRefetch={refetchOverview}
                />
            )}

            {activeTab === 'chart-of-accounts' && (
                <ChartOfAccountsTab
                    accounts={accounts}
                    accountsTotal={accountsTotal}
                    accountsSummary={accountsSummary}
                    accountGroupsTree={accountGroupsTree}
                    selectedGroupNode={selectedGroupNode}
                    setSelectedGroupNode={setSelectedGroupNode}
                    expandedGroupNodes={expandedGroupNodes}
                    toggleGroupNode={toggleGroupNode}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    selectedGroup={selectedGroup}
                    setSelectedGroup={setSelectedGroup}
                    selectedType={selectedType}
                    setSelectedType={setSelectedType}
                    selectedStatus={selectedStatus}
                    setSelectedStatus={setSelectedStatus}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageSize={pageSize}
                    totalPages={totalPages}
                    loading={accountsLoading}
                    error={accountsError}
                    onOpenAddAccount={openAddAccountModal}
                    onEditAccount={openEditAccountModal}
                    onDeleteAccount={handleDeleteAccount}
                    onToggleStatus={handleToggleAccountStatus}
                    onExport={handleExportAccounts}
                    onImport={() => alert('Bulk account import file selector')}
                />
            )}

            {activeTab === 'journal-entries' && (
                isCreateJournalOpen ? (
                    <CreateJournalEntry
                        gymId={gym?.id || gym?.gym_id}
                        onBack={() => setIsCreateJournalOpen(false)}
                        onSuccess={() => {
                            setIsCreateJournalOpen(false);
                            if (refetchOverview) refetchOverview();
                        }}
                    />
                ) : (
                    <JournalEntriesTab
                        gymId={gym?.id || gym?.gym_id}
                        onOpenCreateEntry={() => setIsCreateJournalOpen(true)}
                        onViewEntry={(entry) => alert(`Journal Entry #${entry.entryNo}\nParticulars: ${entry.particulars}\nAmount: ₹${Number(entry.amount).toLocaleString('en-IN')}`)}
                    />
                )
            )}

            {activeTab === 'ledgers' && (
                <LedgersTab
                    gymId={gym?.id || gym?.gym_id}
                    onOpenCreateEntry={() => {
                        setActiveTab('journal-entries');
                        setIsCreateJournalOpen(true);
                    }}
                />
            )}

            {activeTab === 'trial-balance' && (
                <TrialBalanceTab
                    gymId={gym?.id || gym?.gym_id}
                    onViewAccountLedger={(account) => {
                        setActiveTab('ledgers');
                    }}
                />
            )}

            {activeTab === 'profit-loss' && (
                <ProfitLossTab
                    gymId={gym?.id || gym?.gym_id}
                />
            )}

            {activeTab === 'balance-sheet' && (
                <BalanceSheetTab
                    gymId={gym?.id || gym?.gym_id}
                />
            )}

            {activeTab === 'reports' && (
                <ReportsHubTab
                    gymId={gym?.id || gym?.gym_id}
                    onNavigateTab={setActiveTab}
                />
            )}

            {/* Placeholders for upcoming sub-screens */}
            {!['overview', 'chart-of-accounts', 'journal-entries', 'ledgers', 'trial-balance', 'profit-loss', 'balance-sheet', 'reports'].includes(activeTab) && (
                <div className="bg-white dark:bg-[#121622] rounded-3xl p-12 text-center border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                    <div className="w-12 h-12 rounded-2xl theme-badge border flex items-center justify-center mx-auto">
                        {getTabIcon(activeTab)}
                    </div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white capitalize">
                        {activeTab.replace('-', ' ')}
                    </h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        View and generate detailed {activeTab.replace('-', ' ')} reports and statements for your gym facility.
                    </p>
                    <button
                        onClick={() => setActiveTab('overview')}
                        className="px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/10 hover:bg-slate-200 cursor-pointer"
                    >
                        Back to Overview
                    </button>
                </div>
            )}

            {/* 4. "Add Account" Drawer Modal (Image 3) */}
            <AddAccountDrawer
                isOpen={isAddAccountModalOpen}
                onClose={() => setIsAddAccountModalOpen(false)}
                onSuccess={() => {
                    refetchAccounts();
                    if (refetchOverview) refetchOverview();
                }}
                editingAccount={editingAccount}
                meta={accountMeta}
                gymId={gym?.id || gym?.gym_id}
            />

            {/* 5. Omni-Search Modal (Cmd+K / Search bar trigger) */}
            <AccountingOmniSearchModal
                isOpen={omniSearchOpen}
                onClose={() => setOmniSearchOpen(false)}
                query={omniSearchQuery}
                setQuery={setOmniSearchQuery}
                results={omniSearchResults}
                loading={omniLoading}
                onSelect={(tabKey, item) => {
                    setActiveTab(tabKey);
                    if (tabKey === 'chart-of-accounts' && item) {
                        setSearchTerm(item.accountName || item.accountCode || '');
                    }
                }}
            />
        </div>
    );
};

export default AccountingReportsPage;
