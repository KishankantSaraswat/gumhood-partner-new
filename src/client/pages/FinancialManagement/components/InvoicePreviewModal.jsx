import React from 'react';
import { 
    X, FileText, Download, Printer, User, Calendar, 
    CheckCircle2, Clock, AlertCircle, Building2 
} from 'lucide-react';

export const InvoicePreviewModal = ({ isOpen, onClose, invoice, gym }) => {
    if (!isOpen || !invoice) return null;

    const facilityName = gym?.name || 'Gym Facility';
    const facilityAddress = gym?.address || '';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-[#0f121d] w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
                    <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 theme-text" />
                        <h3 className="text-base font-black text-slate-900 dark:text-white">Invoice #{invoice.invoiceNo}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => window.print()}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-600 transition-colors"
                            title="Print"
                        >
                            <Printer className="w-4 h-4" />
                        </button>
                        <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto space-y-5 text-xs custom-scrollbar">
                    {/* Header */}
                    <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-white/10">
                        <div>
                            <h2 className="text-base font-black text-slate-900 dark:text-white">{facilityName}</h2>
                            {facilityAddress && <p className="text-[11px] text-slate-400 mt-0.5">{facilityAddress}</p>}
                            {gym?.phone && <p className="text-[11px] text-slate-400">{gym.phone}</p>}
                        </div>
                        <div className="text-right">
                            <span className="text-sm font-black theme-text uppercase tracking-wider">{invoice.invoiceType || 'Tax Invoice'}</span>
                            <p className="text-[11px] font-bold text-slate-500 mt-1">Invoice Date: {invoice.invoiceDate}</p>
                            <p className="text-[11px] font-bold text-slate-500">Due Date: {invoice.dueDate}</p>
                            <div className="mt-1">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                                    invoice.status === 'Paid'
                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                        : invoice.status === 'Partial'
                                            ? 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                                            : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                                }`}>
                                    {invoice.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Member */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Billed To:</span>
                            <p className="text-sm font-black text-slate-900 dark:text-white">{invoice.member?.name || 'Member'}</p>
                            <p className="text-slate-500">{invoice.member?.code} • {invoice.member?.phone}</p>
                            {invoice.member?.email && <p className="text-slate-500">{invoice.member.email}</p>}
                        </div>
                    </div>

                    {/* Breakdown */}
                    <div className="space-y-2">
                        <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/10 text-slate-600 dark:text-slate-400 font-bold">
                            <span>Total Invoice Amount</span>
                            <span className="font-black text-slate-900 dark:text-white">₹{Number(invoice.amount || 0).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/10 text-emerald-600 font-bold">
                            <span>Paid Amount</span>
                            <span className="font-black">₹{Number(invoice.paid || 0).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between py-2 text-rose-500 font-black text-sm">
                            <span>Remaining Due</span>
                            <span>₹{Number(invoice.due || 0).toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end shrink-0">
                    <button
                        onClick={onClose}
                        className="btn-theme-primary px-5 py-2 rounded-xl font-bold text-xs cursor-pointer"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InvoicePreviewModal;

