import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    X, Landmark, Hash, Tag, Layers, FolderTree,
    DollarSign, HelpCircle, FileText, Check, ShieldAlert,
    ToggleLeft, ToggleRight
} from 'lucide-react';
import { financialService } from '../financial.service';

/**
 * Screen 3: "Add / Edit Account" Drawer Modal
 * Exact implementation matching user design (Image 3)
 */
export const AddAccountDrawer = ({
    isOpen,
    onClose,
    onSuccess,
    editingAccount = null,
    meta = null,
    gymId
}) => {
    // Form fields
    const [accountCode, setAccountCode] = useState('');
    const [accountName, setAccountName] = useState('');
    const [accountGroup, setAccountGroup] = useState('Expenses');
    const [accountType, setAccountType] = useState('Operating Expense');
    const [parentAccountId, setParentAccountId] = useState('');
    const [openingBalance, setOpeningBalance] = useState('0.00');
    const [normalBalance, setNormalBalance] = useState('Debit');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [isSystemAccount, setIsSystemAccount] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Pre-populate data when opened for edit or creation
    useEffect(() => {
        if (!isOpen) return;

        if (editingAccount) {
            setAccountCode(editingAccount.accountCode || '');
            setAccountName(editingAccount.accountName || '');
            setAccountGroup(editingAccount.accountGroup || editingAccount.group || 'Expenses');
            setAccountType(editingAccount.accountType || editingAccount.type || 'Operating Expense');
            setParentAccountId(editingAccount.parentAccountId || '');
            setOpeningBalance(editingAccount.openingBalance !== undefined ? String(editingAccount.openingBalance) : '0.00');
            setNormalBalance(editingAccount.normalBalance || (['Assets', 'Expenses'].includes(editingAccount.accountGroup) ? 'Debit' : 'Credit'));
            setDescription(editingAccount.description || '');
            setIsActive(editingAccount.isActive !== false);
            setIsSystemAccount(Boolean(editingAccount.isSystemAccount));
        } else {
            // New account default
            const suggestedCode = meta?.suggestedCode || '5200';
            setAccountCode(suggestedCode);
            setAccountName('');
            setAccountGroup('Expenses');
            setAccountType('Operating Expense');
            setParentAccountId(meta?.defaultParentId || '');
            setOpeningBalance('0.00');
            setNormalBalance('Debit');
            setDescription('');
            setIsActive(true);
            setIsSystemAccount(false);
        }
        setError('');
    }, [isOpen, editingAccount, meta]);

    // Automatically set default normal balance when accountGroup changes
    const handleGroupChange = (grp) => {
        setAccountGroup(grp);
        if (['Assets', 'Expenses'].includes(grp)) {
            setNormalBalance('Debit');
        } else {
            setNormalBalance('Credit');
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!accountCode.trim()) {
            setError('Account code is required');
            return;
        }
        if (!accountName.trim()) {
            setError('Account name is required');
            return;
        }

        setSubmitting(true);
        setError('');

        const payload = {
            accountCode: accountCode.trim(),
            accountName: accountName.trim(),
            accountGroup,
            accountType,
            parentAccountId: parentAccountId ? Number(parentAccountId) : null,
            openingBalance: Number(openingBalance) || 0,
            normalBalance,
            description: description.trim(),
            isActive,
            isSystemAccount,
            ...(gymId ? { gymId: Number(gymId) } : {})
        };

        try {
            if (editingAccount?.id) {
                await financialService.updateAccount(editingAccount.id, payload);
            } else {
                await financialService.createAccount(payload);
            }
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error('Error saving account:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to save account');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const groupOptions = meta?.groups || ['Assets', 'Liabilities', 'Equity', 'Income', 'Expenses'];
    const typeOptions = meta?.types || [
        'Current Asset', 'Non-Current Asset', 'Current Liability',
        'Non-Current Liability', 'Equity', 'Operating Income',
        'Other Income', 'Operating Expense', 'Non-Operating Expense'
    ];
    const parentAccounts = Array.isArray(meta?.parentAccounts) ? meta.parentAccounts : [];

    const drawerContent = (
        <div className="fixed inset-0 z-[9999] overflow-hidden flex justify-end">
            {/* Backdrop with blur */}
            <div
                onClick={onClose}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
            />

            {/* Slide-over Right Drawer Panel */}
            <div className="relative w-full max-w-md bg-white dark:bg-[#121622] h-full shadow-2xl flex flex-col justify-between border-l border-slate-200/90 dark:border-white/10 z-10 animate-in slide-in-from-right duration-300">
                
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-2xl theme-gradient-bg flex items-center justify-center shadow-md"
                        >
                            <Landmark className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-black text-slate-900 dark:text-white">
                                {editingAccount ? 'Edit Account' : 'Add Account'}
                            </h2>
                            <p className="text-xs text-slate-400">
                                {editingAccount ? 'Update financial account details.' : 'Create a new financial account in your chart of accounts.'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Body (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {error && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Account Code & Account Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                Account Code <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400 font-bold">#</span>
                                <input
                                    type="text"
                                    value={accountCode}
                                    onChange={(e) => setAccountCode(e.target.value)}
                                    placeholder="e.g. 5200"
                                    disabled={editingAccount?.isSystemAccount}
                                    className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                Account Name <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400 font-bold">A</span>
                                <input
                                    type="text"
                                    value={accountName}
                                    onChange={(e) => setAccountName(e.target.value)}
                                    placeholder="e.g. Internet Expense"
                                    className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Account Group & Account Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                Account Group <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={accountGroup}
                                onChange={(e) => handleGroupChange(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                            >
                                {groupOptions.map((grp) => (
                                    <option key={grp} value={grp} className="bg-white dark:bg-[#121622]">{grp}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                Account Type <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={accountType}
                                onChange={(e) => setAccountType(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                            >
                                {typeOptions.map((typ) => (
                                    <option key={typ} value={typ} className="bg-white dark:bg-[#121622]">{typ}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Parent Account */}
                    <div className="text-xs">
                        <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                            Parent Account
                        </label>
                        <select
                            value={parentAccountId}
                            onChange={(e) => setParentAccountId(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                        >
                            <option value="" className="bg-white dark:bg-[#121622]">None (Top Level Account)</option>
                            {parentAccounts.map((p) => (
                                <option key={p.id} value={p.id} className="bg-white dark:bg-[#121622]">{p.name || `${p.accountName} (${p.accountCode})`}</option>
                            ))}
                        </select>
                    </div>

                    {/* Opening Balance & Normal Balance */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                Opening Balance (₹)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={openingBalance}
                                    onChange={(e) => setOpeningBalance(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="flex items-center gap-1 text-[11px] font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                                <span>Normal Balance</span>
                                <HelpCircle className="w-3 h-3 text-slate-400" />
                            </label>
                            <select
                                value={normalBalance}
                                onChange={(e) => setNormalBalance(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                            >
                                <option value="Debit" className="bg-white dark:bg-[#121622]">Debit</option>
                                <option value="Credit" className="bg-white dark:bg-[#121622]">Credit</option>
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="text-xs">
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-[11px] font-extrabold text-slate-700 dark:text-slate-300">
                                Description (Optional)
                            </label>
                            <span className="text-[10px] text-slate-400">{description.length}/250</span>
                        </div>
                        <textarea
                            rows={3}
                            maxLength={250}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Monthly internet and Wi-Fi expense for the gym."
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 font-medium text-xs focus:outline-none theme-focus-ring resize-none"
                        />
                    </div>

                    {/* Account Settings Box (Active & System Account Toggles) */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3.5 text-xs">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Landmark className="w-3.5 h-3.5 theme-text" />
                            <span>Account Settings</span>
                        </h4>

                        {/* Active Account Toggle */}
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-extrabold text-slate-900 dark:text-white">Active Account</div>
                                <div className="text-[11px] text-slate-400">Make this account available for transactions.</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsActive(!isActive)}
                                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                                    isActive ? 'theme-bg-solid' : 'bg-slate-300 dark:bg-slate-700'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                                    isActive ? 'translate-x-5' : 'translate-x-0'
                                }`} />
                            </button>
                        </div>

                        {/* System Account Toggle */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5">
                            <div>
                                <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                                    <span>System Account</span>
                                    <HelpCircle className="w-3 h-3 text-slate-400" />
                                </div>
                                <div className="text-[11px] text-slate-400 leading-tight">
                                    System accounts are used by the application and cannot be deleted.
                                </div>
                            </div>
                            <button
                                type="button"
                                disabled={Boolean(editingAccount?.isSystemAccount)}
                                onClick={() => setIsSystemAccount(!isSystemAccount)}
                                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer disabled:opacity-50 ${
                                    isSystemAccount ? 'theme-bg-solid' : 'bg-slate-300 dark:bg-slate-700'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                                    isSystemAccount ? 'translate-x-5' : 'translate-x-0'
                                }`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-3 bg-slate-50/50 dark:bg-white/5 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 font-bold text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="btn-theme-primary px-5 py-2 rounded-xl font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        <Check className="w-3.5 h-3.5" />
                        <span>{submitting ? 'Saving...' : 'Save Account'}</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(drawerContent, document.body);
};

export default AddAccountDrawer;
