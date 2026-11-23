import React, { useState, useEffect, useMemo } from 'react';
import {
    ArrowLeft, Calendar, FileText, CheckCircle2, AlertCircle,
    Plus, Trash2, ShieldCheck, X, Check, Save, Info,
    HelpCircle, Hash, Layers
} from 'lucide-react';
import { financialService } from '../financial.service';

/**
 * Screen 1: Create Journal Entry Page / Subview
 * Matches Image 1 exactly:
 * - Back button with subtitle
 * - Entry Date, Entry Type, Reference No, Status
 * - Particulars / Narration
 * - Journal Entry Lines Table (Account Name, Code, Debit, Credit, Delete, + Add Line)
 * - Real-time totals and "Entry is Balanced" badge
 * - Journal Entry Summary Box & Guidelines Box
 * - Footer: Cancel, Save as Draft, Post Journal Entry
 */
export const CreateJournalEntry = ({
    onBack,
    onSuccess,
    gymId,
    initialData = null
}) => {
    // Form metadata from GET /journal-entries/meta
    const [meta, setMeta] = useState({
        entryTypes: ['Expense', 'Revenue', 'Receipt', 'Asset', 'Transfer', 'Refund'],
        statuses: ['Posted', 'Draft'],
        nextEntryNo: '',
        nextReferenceNo: '',
        accounts: [],
        guidelines: [
            "Debit and Credit amounts must be equal.",
            "Use correct accounts from the Chart of Accounts.",
            "Provide a clear and meaningful narration.",
            "Once posted, the entry cannot be edited.",
            "For corrections, use a Reverse Journal Entry."
        ]
    });

    // Form inputs
    const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
    const [entryType, setEntryType] = useState('Expense');
    const [referenceNo, setReferenceNo] = useState('');
    const [status, setStatus] = useState('Posted');
    const [particulars, setParticulars] = useState('');

    // Lines state
    const [lines, setLines] = useState([
        { id: 1, accountCode: '', accountName: '', debit: 0, credit: 0, description: '' },
        { id: 2, accountCode: '', accountName: '', debit: 0, credit: 0, description: '' }
    ]);

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Load meta on mount
    useEffect(() => {
        let isMounted = true;
        const fetchMeta = async () => {
            try {
                const res = await financialService.getJournalEntryMeta({ gymId });
                const metaData = res.data || res;
                if (isMounted && metaData) {
                    setMeta(prev => ({
                        ...prev,
                        ...metaData,
                        accounts: metaData.accounts || prev.accounts,
                        guidelines: metaData.guidelines || prev.guidelines
                    }));
                    if (metaData.nextReferenceNo && !referenceNo) {
                        setReferenceNo(metaData.nextReferenceNo);
                    }
                }
            } catch (err) {
                console.warn('Could not fetch journal entry meta:', err);
            }
        };
        fetchMeta();
        return () => { isMounted = false; };
    }, [gymId]);

    // Handle account change on a line
    const handleAccountChange = (lineIndex, accountCode) => {
        const found = (meta.accounts || []).find(a => String(a.accountCode) === String(accountCode));
        setLines(prev => {
            const next = [...prev];
            next[lineIndex] = {
                ...next[lineIndex],
                accountCode: accountCode,
                accountName: found ? found.accountName : next[lineIndex].accountName
            };
            return next;
        });
    };

    // Update debit or credit
    const handleAmountChange = (lineIndex, field, val) => {
        const numVal = parseFloat(val) || 0;
        setLines(prev => {
            const next = [...prev];
            next[lineIndex] = {
                ...next[lineIndex],
                [field]: numVal
            };
            return next;
        });
    };

    // Add new line item
    const handleAddLine = () => {
        const nextId = lines.length > 0 ? Math.max(...lines.map(l => l.id || 0)) + 1 : 1;
        setLines(prev => [
            ...prev,
            { id: nextId, accountCode: '', accountName: '', debit: 0, credit: 0, description: '' }
        ]);
    };

    // Remove line item
    const handleRemoveLine = (lineIndex) => {
        if (lines.length <= 2) {
            alert('A double-entry transaction requires at least 2 lines.');
            return;
        }
        setLines(prev => prev.filter((_, idx) => idx !== lineIndex));
    };

    // Real-time calculations
    const totalDebit = useMemo(() => {
        return lines.reduce((acc, curr) => acc + (parseFloat(curr.debit) || 0), 0);
    }, [lines]);

    const totalCredit = useMemo(() => {
        return lines.reduce((acc, curr) => acc + (parseFloat(curr.credit) || 0), 0);
    }, [lines]);

    const difference = Math.abs(totalDebit - totalCredit);
    const isBalanced = totalDebit > 0 && totalCredit > 0 && difference === 0;

    // Submit handler
    const handleSubmit = async (submitStatus = 'Posted') => {
        if (lines.length < 2) {
            setError('At least 2 lines are required for a double-entry transaction.');
            return;
        }

        if (submitStatus === 'Posted' && !isBalanced) {
            setError(`Transaction is unbalanced. Difference: ₹${difference.toLocaleString('en-IN', { minimumFractionDigits: 2 })}. Total Debit must equal Total Credit.`);
            return;
        }

        for (let i = 0; i < lines.length; i++) {
            if (!lines[i].accountCode) {
                setError(`Please select an account for line #${i + 1}`);
                return;
            }
        }

        setSubmitting(true);
        setError('');

        const payload = {
            entryDate,
            entryType,
            referenceNo: referenceNo.trim() || undefined,
            status: submitStatus,
            particulars: particulars.trim() || undefined,
            lines: lines.map(l => ({
                accountCode: l.accountCode,
                accountName: l.accountName,
                debit: parseFloat(l.debit) || 0,
                credit: parseFloat(l.credit) || 0,
                description: l.description || particulars
            })),
            gymId: gymId ? Number(gymId) : undefined
        };

        try {
            await financialService.createJournalEntry(payload);
            if (onSuccess) onSuccess();
            if (onBack) onBack();
        } catch (err) {
            console.error('Failed to save journal entry:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to save journal entry.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-200">
            {/* Header with Back Button matching Image 1 */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onBack}
                    className="p-2 rounded-2xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-300 theme-hover-soft transition-colors shadow-2xs cursor-pointer"
                    title="Back to Journal Entries"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        <span>Create Journal Entry</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        Record a new financial transaction by selecting accounts and entering debit and credit amounts.
                    </p>
                </div>
            </div>

            {error && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* 2-Column Main Layout: Left Form & Lines (8 cols), Right Summary & Guidelines (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                {/* LEFT COLUMN: Main Form & Lines Table (8 cols) */}
                <div className="lg:col-span-8 space-y-4">
                    {/* Top Meta Card: Date, Type, Ref, Status & Particulars */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                            {/* Entry Date */}
                            <div>
                                <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                                    Entry Date <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={entryDate}
                                        onChange={(e) => setEntryDate(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* Entry Type */}
                            <div>
                                <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                                    Entry Type <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        value={entryType}
                                        onChange={(e) => setEntryType(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        {(meta.entryTypes || ['Expense', 'Revenue', 'Receipt', 'Asset', 'Transfer', 'Refund']).map((t) => (
                                            <option key={t} value={t} className="bg-white dark:bg-[#121622]">{t}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Reference No */}
                            <div>
                                <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                                    Reference No.
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">#</span>
                                    <input
                                        type="text"
                                        value={referenceNo}
                                        onChange={(e) => setReferenceNo(e.target.value)}
                                        placeholder="e.g. EXP-00001"
                                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring"
                                    />
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                                    Status
                                </label>
                                <div className="relative">
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold focus:outline-none theme-focus-ring cursor-pointer"
                                    >
                                        <option value="Posted" className="bg-white dark:bg-[#121622]">Posted</option>
                                        <option value="Draft" className="bg-white dark:bg-[#121622]">Draft</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Particulars / Narration */}
                        <div className="text-xs">
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300">
                                    Particulars / Narration <span className="text-rose-500">*</span>
                                </label>
                                <span className="text-[10px] text-slate-400">{particulars.length}/250</span>
                            </div>
                            <div className="relative">
                                <textarea
                                    rows={2}
                                    maxLength={250}
                                    value={particulars}
                                    onChange={(e) => setParticulars(e.target.value)}
                                    placeholder="e.g. Monthly utility or operational expense narration..."
                                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-medium text-xs focus:outline-none theme-focus-ring resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Journal Entry Lines Table */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3">
                        <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                            Journal Entry Lines
                        </h3>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-white/5 text-[10px] font-black uppercase text-slate-400 bg-slate-50/50 dark:bg-white/5">
                                        <th className="py-2 px-2 w-8">#</th>
                                        <th className="py-2 px-2">Account Name <span className="text-rose-500">*</span></th>
                                        <th className="py-2 px-2 w-28">Account Code</th>
                                        <th className="py-2 px-2 text-right w-36">Debit (₹)</th>
                                        <th className="py-2 px-2 text-right w-36">Credit (₹)</th>
                                        <th className="py-2 px-2 text-center w-12">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {lines.map((line, idx) => (
                                        <tr key={line.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                                            <td className="py-2 px-2 font-bold text-slate-400">{idx + 1}</td>
                                            
                                            {/* Account Name Dropdown */}
                                            <td className="py-2 px-2">
                                                <select
                                                    value={line.accountCode}
                                                    onChange={(e) => handleAccountChange(idx, e.target.value)}
                                                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none theme-focus-ring cursor-pointer"
                                                >
                                                    <option value="" className="bg-white dark:bg-[#121622]">Select Account</option>
                                                    {(meta.accounts || []).map((acc) => (
                                                        <option key={acc.accountCode} value={acc.accountCode} className="bg-white dark:bg-[#121622]">
                                                            {acc.label || `${acc.accountName} (${acc.accountCode})`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            {/* Account Code (Readonly or synced) */}
                                            <td className="py-2 px-2">
                                                <span className="font-mono font-black text-slate-900 dark:text-white px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-[11px] inline-block">
                                                    {line.accountCode || '—'}
                                                </span>
                                            </td>

                                            {/* Debit Input */}
                                            <td className="py-2 px-2 text-right">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={line.debit === 0 ? '' : line.debit}
                                                    onChange={(e) => handleAmountChange(idx, 'debit', e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-black text-right text-xs focus:outline-none theme-focus-ring"
                                                />
                                            </td>

                                            {/* Credit Input */}
                                            <td className="py-2 px-2 text-right">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={line.credit === 0 ? '' : line.credit}
                                                    onChange={(e) => handleAmountChange(idx, 'credit', e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-black text-right text-xs focus:outline-none theme-focus-ring"
                                                />
                                            </td>

                                            {/* Delete Action */}
                                            <td className="py-2 px-2 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveLine(idx)}
                                                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                                    title="Delete Line"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Line Button */}
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={handleAddLine}
                                className="px-3.5 py-1.5 rounded-xl theme-badge border text-xs font-black flex items-center gap-1.5 theme-hover-soft transition-colors cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Line</span>
                            </button>
                        </div>

                        {/* Total Bar with Real-time Balance Indicator */}
                        <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-6">
                                <span className="font-black text-sm text-slate-900 dark:text-white">Total</span>
                                <div className="flex items-center gap-4">
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block">Total Debit</span>
                                        <span className="font-black text-slate-900 dark:text-white text-sm">
                                            ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold block">Total Credit</span>
                                        <span className="font-black text-slate-900 dark:text-white text-sm">
                                            ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Balance Badge */}
                            <div>
                                {isBalanced ? (
                                    <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-black text-xs flex items-center gap-1.5 shadow-2xs">
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Entry is Balanced</span>
                                    </span>
                                ) : (
                                    <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 font-black text-xs flex items-center gap-1.5 shadow-2xs">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>Difference: ₹{difference.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Journal Entry Summary & Guidelines (4 cols) */}
                <div className="lg:col-span-4 space-y-4">
                    {/* 1. Journal Entry Summary Box */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-3 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 theme-text" />
                            <span>Journal Entry Summary</span>
                        </h4>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Entry Type</span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-200">
                                    {entryType}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Debit</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Total Credit</span>
                                <span className="font-black text-slate-900 dark:text-white">
                                    ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-bold">
                                <span>Difference</span>
                                <span className={`font-black ${difference === 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                                    ₹{difference.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex justify-between items-center font-bold">
                                <span>Status</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                                    isBalanced ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                }`}>
                                    {isBalanced ? 'Balanced' : 'Unbalanced'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Guidelines Box matching Image 1 */}
                    <div className="bg-white/95 dark:bg-[#121622]/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2.5 text-xs">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Info className="w-3.5 h-3.5 theme-text" />
                            <span>Guidelines</span>
                        </h4>

                        <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400">
                            {(meta.guidelines || []).map((guide, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                    <span>{guide}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Actions matching Image 1 */}
            <div className="flex items-center justify-between pt-2">
                <button
                    type="button"
                    onClick={onBack}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 font-bold text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                    Cancel
                </button>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => handleSubmit('Draft')}
                        disabled={submitting}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 font-black text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save as Draft</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleSubmit('Posted')}
                        disabled={submitting || !isBalanced}
                        className="btn-theme-primary px-5 py-2 rounded-xl font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        <Check className="w-3.5 h-3.5" />
                        <span>{submitting ? 'Posting...' : 'Post Journal Entry'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateJournalEntry;
