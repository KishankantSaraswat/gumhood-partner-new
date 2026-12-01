import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { DateInput, formatDateDDMMYYYY } from '@/common';
import { 
    X, Check, AlertCircle, Calendar, DollarSign, FileText, 
    CreditCard, User, Building2, Eye, Printer, ShieldCheck,
    Wallet, ChevronDown, CheckCircle2, ArrowRight, Sparkles
} from 'lucide-react';
import { financialService } from '../financial.service';

/**
 * Page 2: "Record Collection" Modal & Live Receipt Preview
 * Matches the reference design in Screenshot 2
 */
export const RecordCollectionModal = ({ isOpen, onClose, onSuccess, gym }) => {
    const [loadingMeta, setLoadingMeta] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Meta lists from backend
    const [metaData, setMetaData] = useState(null);
    const [members, setMembers] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [paymentModes, setPaymentModes] = useState([]);
    const [staffUsers, setStaffUsers] = useState([]);
    const [depositAccounts, setDepositAccounts] = useState([]);

    // Form inputs
    const [selectedMemberId, setSelectedMemberId] = useState('');
    const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
    const [amountToReceive, setAmountToReceive] = useState('');
    const [paymentMode, setPaymentMode] = useState('CASH');
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [receivedOn, setReceivedOn] = useState(() => new Date().toISOString().slice(0, 16));
    const [receivedBy, setReceivedBy] = useState('');
    const [depositAccountId, setDepositAccountId] = useState('');
    const [transactionReference, setTransactionReference] = useState('');
    const [notes, setNotes] = useState('');
    const [sendNotification, setSendNotification] = useState(true);
    const [nextReceiptNo, setNextReceiptNo] = useState('');

    // Fetch initial metadata
    useEffect(() => {
        if (!isOpen) return;

        const loadMeta = async () => {
            setLoadingMeta(true);
            setError('');
            try {
                const gymId = gym?.id || localStorage.getItem('active_gym_id');
                const res = await financialService.getRecordCollectionMeta({ gymId });
                const d = res?.data || res;
                if (d) {
                    setMetaData(d);
                    if (d.nextReceiptNo) setNextReceiptNo(d.nextReceiptNo);
                    if (Array.isArray(d.members) && d.members.length > 0) {
                        setMembers(d.members);
                        setSelectedMemberId(String(d.members[0].id));
                    }
                    if (Array.isArray(d.invoices)) {
                        setInvoices(d.invoices);
                    }
                    if (Array.isArray(d.paymentModes) && d.paymentModes.length > 0) {
                        setPaymentModes(d.paymentModes);
                        setPaymentMode(d.paymentModes[0].value || 'CASH');
                    }
                    if (Array.isArray(d.staffUsers) && d.staffUsers.length > 0) {
                        setStaffUsers(d.staffUsers);
                        setReceivedBy(String(d.staffUsers[0].id));
                    }
                    if (Array.isArray(d.depositAccounts) && d.depositAccounts.length > 0) {
                        setDepositAccounts(d.depositAccounts);
                        setDepositAccountId(String(d.depositAccounts[0].id));
                    }
                }
            } catch (err) {
                console.warn('Failed to load collection meta:', err);
            } finally {
                setLoadingMeta(false);
            }
        };

        loadMeta();
    }, [isOpen, gym?.id]);

    // Available invoices for the selected member
    const memberInvoices = useMemo(() => {
        if (!selectedMemberId) return invoices;
        const filtered = invoices.filter(inv => String(inv.memberId || inv.member_id) === String(selectedMemberId));
        return filtered.length > 0 ? filtered : invoices;
    }, [invoices, selectedMemberId]);

    // Active selected invoice
    const selectedInvoice = useMemo(() => {
        return memberInvoices.find(inv => String(inv.id) === String(selectedInvoiceId)) || memberInvoices[0] || null;
    }, [memberInvoices, selectedInvoiceId]);

    // When active invoice changes, update amountToReceive
    useEffect(() => {
        if (selectedInvoice) {
            setSelectedInvoiceId(String(selectedInvoice.id));
            const due = selectedInvoice.dueAmount ?? selectedInvoice.due ?? selectedInvoice.totalAmount ?? 0;
            setAmountToReceive(String(due));
        }
    }, [selectedInvoice]);

    // Active selected member
    const selectedMember = useMemo(() => {
        return members.find(m => String(m.id) === String(selectedMemberId)) || members[0] || null;
    }, [members, selectedMemberId]);

    // Calculations
    const invoiceTotal = Number(selectedInvoice?.totalAmount || selectedInvoice?.amount || 0);
    const alreadyPaid = Number(selectedInvoice?.alreadyPaid || selectedInvoice?.paid || 0);
    const payingNow = Number(amountToReceive) || 0;
    const remainingDue = Math.max(0, (selectedInvoice?.dueAmount ?? invoiceTotal - alreadyPaid) - payingNow);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!payingNow || payingNow <= 0) {
            setError('Please enter a valid collection amount greater than 0');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const payload = {
                memberId: selectedMemberId ? Number(selectedMemberId) : undefined,
                invoiceId: selectedInvoiceId ? Number(selectedInvoiceId) : undefined,
                amount: payingNow,
                paymentMode: paymentMode.toUpperCase(),
                paymentMethod: paymentMethod || paymentMode,
                receivedOn: receivedOn ? new Date(receivedOn).toISOString() : new Date().toISOString(),
                receivedBy: receivedBy ? Number(receivedBy) : undefined,
                depositAccountId: depositAccountId ? Number(depositAccountId) : undefined,
                referenceNo: transactionReference.trim() || undefined,
                notes: notes.trim() || undefined,
                sendNotification
            };

            await financialService.recordCollection(payload);
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error('Failed to record collection:', err);
            setError(err?.response?.data?.message || err?.message || 'Failed to record collection');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const facilityName = gym?.name || metaData?.facility?.gymName || 'Gym Facility';
    const facilityAddress = gym?.address || metaData?.facility?.address || '';
    const facilityPhone = gym?.phone || metaData?.facility?.phone || '';

    const modalContent = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md overflow-y-auto animate-fade-in">
            <div className="bg-white dark:bg-[#0f121d] w-full max-w-5xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col max-h-[95vh] overflow-hidden">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
                    <div className="flex items-center gap-3">
                        <div 
                            className="w-10 h-10 rounded-2xl theme-gradient-bg flex items-center justify-center shadow-xs"
                        >
                            <Wallet className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Record Collection</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Record a payment received from a member (cash, bank, UPI, card or other).</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {error && (
                    <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Modal Body: Left Inputs (7 cols), Right Preview (5 cols) */}
                <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 custom-scrollbar">
                    {/* LEFT FORM (7 cols) */}
                    <div className="lg:col-span-7 space-y-4">
                        {/* Section 1: Member & Invoice */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <User className="w-3.5 h-3.5 theme-text" />
                                <span>Member & Invoice</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Member <span className="text-rose-500">*</span></label>
                                    <select
                                        value={selectedMemberId}
                                        onChange={(e) => setSelectedMemberId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {members.length > 0 ? (
                                            members.map(m => (
                                                <option key={m.id} value={m.id}>
                                                    {m.name || m.full_name} ({m.code || `MEM-${m.id}`})
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">No members with outstanding balance</option>
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Invoice / Due <span className="text-rose-500">*</span></label>
                                    <select
                                        value={selectedInvoiceId}
                                        onChange={(e) => setSelectedInvoiceId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {memberInvoices.length > 0 ? (
                                            memberInvoices.map(inv => (
                                                <option key={inv.id} value={inv.id}>
                                                    {inv.invoiceNo || `#${inv.id}`} (Due: ₹{Number(inv.dueAmount ?? inv.due ?? inv.totalAmount).toLocaleString('en-IN')})
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">No due invoices</option>
                                        )}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Payment Details */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <CreditCard className="w-3.5 h-3.5 theme-text" />
                                <span>Payment Details</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Amount to Receive <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                                        <input
                                            type="number"
                                            value={amountToReceive}
                                            onChange={(e) => setAmountToReceive(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-7 pr-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-black text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Payment Mode <span className="text-rose-500">*</span></label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            { label: 'Cash', value: 'CASH', icon: Wallet },
                                            { label: 'UPI', value: 'UPI', icon: Sparkles },
                                            { label: 'Card', value: 'CARD', icon: CreditCard },
                                            { label: 'Bank Transfer', value: 'BANK_TRANSFER', icon: Building2 },
                                            { label: 'Other', value: 'OTHER', icon: ArrowRight }
                                        ].map(mode => {
                                            const Icon = mode.icon;
                                            const isActive = paymentMode.toUpperCase() === mode.value;
                                            return (
                                                <button
                                                    key={mode.value}
                                                    type="button"
                                                    onClick={() => {
                                                        setPaymentMode(mode.value);
                                                        setPaymentMethod(mode.label);
                                                    }}
                                                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                                                        isActive
                                                            ? 'theme-bg-solid theme-border-soft shadow-xs'
                                                            : 'bg-white dark:bg-[#121622] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 theme-hover-soft'
                                                    }`}
                                                >
                                                    <Icon className="w-3 h-3" />
                                                    <span>{mode.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Received On <span className="text-rose-500">*</span></label>
                                    <div className="flex items-center gap-1.5">
                                        <DateInput
                                            value={receivedOn ? receivedOn.slice(0, 10) : ''}
                                            onChange={(e) => {
                                                const nextDate = e.target.value;
                                                const timePart = (receivedOn && receivedOn.includes('T')) ? receivedOn.slice(11, 16) : '00:00';
                                                setReceivedOn(nextDate ? `${nextDate}T${timePart || '00:00'}` : '');
                                            }}
                                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                        />
                                        <input
                                            type="time"
                                            value={(receivedOn && receivedOn.includes('T')) ? receivedOn.slice(11, 16) : ''}
                                            onChange={(e) => {
                                                const timeVal = e.target.value || '00:00';
                                                const now = new Date();
                                                const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                                const datePart = receivedOn ? receivedOn.slice(0, 10) : todayIso;
                                                setReceivedOn(`${datePart}T${timeVal}`);
                                            }}
                                            className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring shrink-0"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Received By <span className="text-rose-500">*</span></label>
                                    <select
                                        value={receivedBy}
                                        onChange={(e) => setReceivedBy(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {staffUsers.length > 0 ? (
                                            staffUsers.map(u => (
                                                <option key={u.id} value={u.id}>
                                                    {u.name} ({u.role || 'Staff'})
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">Staff Administrator</option>
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Account / Deposit To <span className="text-rose-500">*</span></label>
                                    <select
                                        value={depositAccountId}
                                        onChange={(e) => setDepositAccountId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {depositAccounts.length > 0 ? (
                                            depositAccounts.map(acc => (
                                                <option key={acc.id} value={acc.id}>
                                                    {acc.name} (₹{Number(acc.balance || 0).toLocaleString('en-IN')})
                                                </option>
                                            ))
                                        ) : (
                                            <>
                                                <option value="1010">Cash in Hand</option>
                                                <option value="1020">Bank Account</option>
                                            </>
                                        )}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Payment Allocation */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 theme-text" />
                                <span>Payment Allocation</span>
                            </h3>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-white/10 text-[10px] font-black uppercase text-slate-400">
                                            <th className="pb-1.5 w-6"></th>
                                            <th className="pb-1.5">Invoice / Item</th>
                                            <th className="pb-1.5 text-right">Due Amount</th>
                                            <th className="pb-1.5 text-right">Pay Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-b border-slate-100 dark:border-white/5 font-bold">
                                            <td className="py-2.5">
                                                <input type="checkbox" defaultChecked readOnly className="rounded theme-checkbox" />
                                            </td>
                                            <td className="py-2.5">
                                                <span className="text-slate-900 dark:text-white block font-black">
                                                    {selectedInvoice?.invoiceNo || '—'} – {selectedInvoice?.itemDescription || '—'}
                                                </span>
                                                <span className="text-[10px] text-slate-400">
                                                    {selectedInvoice?.planPeriod || 'Active Period'}
                                                </span>
                                            </td>
                                            <td className="py-2.5 text-right font-black text-slate-700 dark:text-slate-300">
                                                ₹{Number(selectedInvoice?.dueAmount ?? invoiceTotal).toLocaleString('en-IN')}
                                            </td>
                                            <td className="py-2.5 text-right">
                                                <span className="font-black theme-text">
                                                    ₹{payingNow.toLocaleString('en-IN')}
                                                </span>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div className="pt-2 flex justify-between items-center text-xs">
                                <span className="font-extrabold text-slate-700 dark:text-slate-300">Total Payment</span>
                                <span className="text-sm font-black theme-text">₹{payingNow.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        {/* Section 4: Additional Information */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 theme-text" />
                                <span>Additional Information</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Transaction Reference (Optional)</label>
                                    <input
                                        type="text"
                                        value={transactionReference}
                                        onChange={(e) => setTransactionReference(e.target.value)}
                                        placeholder="e.g. UPI Ref No., Bank Txn ID, Cash Slip No."
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Notes (Optional)</label>
                                    <input
                                        type="text"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Add any notes (e.g. advance, settlement, etc.)"
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none theme-focus-ring"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sendNotification}
                                        onChange={(e) => setSendNotification(e.target.checked)}
                                        className="rounded theme-checkbox"
                                    />
                                    <span>Generate and share receipt with member (Email / WhatsApp)</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Payment Summary & Receipt Live Preview (5 cols) */}
                    <div className="lg:col-span-5 space-y-4">
                        {/* 1. Payment Summary Card */}
                        <div className="p-4 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-2.5 text-xs">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <CreditCard className="w-3.5 h-3.5 theme-text" />
                                <span>Payment Summary</span>
                            </h3>

                            <div className="space-y-1.5 pt-1">
                                <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                    <span>Invoice Amount</span>
                                    <span className="font-black text-slate-900 dark:text-white">₹{invoiceTotal.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                    <span>Already Paid</span>
                                    <span className="font-black text-slate-900 dark:text-white">₹{alreadyPaid.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                    <span>Due Amount</span>
                                    <span className="font-black text-slate-900 dark:text-white">₹{(selectedInvoice?.dueAmount ?? invoiceTotal - alreadyPaid).toLocaleString('en-IN')}</span>
                                </div>

                                <div className="p-2.5 rounded-xl theme-panel-tint border flex justify-between items-center">
                                    <span className="font-extrabold theme-text">Paying Now</span>
                                    <span className="text-sm font-black theme-text">₹{payingNow.toLocaleString('en-IN')}</span>
                                </div>

                                <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400 pt-1">
                                    <span>Remaining Due</span>
                                    <span className={`font-black ${remainingDue > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                                        ₹{remainingDue.toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* 2. Receipt Live Preview Card */}
                        <div className="p-5 rounded-3xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 shadow-lg text-xs space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                    <Eye className="w-3.5 h-3.5 theme-text" />
                                    <span>Receipt Preview</span>
                                </div>
                                <span className="px-2 py-0.5 rounded-md theme-badge font-extrabold text-[10px] uppercase tracking-wider">
                                    PDF
                                </span>
                            </div>

                            <div className="flex items-start justify-between pt-1">
                                <div>
                                    <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">{facilityName}</h4>
                                    {facilityAddress && <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{facilityAddress}</p>}
                                    {facilityPhone && <p className="text-[10px] text-slate-400">{facilityPhone}</p>}
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-black text-xs tracking-wider">
                                    RECEIPT
                                </span>
                            </div>

                            <div className="text-[10px] text-slate-500 font-semibold flex justify-between pt-1 border-t border-slate-100 dark:border-white/5">
                                <span>Receipt No: <strong className="text-slate-900 dark:text-white">{nextReceiptNo || '—'}</strong></span>
                                <span>Date: {formatDateDDMMYYYY(receivedOn)}</span>
                            </div>

                            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 space-y-1.5 text-[11px]">
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Received From</span>
                                    <span className="font-extrabold text-slate-900 dark:text-white">
                                        {selectedMember ? `${selectedMember.name} (${selectedMember.code || `MEM-${selectedMember.id}`})` : '—'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Towards</span>
                                    <span className="font-extrabold text-slate-900 dark:text-white truncate max-w-[200px]">
                                        {selectedInvoice?.itemDescription || selectedInvoice?.description || '—'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400 font-bold">Payment Mode</span>
                                    <span className="font-extrabold theme-text uppercase">{paymentMode}</span>
                                </div>
                                <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-white/10 font-bold">
                                    <span className="text-slate-700 dark:text-slate-300">Amount Received</span>
                                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">₹{payingNow.toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>Payment will be recorded and a receipt will be generated.</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal Footer Actions */}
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
                        disabled={submitting || payingNow <= 0}
                        className="btn-theme-primary px-5 py-2 rounded-xl font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        <Check className="w-3.5 h-3.5" />
                        <span>{submitting ? 'Recording Collection...' : 'Record Collection'}</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default RecordCollectionModal;

