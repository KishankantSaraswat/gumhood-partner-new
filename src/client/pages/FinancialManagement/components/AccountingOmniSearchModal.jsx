import React from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Layers, FileText, BarChart3, ArrowRight, CornerDownLeft } from 'lucide-react';

export const AccountingOmniSearchModal = ({
    isOpen,
    onClose,
    query,
    setQuery,
    results = {},
    loading,
    onSelect
}) => {
    if (!isOpen) return null;

    const accounts = results?.accounts || [];
    const journalEntries = results?.journalEntries || [];
    const reports = results?.reports || [];
    const hasResults = accounts.length > 0 || journalEntries.length > 0 || reports.length > 0;

    const modalContent = (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-20 px-4">
            <div
                onClick={onClose}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity animate-in fade-in duration-150"
            />

            <div className="relative w-full max-w-2xl bg-white dark:bg-[#121622] rounded-3xl shadow-2xl border border-slate-200/90 dark:border-white/10 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
                {/* Search Input Bar */}
                <div className="p-4 border-b border-slate-100 dark:border-white/10 flex items-center gap-3">
                    <Search className="w-5 h-5 theme-text shrink-0" />
                    <input
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search ledger, report, account, journal entry..."
                        className="w-full bg-transparent text-sm font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                    />
                    <kbd className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10 text-[10px] font-black text-slate-500">
                        ESC
                    </kbd>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Results list */}
                <div className="max-h-96 overflow-y-auto p-4 space-y-4 text-xs">
                    {loading ? (
                        <div className="py-12 text-center text-slate-400 font-bold">
                            Searching accounts, entries & reports...
                        </div>
                    ) : hasResults ? (
                        <>
                            {/* Accounts */}
                            {accounts.length > 0 && (
                                <div className="space-y-1.5">
                                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2">Accounts</div>
                                    {accounts.map((acc, i) => (
                                        <div
                                            key={i}
                                            onClick={() => {
                                                onSelect('chart-of-accounts', acc);
                                                onClose();
                                            }}
                                            className="p-2.5 rounded-2xl theme-hover-soft flex items-center justify-between cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Layers className="w-4 h-4 theme-text" />
                                                <span className="font-extrabold text-slate-900 dark:text-white">{acc.accountName}</span>
                                                <span className="font-mono text-[10px] text-slate-400">({acc.accountCode})</span>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400">{acc.accountGroup}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Journal Entries */}
                            {journalEntries.length > 0 && (
                                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/5">
                                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2">Journal Entries</div>
                                    {journalEntries.map((je, i) => (
                                        <div
                                            key={i}
                                            onClick={() => {
                                                onSelect('journal-entries', je);
                                                onClose();
                                            }}
                                            className="p-2.5 rounded-2xl theme-hover-soft flex items-center justify-between cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <FileText className="w-4 h-4 theme-text" />
                                                <span className="font-extrabold text-slate-900 dark:text-white">{je.particulars}</span>
                                                <span className="font-mono text-[10px] theme-text font-bold">{je.entryNo}</span>
                                            </div>
                                            <span className="font-black text-slate-900 dark:text-white">₹{Number(je.amount || je.debit || 0).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Reports */}
                            {reports.length > 0 && (
                                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/5">
                                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2">Reports</div>
                                    {reports.map((rep, i) => (
                                        <div
                                            key={i}
                                            onClick={() => {
                                                onSelect(rep.tabKey || 'reports', rep);
                                                onClose();
                                            }}
                                            className="p-2.5 rounded-2xl theme-hover-soft flex items-center justify-between cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <BarChart3 className="w-4 h-4 theme-text" />
                                                <span className="font-extrabold text-slate-900 dark:text-white">{rep.name || rep.title}</span>
                                            </div>
                                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : query.trim() ? (
                        <div className="py-12 text-center text-slate-400 font-bold">
                            No matching accounts, journals or reports found for "{query}"
                        </div>
                    ) : (
                        <div className="py-8 text-center text-slate-400 text-xs">
                            Type an account name, code, journal entry, or report name to search.
                        </div>
                    )}
                </div>

                {/* Footer keyboard cues */}
                <div className="p-3 bg-slate-50 dark:bg-white/5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-semibold px-5">
                    <span>Press <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold">↵</kbd> to select</span>
                    <span>Use <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold">ESC</kbd> to close</span>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default AccountingOmniSearchModal;
