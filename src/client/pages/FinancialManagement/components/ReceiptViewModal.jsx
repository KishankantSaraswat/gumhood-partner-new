import React from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Printer, Download, Eye, Calendar, User, Building2 } from 'lucide-react';

export const ReceiptViewModal = ({ isOpen, onClose, receipt, gym }) => {
    if (!isOpen || !receipt) return null;

    const facilityName = gym?.name || 'Gym Facility';
    const facilityAddress = gym?.address || '';
    const facilityPhone = gym?.phone || '';

    const modalContent = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="bg-white dark:bg-[#0f121d] w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        <h3 className="text-base font-black text-slate-900 dark:text-white">Receipt {receipt.receiptNo}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => window.print()}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
                            title="Print Receipt"
                        >
                            <Printer className="w-4 h-4" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-4 text-xs">
                    {/* Facility Header */}
                    <div className="flex justify-between items-start pb-3 border-b border-slate-100 dark:border-white/10">
                        <div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white">{facilityName}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">{facilityAddress}</p>
                            <p className="text-[11px] text-slate-400">{facilityPhone}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 font-extrabold text-[10px] uppercase border border-emerald-500/20">
                            {receipt.status || 'Success'}
                        </span>
                    </div>

                    {/* Member Details */}
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Billed To</span>
                        <div className="font-black text-slate-900 dark:text-white text-xs">{receipt.member?.name || 'Member'}</div>
                        <div className="text-[11px] text-slate-500">{receipt.member?.code || `MEM-${receipt.member?.id}`} • {receipt.member?.phone}</div>
                    </div>

                    {/* Payment breakdown */}
                    <div className="space-y-2 pt-1">
                        <div className="flex justify-between text-slate-500">
                            <span>Receipt Number</span>
                            <span className="font-bold text-slate-900 dark:text-white">{receipt.receiptNo}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                            <span>Transaction ID</span>
                            <span className="font-bold text-slate-900 dark:text-white">{receipt.transactionId || '—'}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                            <span>Payment Date & Time</span>
                            <span className="font-bold text-slate-900 dark:text-white">{receipt.dateTime}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                            <span>Payment Mode</span>
                            <span className="font-bold theme-text uppercase">{receipt.paymentMode} {receipt.paymentMethod ? `(${receipt.paymentMethod})` : ''}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                            <span>Plan / Item</span>
                            <span className="font-bold text-slate-900 dark:text-white">{receipt.planOrItem}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex justify-between items-center">
                            <span className="font-extrabold text-slate-900 dark:text-white text-sm">Amount Paid</span>
                            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                                ₹{Number(receipt.amount || 0).toLocaleString('en-IN')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-3 border-t border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 flex justify-end">
                    <button
                        onClick={onClose}
                        className="btn-theme-primary px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default ReceiptViewModal;

