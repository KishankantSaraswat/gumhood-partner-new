import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRightLeft, GitBranch, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { SearchableSelect } from '@/common';
import clientMemberService from '../../../services/clientMember.service';
import { clientPlansService } from '../../Plans/plans.service';
import { useAlert } from '@/context/AlertContext';

export const MemberBranchTransferModal = ({
    isOpen,
    member,
    branches = [],
    gymId,
    onSuccess,
    onClose
}) => {
    const { showAlert } = useAlert();
    const [toBranchId, setToBranchId] = useState('');
    const [targetPlanId, setTargetPlanId] = useState('');
    const [reason, setReason] = useState('');
    const [destPlans, setDestPlans] = useState([]);
    const [loadingPlans, setLoadingPlans] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const currentBranchId = member?.branchId ? String(member.branchId) : '';
    const currentBranchName = member?.branchName || 'Current Branch';

    const destinationOptions = useMemo(() => {
        return branches
            .filter((b) => String(b.id) !== currentBranchId && b.status !== 'inactive')
            .map((b) => ({
                value: String(b.id),
                label: `${b.branchName || b.name}${b.isMainBranch ? ' (HQ)' : ''} (${b.branchCode || b.id})`
            }));
    }, [branches, currentBranchId]);

    useEffect(() => {
        if (!isOpen) return;
        const firstDest = destinationOptions[0]?.value || '';
        setToBranchId(firstDest);
        setTargetPlanId('');
        setReason('');
        setErrorMsg('');
    }, [isOpen, destinationOptions]);

    useEffect(() => {
        if (!isOpen || !toBranchId || !gymId) {
            setDestPlans([]);
            return;
        }
        let cancelled = false;
        const loadDestPlans = async () => {
            setLoadingPlans(true);
            try {
                const res = await clientPlansService.getPlans(gymId, Number(toBranchId));
                if (!cancelled) {
                    const list = Array.isArray(res?.plans) ? res.plans.filter((p) => p.isActive !== false) : [];
                    setDestPlans(list);
                    setTargetPlanId('');
                }
            } catch {
                if (!cancelled) setDestPlans([]);
            } finally {
                if (!cancelled) setLoadingPlans(false);
            }
        };
        loadDestPlans();
        return () => { cancelled = true; };
    }, [isOpen, toBranchId, gymId]);

    if (!isOpen || !member) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!toBranchId) {
            setErrorMsg('Please select a destination branch.');
            return;
        }
        if (!reason.trim()) {
            setErrorMsg('Please provide a reason for this branch transfer.');
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                gymId,
                toBranchId: Number(toBranchId),
                reason: reason.trim(),
                ...(targetPlanId ? { targetPlanId: Number(targetPlanId) } : {})
            };
            const res = await clientMemberService.transferMemberBranch(member.id, payload);
            showAlert({
                type: 'success',
                title: 'Member Transferred',
                message: res?.message || `"${member.name}" transferred successfully.`
            });
            await onSuccess?.();
            onClose?.();
        } catch (err) {
            const msg = err?.message || 'Could not complete branch transfer.';
            setErrorMsg(msg);
            showAlert({
                type: 'error',
                title: 'Transfer Failed',
                message: msg
            });
        } finally {
            setSubmitting(false);
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-[#121622] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                            <ArrowRightLeft className="w-4 h-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Transfer Member Branch
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {member.name}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
                    {errorMsg && (
                        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {/* Current Home Branch & Plan Info */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">Current Home Branch</span>
                            <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-white">
                                <GitBranch className="w-3 h-3 text-orange-500" />
                                {currentBranchName}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">Active Plan</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {member.plan?.planName || 'No Active Plan'}
                            </span>
                        </div>
                    </div>

                    {/* Destination Branch */}
                    <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Destination Branch<span className="text-rose-500">*</span>
                        </label>
                        {destinationOptions.length === 0 ? (
                            <p className="text-xs text-amber-600 dark:text-amber-400 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                No other active branches available to transfer to.
                            </p>
                        ) : (
                            <SearchableSelect
                                options={destinationOptions}
                                value={toBranchId}
                                onChange={(val) => setToBranchId(val || '')}
                                placeholder="Select Destination Branch"
                                searchPlaceholder="Search branch..."
                            />
                        )}
                    </div>

                    {/* Optional Destination Plan */}
                    <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Destination Plan <span className="text-slate-400 font-normal">(optional switch)</span>
                        </label>
                        <SearchableSelect
                            options={[
                                { value: '', label: 'Keep existing plan reference on new branch' },
                                ...destPlans.map((p) => ({
                                    value: String(p.id),
                                    label: `${p.name} - ₹${Number(p.price || 0).toLocaleString('en-IN')} (${p.validity || 30}d)`
                                }))
                            ]}
                            value={targetPlanId}
                            onChange={(val) => setTargetPlanId(val || '')}
                            disabled={loadingPlans || !toBranchId}
                            placeholder={loadingPlans ? 'Loading destination plans...' : 'Keep current plan'}
                            searchPlaceholder="Search plan..."
                            isClearable
                        />
                    </div>

                    {/* Reason */}
                    <div>
                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                            Transfer Reason<span className="text-rose-500">*</span>
                        </label>
                        <textarea
                            rows={2}
                            placeholder="e.g. Member relocated to North side"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161a26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                        />
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        After transfer, this member will be able to check in only at the destination branch.
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || destinationOptions.length === 0}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-40 cursor-pointer"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Transferring...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Confirm Transfer</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

export default MemberBranchTransferModal;
