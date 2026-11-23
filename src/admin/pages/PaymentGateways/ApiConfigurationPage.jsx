import React, { useMemo } from 'react';
import { 
    RefreshCw, 
    Edit2, 
    Trash2, 
    Code2, 
    Sparkles, 
    Copy, 
    Check, 
    Globe, 
    ShieldCheck, 
    Layers, 
    Sliders, 
    Info,
    ArrowLeft
} from 'lucide-react';
import { 
    PageTabs, 
    DataTable, 
    ConfirmDialog,
    FormFooter,
    SearchableSelect,
    sanitizeText 
} from '../../../common';
import { 
    useApiConfigurationLogic, 
    API_FOR_OPTIONS, 
    HTTP_METHODS 
} from './apiConfiguration.logic';

export const ApiConfigurationPage = () => {
    const {
        activeTab,
        setActiveTab,
        providers,
        loading,
        submitting,
        requestTab,
        setRequestTab,
        sortKey,
        sortDirection,
        handleSort,
        pagination,
        editingConfig,
        setEditingConfig,
        formData,
        setFormData,
        formErrors,
        deleteModal,
        setDeleteModal,
        isDeleting,
        fetchConfigurations,
        handleCreateClick,
        handleEditClick,
        handleSubmit,
        handleDeleteClick,
        handleConfirmDelete,
        filteredConfigurations,
        paginatedConfigurations
    } = useApiConfigurationLogic();

    const [copiedKey, setCopiedKey] = React.useState(null);

    // Copy helper
    const handleCopy = (text, key) => {
        if (!text) return;
        navigator.clipboard?.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1800);
    };

    // Format JSON helper
    const handleFormatJson = (fieldKey) => {
        try {
            const raw = formData[fieldKey];
            if (!raw) return;
            const parsed = JSON.parse(raw);
            setFormData(prev => ({
                ...prev,
                [fieldKey]: JSON.stringify(parsed, null, 2)
            }));
        } catch {
            // Leave as is if not valid JSON
        }
    };

    // Quick insertion for dynamic templates
    const handleInsertVariable = (variable, fieldKey) => {
        setFormData(prev => ({
            ...prev,
            [fieldKey]: (prev[fieldKey] || '') + `{{${variable}}}`
        }));
    };

    // Map API For to Human Display Label
    const getApiForLabel = (code) => {
        const found = API_FOR_OPTIONS.find(o => o.value === code);
        if (found) return found.label;
        if (!code) return '—';
        return code.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    };

    // Columns matching Screenshot 1 (APIs Configuration): S.No | Actions | Name | API For
    const columns = useMemo(() => [
        {
            key: 'actions',
            title: 'Actions',
            align: 'center',
            width: '90px',
            render: (row) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        title="Edit Configuration"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteClick(row)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                        title="Delete Configuration"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            key: 'name',
            title: 'Name',
            align: 'left',
            sortable: true,
            render: (row) => (
                <button
                    type="button"
                    onClick={() => handleEditClick(row)}
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline text-left transition-colors text-xs cursor-pointer"
                >
                    {row.name || '—'}
                </button>
            )
        },
        {
            key: 'apiFor',
            title: 'API For',
            align: 'left',
            sortable: true,
            render: (row) => (
                <span className="text-slate-700 dark:text-slate-300 font-medium text-xs">
                    {getApiForLabel(row.apiFor)}
                </span>
            )
        }
    ], [handleEditClick, handleDeleteClick]);

    // Method badge colors
    const getMethodColor = (method) => {
        switch (method) {
            case 'GET': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30';
            case 'POST': return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30';
            case 'PUT': return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30';
            case 'PATCH': return 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/30';
            case 'DELETE': return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30';
            default: return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900';
        }
    };

    return (
        <div className="h-full flex-1 flex flex-col min-h-0 space-y-2.5 w-full">
            {/* Top Bar with PageTabs strictly matching Screenshot: All APIs | New API Configuration / Edit API Configuration */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
                <PageTabs
                    activeTab={activeTab}
                    onTabChange={(tabId) => {
                        if (tabId === 'add' || tabId === 'form') {
                            if (!editingConfig) {
                                handleCreateClick();
                            } else {
                                setActiveTab('form');
                            }
                        } else {
                            setEditingConfig(null);
                            setActiveTab('list');
                        }
                    }}
                    isEditing={Boolean(editingConfig)}
                    listLabel="All APIs"
                    addLabel="New API Configuration"
                    editLabel="Edit API Configuration"
                    layoutId="api-configuration-tabs"
                />

                {activeTab === 'list' && (
                    <button
                        type="button"
                        onClick={fetchConfigurations}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-orange-500' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                )}
            </div>

            {/* TAB 1: ALL APIs TABLE VIEW (MATCHES SCREENSHOT 1) */}
            {activeTab === 'list' && (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    <DataTable
                        tableId="admin-api-configurations-table"
                        columns={columns}
                        data={paginatedConfigurations}
                        loading={loading}
                        emptyMessage="No API configurations found."
                        showSno={true}
                        sorting={{
                            sortKey,
                            sortDirection,
                            onSort: handleSort
                        }}
                        pagination={{
                            currentPage: pagination.currentPage,
                            totalPages: Math.ceil(filteredConfigurations.length / pagination.rowsPerPage) || 1,
                            totalRecords: filteredConfigurations.length,
                            rowsPerPage: pagination.rowsPerPage,
                            onPageChange: pagination.handlePageChange,
                            onRowsPerPageChange: pagination.handleRowsPerPageChange,
                            rowsPerPageOptions: [15, 25, 50, 100]
                        }}
                    />
                </div>
            )}

            {/* TAB 2: NEW / EDIT API CONFIGURATION FORM */}
            {activeTab === 'form' && (
                <form 
                    onSubmit={handleSubmit} 
                    className="flex-1 min-h-0 flex flex-col" 
                    autoComplete="off"
                >
                    {/* Scrollable Content-Sized Card */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3 pr-0.5">
                        <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                            
                            {/* Card 1: Basic Configuration */}
                            <div className="bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-white/5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-md bg-orange-500/10 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                                            <Sliders className="w-3 h-3" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                            Basic Configuration
                                        </span>
                                    </div>
                                    <span className="text-[11px] text-slate-400">
                                        Core configuration identifier and purpose
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {/* Name * */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Name <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Cashfree Create Payment Link"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: sanitizeText(e.target.value) })}
                                            className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all shadow-2xs"
                                        />
                                        {formErrors.name && <p className="text-rose-500 text-[11px] mt-1 font-medium">{formErrors.name}</p>}
                                    </div>

                                    {/* Payment Provider * */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            Payment Provider <span className="text-rose-500">*</span>
                                        </label>
                                        <SearchableSelect
                                            options={providers.map(p => ({
                                                value: p.id,
                                                label: p.displayName || p.name
                                            }))}
                                            value={formData.apiProvider}
                                            onChange={(val) => setFormData({ ...formData, apiProvider: val })}
                                            placeholder="API Provider"
                                            searchPlaceholder="Search provider..."
                                            required
                                            name="Payment Provider"
                                        />
                                        {formErrors.apiProvider && <p className="text-rose-500 text-[11px] mt-1 font-medium">{formErrors.apiProvider}</p>}
                                    </div>

                                    {/* API For * */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                            API For <span className="text-rose-500">*</span>
                                        </label>
                                        <SearchableSelect
                                            options={API_FOR_OPTIONS}
                                            value={formData.apiFor}
                                            onChange={(val) => setFormData({ ...formData, apiFor: val })}
                                            placeholder="API For"
                                            searchPlaceholder="Search purpose..."
                                            required
                                            name="API For"
                                        />
                                        {formErrors.apiFor && <p className="text-rose-500 text-[11px] mt-1 font-medium">{formErrors.apiFor}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Card 2: Request Settings */}
                            <div className="bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-white/5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-md bg-orange-500/10 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                                            <Globe className="w-3 h-3" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                            Request Settings
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                        <span>Timeout:</span>
                                        <input
                                            type="number"
                                            min="1"
                                            max="300"
                                            value={formData.requestTimeout || 30}
                                            onChange={(e) => setFormData({ ...formData, requestTimeout: e.target.value })}
                                            className="w-12 px-1.5 py-0.5 text-xs text-center rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#161a26] text-slate-800 dark:text-slate-100 outline-none"
                                            title="Request timeout in seconds"
                                        />
                                        <span>sec</span>
                                    </div>
                                </div>

                                {/* URL Input Row */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                        Endpoint URL <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="flex items-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] overflow-hidden focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500 transition-all shadow-2xs">
                                        {/* Method Dropdown */}
                                        <div className="shrink-0 border-r border-slate-200 dark:border-white/10">
                                            <select
                                                value={formData.apiMethod}
                                                onChange={(e) => setFormData({ ...formData, apiMethod: e.target.value })}
                                                className={`px-3 py-1.5 text-xs font-extrabold outline-none cursor-pointer transition-colors ${getMethodColor(formData.apiMethod)}`}
                                            >
                                                {HTTP_METHODS.map(m => (
                                                    <option key={m} value={m} className="bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 font-bold">
                                                        {m}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* URL string input */}
                                        <input
                                            type="text"
                                            placeholder="Enter request URL (e.g. https://sandbox.cashfree.com/pg/orders)"
                                            value={formData.apiUrl}
                                            onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
                                            className="w-full px-3 py-1.5 text-xs font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none bg-transparent"
                                        />
                                    </div>
                                    {formErrors.apiUrl && <p className="text-rose-500 text-[11px] mt-1 font-medium">{formErrors.apiUrl}</p>}
                                </div>

                                {/* Sub Tabs Navigation: Params | Authorization | Headers | Body */}
                                <div>
                                    <div className="flex items-center gap-1 border-b border-slate-200/80 dark:border-white/10">
                                        {[
                                            { id: 'params', label: 'Params', icon: Sliders },
                                            { id: 'auth', label: 'Authorization', icon: ShieldCheck },
                                            { id: 'headers', label: 'Headers', icon: Layers },
                                            { id: 'body', label: 'Body', icon: Code2 }
                                        ].map(tab => {
                                            const TabIcon = tab.icon;
                                            const isActive = requestTab === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    onClick={() => setRequestTab(tab.id)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-all relative cursor-pointer ${
                                                        isActive
                                                            ? 'text-orange-600 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-500/10 rounded-t-lg'
                                                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                                                    }`}
                                                >
                                                    <TabIcon className="w-3.5 h-3.5" />
                                                    <span>{tab.label}</span>
                                                    {isActive && (
                                                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Sub-tab content */}
                                    <div className="pt-2.5">
                                        {/* 1. PARAMS TAB */}
                                        {requestTab === 'params' && (
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-[11px] text-slate-500">
                                                    <span>Query Parameters (automatically appended to request URL):</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, params: [...formData.params, { key: '', value: '', description: '' }] })}
                                                        className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                                                    >
                                                        + Add Row
                                                    </button>
                                                </div>

                                                <div className="space-y-1.5">
                                                    {formData.params.map((param, idx) => (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Key"
                                                                value={param.key}
                                                                onChange={(e) => {
                                                                    const next = [...formData.params];
                                                                    next[idx].key = e.target.value;
                                                                    setFormData({ ...formData, params: next });
                                                                }}
                                                                className="w-1/3 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500"
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder="Value (e.g. {{order_no}})"
                                                                value={param.value}
                                                                onChange={(e) => {
                                                                    const next = [...formData.params];
                                                                    next[idx].value = e.target.value;
                                                                    setFormData({ ...formData, params: next });
                                                                }}
                                                                className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 font-mono"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const next = formData.params.filter((_, i) => i !== idx);
                                                                    setFormData({ ...formData, params: next.length > 0 ? next : [{ key: '', value: '', description: '' }] });
                                                                }}
                                                                className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg cursor-pointer transition-colors"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* 2. AUTHORIZATION TAB */}
                                        {requestTab === 'auth' && (
                                            <div className="space-y-3 bg-slate-50/60 dark:bg-white/5 p-3 rounded-xl border border-slate-200/80 dark:border-white/10">
                                                <div className="flex items-center gap-6 text-xs font-bold text-slate-700 dark:text-slate-300">
                                                    {[
                                                        { id: 'none', label: 'No Auth' },
                                                        { id: 'basic', label: 'Basic Auth' },
                                                        { id: 'bearer', label: 'Bearer Token' }
                                                    ].map(type => (
                                                        <label key={type.id} className="inline-flex items-center gap-2 cursor-pointer select-none">
                                                            <input
                                                                type="radio"
                                                                name="authType"
                                                                value={type.id}
                                                                checked={formData.authType === type.id}
                                                                onChange={(e) => setFormData({ ...formData, authType: e.target.value })}
                                                                className="text-orange-500 focus:ring-orange-500 accent-orange-500 cursor-pointer"
                                                            />
                                                            <span>{type.label}</span>
                                                        </label>
                                                    ))}
                                                </div>

                                                {formData.authType === 'basic' && (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                                Username / Key
                                                            </label>
                                                            <input
                                                                type="text"
                                                                placeholder="e.g. {{api_key}}"
                                                                value={formData.authBasicUsername}
                                                                onChange={(e) => setFormData({ ...formData, authBasicUsername: e.target.value })}
                                                                className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                                Password / Secret
                                                            </label>
                                                            <input
                                                                type="password"
                                                                placeholder="e.g. {{api_secret}}"
                                                                value={formData.authBasicPassword}
                                                                onChange={(e) => setFormData({ ...formData, authBasicPassword: e.target.value })}
                                                                className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500"
                                                            />
                                                        </div>
                                                    </div>
                                                )}

                                                {formData.authType === 'bearer' && (
                                                    <div className="pt-1">
                                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                                                            Bearer Token
                                                        </label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. {{bearer_token}}"
                                                            value={formData.authBearerToken}
                                                            onChange={(e) => setFormData({ ...formData, authBearerToken: e.target.value })}
                                                            className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* 3. HEADERS TAB */}
                                        {requestTab === 'headers' && (
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                                        <Info className="w-3.5 h-3.5" />
                                                        <span>Headers JSON format. Dynamic tags supported:</span>
                                                        {['app_id', 'api_secret', 'order_no'].map(v => (
                                                            <button
                                                                key={v}
                                                                type="button"
                                                                onClick={() => handleInsertVariable(v, 'headersJson')}
                                                                className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:opacity-80 cursor-pointer"
                                                            >
                                                                {`{{${v}}}`}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleFormatJson('headersJson')}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                                                        >
                                                            <Sparkles className="w-3 h-3 text-amber-500" />
                                                            <span>Beautify</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy(formData.headersJson, 'headers')}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                                                        >
                                                            {copiedKey === 'headers' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                                            <span>{copiedKey === 'headers' ? 'Copied' : 'Copy'}</span>
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#0d1117] overflow-hidden shadow-xs">
                                                    <div className="flex items-center justify-between px-3 py-1 border-b border-white/10 bg-white/5 text-[11px] text-slate-400 font-mono">
                                                        <span>headers.json</span>
                                                        <span>JSON</span>
                                                    </div>
                                                    <textarea
                                                        rows={7}
                                                        value={formData.headersJson}
                                                        onChange={(e) => setFormData({ ...formData, headersJson: e.target.value })}
                                                        placeholder='{\n  "Content-Type": "application/json",\n  "x-client-id": "{{app_id}}"\n}'
                                                        className="w-full font-mono text-xs p-3 bg-transparent text-emerald-400 placeholder:text-slate-500 outline-none resize-y custom-scrollbar leading-relaxed"
                                                        spellCheck={false}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* 4. BODY TAB */}
                                        {requestTab === 'body' && (
                                            <div className="space-y-2">
                                                {/* Header row with radio selectors and actions */}
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <div className="flex items-center gap-5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                                        {[
                                                            { id: 'none', label: 'none' },
                                                            { id: 'json', label: 'JSON' },
                                                            { id: 'raw', label: 'raw' }
                                                        ].map(b => (
                                                            <label key={b.id} className="inline-flex items-center gap-2 cursor-pointer select-none">
                                                                <input
                                                                    type="radio"
                                                                    name="bodyType"
                                                                    value={b.id}
                                                                    checked={formData.bodyType === b.id}
                                                                    onChange={(e) => setFormData({ ...formData, bodyType: e.target.value })}
                                                                    className="text-orange-500 focus:ring-orange-500 accent-orange-500 cursor-pointer"
                                                                />
                                                                <span>{b.label}</span>
                                                            </label>
                                                        ))}
                                                    </div>

                                                    {formData.bodyType !== 'none' && (
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleFormatJson('bodyContent')}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                                                            >
                                                                <Sparkles className="w-3 h-3 text-amber-500" />
                                                                <span>Beautify</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleCopy(formData.bodyContent, 'body')}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                                                            >
                                                                {copiedKey === 'body' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                                                <span>{copiedKey === 'body' ? 'Copied' : 'Copy'}</span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Variables Quick Insertion Bar */}
                                                {formData.bodyType !== 'none' && (
                                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                                        <span>Insert tag:</span>
                                                        {['order_no', 'amount', 'customer_id', 'customer_phone', 'customer_email'].map(tag => (
                                                            <button
                                                                key={tag}
                                                                type="button"
                                                                onClick={() => handleInsertVariable(tag, 'bodyContent')}
                                                                className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/50 cursor-pointer transition-colors"
                                                            >
                                                                {`{{${tag}}}`}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Code Editor Container */}
                                                {formData.bodyType !== 'none' && (
                                                    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#0d1117] overflow-hidden shadow-xs">
                                                        <div className="flex items-center justify-between px-3 py-1 border-b border-white/10 bg-white/5 text-[11px] text-slate-400 font-mono">
                                                            <span>payload.{formData.bodyType}</span>
                                                            <span className="uppercase">{formData.bodyType}</span>
                                                        </div>
                                                        <textarea
                                                            rows={9}
                                                            value={formData.bodyContent}
                                                            onChange={(e) => setFormData({ ...formData, bodyContent: e.target.value })}
                                                            placeholder='{\n  "order_id": "{{order_no}}",\n  "order_amount": "{{amount}}",\n  "order_currency": "INR"\n}'
                                                            className="w-full font-mono text-xs p-3 bg-transparent text-emerald-400 placeholder:text-slate-500 outline-none resize-y custom-scrollbar leading-relaxed"
                                                            spellCheck={false}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <FormFooter
                        onCancel={() => {
                            setEditingConfig(null);
                            setActiveTab('list');
                        }}
                        isEditing={Boolean(editingConfig)}
                        isSubmitting={submitting}
                    />
                </form>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmDialog
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, configId: null, configName: '' })}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete API Configuration?"
                message={`Are you sure you want to delete "${deleteModal.configName}"? This action cannot be undone.`}
                confirmText="Delete Configuration"
                cancelText="Cancel"
                type="danger"
            />
        </div>
    );
};

export default ApiConfigurationPage;
