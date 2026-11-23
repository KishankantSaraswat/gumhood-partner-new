import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle } from 'lucide-react';

export const CreditNoteModal = ({ isOpen, onClose, invoice, onSuccess, onCreateCreditNote }) => {
    const [amount, setAmount] = useState(() => invoice?.due || invoice?.amount || '');
    const [reason, setReason] = useState('Promotional goodwill waiver');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen || !invoice) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await onCreateCreditNote({
                invoiceId: invoice.id,
                memberId: invoice.member?.id,
                amount: Number(amount),
                reason: reason.trim()
            });
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'Failed to issue credit note');
        } finally {
            setSubmitting(false);
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="bg-white dark:bg-[#0f121d] w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10">
                    <div>
                        <h3 className="text-base font-black text-slate-900 dark:text-white">Issue Credit Note</h3>
                        <p className="text-xs text-slate-500 font-medium">Against Invoice #{invoice.invoiceNo}</p>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
                    {error && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Member:</span>
                            <p className="font-extrabold text-slate-900 dark:text-white">{invoice.member?.name || 'Member'}</p>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Current Invoice Amount:</span>
                            <p className="font-black text-slate-900 dark:text-white text-sm">₹{Number(invoice.amount || 0).toLocaleString('en-IN')}</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Credit Adjustment Amount (₹) *</label>
                        <input
                            type="number"
                            required
                            min="1"
                            max={invoice.amount}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Reason for Credit Note *</label>
                        <textarea
                            rows={3}
                            required
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Reason for adjustment / cancellation / waiver..."
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-medium text-slate-900 dark:text-white"
                        />
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 font-bold text-xs text-slate-600 dark:text-slate-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn-theme-primary px-5 py-2 rounded-xl font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                        >
                            {submitting ? 'Issuing...' : 'Issue Credit Note'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

export default CreditNoteModal;

