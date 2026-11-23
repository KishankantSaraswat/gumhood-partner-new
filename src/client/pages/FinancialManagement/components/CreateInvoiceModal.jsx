import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
    X, Plus, Trash2, Calendar, FileText, User, Tag, 
    Percent, DollarSign, Check, Eye, Download, Printer,
    CreditCard, ArrowRight, ShieldCheck, AlertCircle, Sparkles
} from 'lucide-react';
import { financialService } from '../financial.service';
import { taxMasterService } from '../taxMaster.service';
import { clientMemberService } from '../../../services/clientMember.service';
import branchService, { isAllBranchesMode } from '../../../services/branch.service';
import api from '@/common/utils/api';

/**
 * Screen 3: "Create Invoice" Modal with Real-Time Interactive Live Preview
 * Matches the reference layout in Screenshot 1
 */
export const CreateInvoiceModal = ({ isOpen, onClose, onSuccess, gym, invoiceToEdit = null, isReadOnly = false }) => {
    const isEditing = Boolean(invoiceToEdit?.id) && !isReadOnly;
    const isViewing = Boolean(invoiceToEdit?.id) && isReadOnly;

    const [loadingMeta, setLoadingMeta] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    // Metadata fetched from backend
    const [metaData, setMetaData] = useState(null);
    const [membersList, setMembersList] = useState([]);
    const [plansList, setPlansList] = useState([]);
    const [taxesList, setTaxesList] = useState([]);
    const [branchesList, setBranchesList] = useState([]);
    const [selectedBranchId, setSelectedBranchId] = useState('');
    const [defaultTaxRate, setDefaultTaxRate] = useState(0);

    // Form State
    const [invoiceType, setInvoiceType] = useState('Membership');
    const [invoiceNo, setInvoiceNo] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [selectedMemberId, setSelectedMemberId] = useState('');
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [planPeriod, setPlanPeriod] = useState('Current Billing Cycle');

    // Dynamic Items list
    const [items, setItems] = useState([
        {
            id: 1,
            description: '',
            subDescription: '',
            itemType: 'MEMBERSHIP',
            itemReferenceId: '',
            quantity: 1,
            unitPrice: 0,
            discountAmount: 0,
            taxRate: 18
        }
    ]);

    const [notes, setNotes] = useState('');
    const [termsAndConditions, setTermsAndConditions] = useState('Default Terms & Conditions');
    const [sendNotification, setSendNotification] = useState(true);

    // Load initial metadata & fallback members/plans if needed
    useEffect(() => {
        if (!isOpen) return;
        const loadInitialData = async () => {
            setLoadingMeta(true);
            try {
                const gymId = gym?.id || localStorage.getItem('active_gym_id');
                // 1. Try create-meta
                let loadedTaxes = [];
                let loadedDefaultRate = null;
                try {
                    const metaRes = await financialService.getCreateInvoiceMeta({ gymId });
                    if (metaRes?.data || metaRes?.facility) {
                        const d = metaRes.data || metaRes;
                        setMetaData(d);
                        if (d.nextInvoiceNo) setInvoiceNo(d.nextInvoiceNo);
                        if (d.members?.length > 0) setMembersList(d.members);
                        if (d.plans?.length > 0) setPlansList(d.plans);
                        if (Array.isArray(d.taxes) && d.taxes.length > 0) {
                            loadedTaxes = d.taxes;
                            setTaxesList(d.taxes);
                        }
                        if (d.defaultTax && d.defaultTax.rate !== undefined) {
                            loadedDefaultRate = Number(d.defaultTax.rate);
                            setDefaultTaxRate(loadedDefaultRate);
                        }
                    }
                } catch (metaErr) {
                    console.debug('Meta endpoint fallback:', metaErr);
                }

                // 1b. Load active taxes from Tax Master if not provided in create-meta
                if (loadedTaxes.length === 0) {
                    try {
                        const taxRes = await taxMasterService.getActiveTaxes({ gymId });
                        if (Array.isArray(taxRes?.taxes)) {
                            setTaxesList(taxRes.taxes);
                        }
                        if (taxRes?.defaultTax && taxRes.defaultTax.rate !== undefined) {
                            loadedDefaultRate = Number(taxRes.defaultTax.rate);
                            setDefaultTaxRate(loadedDefaultRate);
                        }
                    } catch (_) {}
                }

                if (!invoiceToEdit && loadedDefaultRate !== null) {
                    setItems(prev => prev.map(it => ({ ...it, taxRate: loadedDefaultRate })));
                }

                // 2. Fetch members list if empty
                try {
                    const membersRes = await clientMemberService.getMembers({ gymId, page: 1, limit: 100 });
                    const list = membersRes?.data || membersRes?.members || membersRes || [];
                    if (Array.isArray(list) && list.length > 0) {
                        setMembersList(list);
                        if (!selectedMemberId) setSelectedMemberId(list[0].id);
                    }
                } catch (_) {}

                // 3. Fetch gym plans if empty
                try {
                    if (gymId) {
                        const plansRes = await api.get(`/gymdb/plans/gym/${gymId}`);
                        const pList = plansRes?.data || plansRes || [];
                        if (Array.isArray(pList) && pList.length > 0) {
                            setPlansList(pList);
                            if (!selectedPlanId) setSelectedPlanId(pList[0].id);
                        }
                    }
                } catch (_) {}

                // 4. Load branches if owner is creating invoice in ALL Branches mode
                if (!invoiceToEdit && isAllBranchesMode()) {
                    try {
                        const brRes = await branchService.getBranches({ companyId: gymId, status: 'active' });
                        const brList = Array.isArray(brRes?.branches) ? brRes.branches : [];
                        setBranchesList(brList);
                        if (brList.length === 1) {
                            setSelectedBranchId(String(brList[0].id));
                        }
                    } catch (_) {}
                }
            } finally {
                setLoadingMeta(false);
            }
        };

        // Populate form if editing or viewing
        const loadExistingInvoice = async () => {
            if (!invoiceToEdit) return;
            const targetId = invoiceToEdit.id || invoiceToEdit.invoiceNo;

            // Fetch comprehensive single invoice details from backend GET /api/v1/finance/invoices/:id
            try {
                const apiRes = await financialService.getInvoiceById(targetId);
                const inv = apiRes?.invoice || apiRes?.data?.invoice || apiRes?.data || apiRes;
                const billedTo = inv?.billedTo || apiRes?.billedTo || apiRes?.data?.billedTo || invoiceToEdit?.member;
                const facility = inv?.facility || apiRes?.facility || apiRes?.data?.facility;

                if (facility) {
                    setMetaData(prev => ({ ...(prev || {}), facility }));
                }

                if (inv) {
                    if (inv.invoiceType) setInvoiceType(inv.invoiceType);
                    if (inv.invoiceNo) setInvoiceNo(inv.invoiceNo);
                    if (inv.invoiceDate) setInvoiceDate(inv.invoiceDate.split('T')[0]);
                    if (inv.dueDate) setDueDate(inv.dueDate.split('T')[0]);
                    if (inv.planPeriod) setPlanPeriod(inv.planPeriod);

                    if (billedTo) {
                        setMembersList(prev => {
                            const exists = prev.some(m => String(m.id) === String(billedTo.id));
                            return exists ? prev : [billedTo, ...prev];
                        });
                        setSelectedMemberId(String(billedTo.id));
                    } else if (inv.memberId) {
                        setSelectedMemberId(String(inv.memberId));
                    }

                    if (inv.notes) setNotes(inv.notes);
                    if (inv.termsAndConditions) setTermsAndConditions(inv.termsAndConditions);

                    const rawItems = inv.items || apiRes?.items || apiRes?.data?.items || invoiceToEdit.items;
                    if (Array.isArray(rawItems) && rawItems.length > 0) {
                        setItems(rawItems.map((it, idx) => ({
                            id: it.id || idx + 1,
                            description: it.description || it.item_name || '',
                            subDescription: it.subDescription || '',
                            itemType: it.itemType || it.item_type || 'PLAN',
                            itemReferenceId: it.itemReferenceId || it.item_reference_id || '',
                            quantity: Number(it.quantity) || 1,
                            unitPrice: Number(it.unitPrice || it.unit_price || it.amount) || 0,
                            discountAmount: Number(it.discountAmount || it.discount_amount || it.discount) || 0,
                            taxRate: Number(it.taxRate || it.tax_rate) || 18
                        })));
                    }
                }
            } catch (err) {
                console.warn('Failed to load invoice by ID, falling back to local object:', err);
                // Fallback to local invoiceToEdit
                if (invoiceToEdit.invoiceType) setInvoiceType(invoiceToEdit.invoiceType);
                if (invoiceToEdit.invoiceNo) setInvoiceNo(invoiceToEdit.invoiceNo);
                if (invoiceToEdit.invoiceDate) setInvoiceDate(invoiceToEdit.invoiceDate.split('T')[0]);
                if (invoiceToEdit.dueDate) setDueDate(invoiceToEdit.dueDate.split('T')[0]);
                if (invoiceToEdit.memberId || invoiceToEdit.member?.id) {
                    setSelectedMemberId(String(invoiceToEdit.memberId || invoiceToEdit.member?.id));
                }
                if (invoiceToEdit.notes) setNotes(invoiceToEdit.notes);
                if (invoiceToEdit.termsAndConditions) setTermsAndConditions(invoiceToEdit.termsAndConditions);
                if (Array.isArray(invoiceToEdit.items) && invoiceToEdit.items.length > 0) {
                    setItems(invoiceToEdit.items.map((it, idx) => ({
                        id: it.id || idx + 1,
                        description: it.description || it.item_name || '',
                        subDescription: it.subDescription || '',
                        itemType: it.itemType || it.item_type || 'PLAN',
                        itemReferenceId: it.itemReferenceId || it.item_reference_id || '',
                        quantity: Number(it.quantity) || 1,
                        unitPrice: Number(it.unitPrice || it.unit_price || it.amount) || 0,
                        discountAmount: Number(it.discountAmount || it.discount_amount || it.discount) || 0,
                        taxRate: Number(it.taxRate || it.tax_rate) || 18
                    })));
                }
            }
        };

        if (invoiceToEdit) {
            loadExistingInvoice();
        }

        loadInitialData();
    }, [isOpen, gym?.id, invoiceToEdit]);

    // Active selected member details
    const selectedMember = useMemo(() => {
        return membersList.find(m => String(m.id) === String(selectedMemberId)) || null;
    }, [membersList, selectedMemberId]);

    // Calculations
    const calculations = useMemo(() => {
        let subtotal = 0;
        let totalDiscount = 0;
        let taxableAmount = 0;
        let totalGst = 0;

        const calculatedItems = items.map(item => {
            const qty = Number(item.quantity) || 1;
            const price = Number(item.unitPrice) || 0;
            const discount = Number(item.discountAmount) || 0;
            const itemGross = qty * price;
            const itemNet = Math.max(0, itemGross - discount);
            const taxPct = Number(item.taxRate) || 0;
            const itemTax = (itemNet * taxPct) / 100;
            const total = itemNet + itemTax;

            subtotal += itemGross;
            totalDiscount += discount;
            taxableAmount += itemNet;
            totalGst += itemTax;

            return {
                ...item,
                calculatedAmount: total
            };
        });

        const totalPayable = taxableAmount + totalGst;

        return {
            subtotal,
            totalDiscount,
            taxableAmount,
            totalGst,
            totalPayable,
            calculatedItems
        };
    }, [items]);

    const handleAddItem = (type = 'PLAN') => {
        setItems(prev => [
            ...prev,
            {
                id: Date.now(),
                description: type === 'PLAN' ? 'New Membership Plan' : type === 'PRODUCT' ? 'Standard Fitness Product' : 'Add-on Service',
                subDescription: type === 'PLAN' ? 'Plan Details' : 'Accessory',
                itemType: type,
                itemReferenceId: null,
                quantity: 1,
                unitPrice: type === 'PLAN' ? 3000 : 500,
                discountAmount: 0,
                taxRate: defaultTaxRate
            }
        ]);
    };

    const handleUpdateItem = (id, field, value) => {
        setItems(prev => prev.map(item => {
            if (item.id === id) {
                return { ...item, [field]: value };
            }
            return item;
        }));
    };

    const handleRemoveItem = (id) => {
        if (items.length <= 1) {
            alert('An invoice must contain at least one item');
            return;
        }
        setItems(prev => prev.filter(item => item.id !== id));
    };

    const handleSubmit = async (status = 'ISSUED') => {
        if (!isEditing && !isViewing && isAllBranchesMode() && !selectedBranchId) {
            setSubmitError('Please select a branch before creating this invoice.');
            return;
        }
        setSubmitting(true);
        setSubmitError('');

        try {
            const payload = {
                memberId: selectedMemberId ? Number(selectedMemberId) : undefined,
                ...(!isEditing && selectedBranchId ? { branchId: Number(selectedBranchId) } : {}),
                invoiceType,
                invoiceDate,
                dueDate,
                invoiceNo,
                items: calculations.calculatedItems.map(item => ({
                    description: item.description,
                    itemType: item.itemType || 'PLAN',
                    itemReferenceId: item.itemReferenceId || undefined,
                    quantity: Number(item.quantity) || 1,
                    unitPrice: Number(item.unitPrice) || 0,
                    discountAmount: Number(item.discountAmount) || 0,
                    taxRate: item.taxRate !== undefined && item.taxRate !== '' ? Number(item.taxRate) : defaultTaxRate
                })),
                notes,
                termsAndConditions,
                sendNotification,
                status
            };

            if (isEditing) {
                await financialService.updateInvoice(invoiceToEdit.id, payload);
            } else {
                await financialService.createInvoice(payload);
            }
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error('Invoice save failed:', err);
            setSubmitError(err?.response?.data?.message || err?.message || `Failed to ${isEditing ? 'update' : 'create'} invoice`);
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const facilityName = gym?.name || metaData?.facility?.gymName || 'Gym Facility';
    const facilityAddress = gym?.address || metaData?.facility?.address || '';
    const facilityPhone = gym?.phone || metaData?.facility?.phone || '';
    const facilityGstin = metaData?.facility?.gstin || '';

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md overflow-y-auto animate-fade-in">
            <div className="bg-white dark:bg-[#0f121d] w-full max-w-6xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col max-h-[95vh] overflow-hidden">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
                    <div className="flex items-center gap-3">
                        <div 
                            className="w-10 h-10 rounded-2xl theme-gradient-bg flex items-center justify-center shadow-xs"
                        >
                            <FileText className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                                {isViewing
                                    ? `Invoice Details (${invoiceToEdit.invoiceNo || `#${invoiceToEdit.id}`})`
                                    : isEditing 
                                        ? `Edit Invoice (${invoiceToEdit.invoiceNo || `#${invoiceToEdit.id}`})` 
                                        : 'Create Invoice'
                                }
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                {isViewing 
                                    ? 'View comprehensive invoice details, line items, and live printable receipt.'
                                    : isEditing 
                                        ? 'Update invoice items, discounts, taxes and billing details.' 
                                        : 'Generate a new invoice for membership, renewal, product or add-on.'
                                }
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {submitError && (
                    <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{submitError}</span>
                    </div>
                )}

                {/* Modal Body: Two Column Form & Live Preview */}
                <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 custom-scrollbar">
                    {/* LEFT COLUMN: Input Form Controls (7 cols) */}
                    <div className="lg:col-span-7 space-y-4">
                        {/* Section 1: Invoice Details */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 theme-text" />
                                <span>Invoice Details</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Invoice Type <span className="text-rose-500">*</span></label>
                                    <select
                                        value={invoiceType}
                                        onChange={(e) => setInvoiceType(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        <option value="Membership">Membership</option>
                                        <option value="Renewal">Renewal</option>
                                        <option value="Product">Product</option>
                                        <option value="Add-on">Add-on</option>
                                        <option value="Service">Service</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Invoice Date <span className="text-rose-500">*</span></label>
                                    <input
                                        type="date"
                                        value={invoiceDate}
                                        onChange={(e) => setInvoiceDate(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Due Date <span className="text-rose-500">*</span></label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Invoice No.</label>
                                    <input
                                        type="text"
                                        value={invoiceNo}
                                        onChange={(e) => setInvoiceNo(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    />
                                </div>
                                {!isEditing && !isViewing && isAllBranchesMode() && (
                                    <div className="sm:col-span-4">
                                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Branch <span className="text-rose-500">*</span></label>
                                        <select
                                            value={selectedBranchId}
                                            onChange={(e) => setSelectedBranchId(e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                        >
                                            <option value="">Select Branch...</option>
                                            {branchesList.map((b) => (
                                                <option key={b.id} value={String(b.id)}>
                                                    {b.branchName || b.name}{b.isMainBranch ? ' (HQ)' : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Member Details */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <User className="w-3.5 h-3.5 theme-text" />
                                <span>Member Details</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                                <div className="sm:col-span-5">
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Member <span className="text-rose-500">*</span></label>
                                    <select
                                        value={selectedMemberId}
                                        onChange={(e) => setSelectedMemberId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {membersList.length > 0 ? (
                                            membersList.map(m => (
                                                <option key={m.id} value={m.id}>
                                                    {m.name || m.full_name} ({m.code || `MEM-${m.id}`})
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">No members available</option>
                                        )}
                                    </select>
                                </div>

                                <div className="sm:col-span-4">
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Membership Plan</label>
                                    <select
                                        value={selectedPlanId}
                                        onChange={(e) => setSelectedPlanId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white focus:outline-none theme-focus-ring"
                                    >
                                        {plansList.length > 0 ? (
                                            plansList.map(p => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name || p.plan_name}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">No plans available</option>
                                        )}
                                    </select>
                                </div>

                                <div className="sm:col-span-3">
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Plan Period</label>
                                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl theme-badge border font-bold text-[11px]">
                                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                                        <span className="truncate">{planPeriod}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Invoice Items */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Tag className="w-3.5 h-3.5 theme-text" />
                                    <span>Invoice Items</span>
                                </h3>
                            </div>

                            <div className="space-y-2">
                                {items.map((item, index) => {
                                    const qty = Number(item.quantity) || 1;
                                    const price = Number(item.unitPrice) || 0;
                                    const discount = Number(item.discountAmount) || 0;
                                    const net = Math.max(0, qty * price - discount);
                                    const itemTax = (net * (Number(item.taxRate) || 0)) / 100;
                                    const lineTotal = net + itemTax;

                                    return (
                                        <div key={item.id} className="p-3 rounded-xl bg-white dark:bg-[#121622] border border-slate-200/90 dark:border-white/10 grid grid-cols-12 gap-2 items-center text-xs">
                                            <div className="col-span-1 text-center font-bold text-slate-400">
                                                {index + 1}
                                            </div>
                                            <div className="col-span-3">
                                                <input
                                                    type="text"
                                                    value={item.description}
                                                    onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                                                    placeholder="Item description"
                                                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 font-bold text-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div className="col-span-1">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleUpdateItem(item.id, 'quantity', e.target.value)}
                                                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-center font-bold"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <input
                                                    type="number"
                                                    value={item.unitPrice}
                                                    onChange={(e) => handleUpdateItem(item.id, 'unitPrice', e.target.value)}
                                                    placeholder="Price"
                                                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-right font-bold"
                                                />
                                            </div>
                                            <div className="col-span-1">
                                                <input
                                                    type="number"
                                                    value={item.discountAmount}
                                                    onChange={(e) => handleUpdateItem(item.id, 'discountAmount', e.target.value)}
                                                    placeholder="Disc."
                                                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-right font-bold text-emerald-600"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <select
                                                    value={item.taxRate}
                                                    onChange={(e) => handleUpdateItem(item.id, 'taxRate', Number(e.target.value))}
                                                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121622] text-xs font-bold text-slate-800 dark:text-slate-100"
                                                >
                                                    {(taxesList.length > 0
                                                        ? taxesList.map((t) => ({ label: `${t.taxName} (${Number(t.rate)}%)`, value: Number(t.rate), key: t.id }))
                                                        : [
                                                            { label: '0% Tax', value: 0, key: 0 },
                                                            { label: '5% GST', value: 5, key: 5 },
                                                            { label: '12% GST', value: 12, key: 12 },
                                                            { label: '18% GST', value: 18, key: 18 }
                                                        ]
                                                    ).map((opt) => (
                                                        <option key={opt.key} value={opt.value}>{opt.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-span-1 text-right font-black text-slate-900 dark:text-white">
                                                ₹{lineTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                            </div>
                                            <div className="col-span-1 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveItem(item.id)}
                                                    className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Item add buttons */}
                            <div className="flex flex-wrap items-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => handleAddItem('PLAN')}
                                    className="btn-theme-primary px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add Item</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleAddItem('PLAN')}
                                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 theme-hover-soft font-bold text-xs text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                                >
                                    + Add Membership Plan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleAddItem('PRODUCT')}
                                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 theme-hover-soft font-bold text-xs text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                                >
                                    + Add Product
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleAddItem('ADDON')}
                                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 theme-hover-soft font-bold text-xs text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                                >
                                    + Add Add-on
                                </button>
                            </div>
                        </div>

                        {/* Section 4: Additional Information & Totals Preview */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-7 p-4 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Additional Information
                                </h3>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Notes (Optional)</label>
                                    <textarea
                                        rows={2}
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white"
                                        placeholder="Add invoice notes..."
                                    />
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        type="checkbox"
                                        id="send_notification"
                                        checked={sendNotification}
                                        onChange={(e) => setSendNotification(e.target.checked)}
                                        className="rounded theme-checkbox"
                                    />
                                    <label htmlFor="send_notification" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                                        Send invoice to member (Email / WhatsApp)
                                    </label>
                                </div>
                            </div>

                            <div className="sm:col-span-5 p-4 rounded-2xl theme-panel-tint border flex flex-col justify-between space-y-2 text-xs">
                                <h3 className="text-xs font-black uppercase tracking-wider theme-text">
                                    Totals Breakdown
                                </h3>
                                <div className="space-y-1.5">
                                    <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                        <span>Subtotal</span>
                                        <span className="font-black text-slate-900 dark:text-white">₹{calculations.subtotal.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-emerald-600 dark:text-emerald-400">
                                        <span>Total Discount</span>
                                        <span className="font-black">- ₹{calculations.totalDiscount.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                        <span>Taxable Amount</span>
                                        <span className="font-black text-slate-900 dark:text-white">₹{calculations.taxableAmount.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
                                        <span>Tax / GST</span>
                                        <span className="font-black text-slate-900 dark:text-white">₹{calculations.totalGst.toLocaleString('en-IN')}</span>
                                    </div>
                                </div>
                                <div className="pt-2 border-t theme-border-soft flex justify-between items-center">
                                    <span className="text-xs font-bold theme-text">Total Amount</span>
                                    <span className="text-base font-black theme-text">
                                        ₹{calculations.totalPayable.toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Live Invoice Preview Card (5 cols) */}
                    <div className="lg:col-span-5 bg-white dark:bg-[#121622] rounded-3xl border border-slate-200 dark:border-white/10 p-5 shadow-lg flex flex-col justify-between text-xs space-y-4">
                        <div>
                            {/* Preview Header & Facility Branding */}
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                    <Eye className="w-3.5 h-3.5 theme-text" />
                                    <span>Invoice Live Preview</span>
                                </div>
                                <span className="px-2 py-0.5 rounded-md theme-badge font-extrabold text-[10px] uppercase tracking-wider">
                                    PDF Ready
                                </span>
                            </div>

                            {/* Facility Header */}
                            <div className="mt-3 flex items-start justify-between">
                                <div>
                                    <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">{facilityName}</h4>
                                    {facilityAddress && <p className="text-[10px] text-slate-400 mt-0.5 leading-tight max-w-[200px]">{facilityAddress}</p>}
                                    {facilityPhone && <p className="text-[10px] text-slate-400 leading-tight">{facilityPhone}</p>}
                                    {facilityGstin && <p className="text-[10px] text-slate-400 leading-tight">GSTIN: {facilityGstin}</p>}
                                </div>
                                <div className="text-right">
                                    <span className="text-base font-black text-slate-900 dark:text-white tracking-wider block">INVOICE</span>
                                    <p className="text-[10px] text-slate-500 mt-0.5 font-bold">No: {invoiceNo}</p>
                                    <p className="text-[10px] text-slate-400">Date: {invoiceDate}</p>
                                    <p className="text-[10px] text-slate-400">Due: {dueDate}</p>
                                </div>
                            </div>

                            {/* Bill To Details */}
                            <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-between">
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bill To:</span>
                                    <span className="text-xs font-black text-slate-900 dark:text-white">
                                        {selectedMember?.name || selectedMember?.full_name || 'Select Member'}
                                    </span>
                                    <p className="text-[10px] text-slate-500">
                                        {(selectedMember?.code || (selectedMember?.id ? `MEM-${selectedMember.id}` : '—'))} 
                                        {selectedMember?.phone ? ` • ${selectedMember.phone}` : ''}
                                    </p>
                                    {selectedMember?.email && (
                                        <p className="text-[10px] text-slate-500">{selectedMember.email}</p>
                                    )}
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-bold theme-text block">{invoiceType} Plan</span>
                                    <span className="text-[9px] px-2 py-0.5 rounded-full theme-badge font-bold border inline-block mt-1">
                                        {planPeriod}
                                    </span>
                                </div>
                            </div>

                            {/* Itemized Table */}
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-[11px]">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-white/10 text-[9px] font-black uppercase text-slate-400">
                                            <th className="pb-1.5">Description</th>
                                            <th className="pb-1.5 text-center">Qty</th>
                                            <th className="pb-1.5 text-right">Unit Price</th>
                                            <th className="pb-1.5 text-right">Tax</th>
                                            <th className="pb-1.5 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {calculations.calculatedItems.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="py-2 font-bold text-slate-800 dark:text-slate-200">{item.description}</td>
                                                <td className="py-2 text-center text-slate-500">{item.quantity}</td>
                                                <td className="py-2 text-right text-slate-600 dark:text-slate-400">₹{Number(item.unitPrice).toLocaleString('en-IN')}</td>
                                                <td className="py-2 text-right text-slate-500">{item.taxRate}%</td>
                                                <td className="py-2 text-right font-black text-slate-900 dark:text-white">₹{Math.round(item.calculatedAmount).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Grand Total Box */}
                        <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
                            <div className="flex justify-between text-xs font-bold text-slate-500">
                                <span>Subtotal</span>
                                <span className="text-slate-900 dark:text-white font-black">₹{calculations.subtotal.toLocaleString('en-IN')}</span>
                            </div>
                            {calculations.totalDiscount > 0 && (
                                <div className="flex justify-between text-xs font-bold text-emerald-600">
                                    <span>Total Discount</span>
                                    <span className="font-black">- ₹{calculations.totalDiscount.toLocaleString('en-IN')}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-xs font-bold text-slate-500">
                                <span>Taxable Amount</span>
                                <span className="text-slate-900 dark:text-white font-black">₹{calculations.taxableAmount.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold text-slate-500">
                                <span>Tax / GST</span>
                                <span className="text-slate-900 dark:text-white font-black">₹{calculations.totalGst.toLocaleString('en-IN')}</span>
                            </div>

                            <div 
                                className="p-3 rounded-2xl theme-gradient-bg flex items-center justify-between shadow-xs"
                            >
                                <span className="text-xs font-black uppercase tracking-wider">Total Amount (Payable)</span>
                                <span className="text-base font-black">₹{calculations.totalPayable.toLocaleString('en-IN')}</span>
                            </div>

                            <div className="text-[9px] text-slate-400 leading-tight pt-1">
                                <p className="font-bold text-slate-500">Terms & Conditions:</p>
                                <p>1. This invoice is valid for the above-mentioned due date.</p>
                                <p>2. Membership is non-transferable and non-refundable as per gym policy.</p>
                                <p>3. All amounts are inclusive of applicable taxes (GST).</p>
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
                        {isViewing ? 'Close' : 'Cancel'}
                    </button>
                    {!isViewing && (
                        <>
                            <button
                                type="button"
                                onClick={() => handleSubmit('DRAFT')}
                                disabled={submitting}
                                className="px-4 py-2 rounded-xl border theme-border-soft theme-text font-bold text-xs theme-hover-soft transition-all cursor-pointer flex items-center gap-1.5"
                            >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Save as Draft</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSubmit('ISSUED')}
                                disabled={submitting}
                                className="btn-theme-primary px-5 py-2 rounded-xl font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                            >
                                <Check className="w-3.5 h-3.5" />
                                <span>
                                    {submitting 
                                        ? (isEditing ? 'Updating Invoice...' : 'Creating Invoice...') 
                                        : (isEditing ? 'Update Invoice' : 'Create Invoice')
                                    }
                                </span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CreateInvoiceModal;
