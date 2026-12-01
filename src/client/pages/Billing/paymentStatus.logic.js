import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { notifyCompanySettingsUpdated } from '@/common';
import billingService from '../../services/billing.service';
import clientAuthService from '../../services/auth.service';

const PENDING_STORAGE_KEY = 'pending_saas_payment';

const readPendingCache = () => {
    try {
        const raw = sessionStorage.getItem(PENDING_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (_) {
        return null;
    }
};

const clearPendingCache = () => {
    try {
        sessionStorage.removeItem(PENDING_STORAGE_KEY);
    } catch (_) {}
};

const syncClientSession = async () => {
    try {
        const profile = await clientAuthService.getProfileMe();
        if (profile?.success) {
            if (profile.user) localStorage.setItem('user', JSON.stringify(profile.user));
            if (profile.company) {
                localStorage.setItem('company', JSON.stringify(profile.company));
                localStorage.setItem('client_company', JSON.stringify(profile.company));
                notifyCompanySettingsUpdated(profile.company);
            }
            if (profile.rights) localStorage.setItem('user_rights', JSON.stringify(profile.rights));
            if (profile.menus) localStorage.setItem('client_menus', JSON.stringify(profile.menus));
        }
    } catch (_) {
        // Session sync is best-effort; Dashboard fetches overview independently.
    }
};

export function usePaymentStatusLogic() {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const hasInitializedRef = useRef(false);

    const [pendingCache] = useState(() => readPendingCache());

    const queryParams = {
        transactionNo:
            searchParams.get('transactionNo') ||
            searchParams.get('order_id') ||
            searchParams.get('orderNo') ||
            '',
        gatewayOrderId:
            searchParams.get('gatewayOrderId') ||
            searchParams.get('link_id') ||
            searchParams.get('cf_link_id') ||
            searchParams.get('razorpay_order_id') ||
            '',
        gatewayPaymentId:
            searchParams.get('gatewayPaymentId') ||
            searchParams.get('cf_payment_id') ||
            searchParams.get('razorpay_payment_id') ||
            searchParams.get('payment_id') ||
            '',
        gatewaySignature:
            searchParams.get('gatewaySignature') ||
            searchParams.get('razorpay_signature') ||
            ''
    };

    const [status, setStatus] = useState('verifying'); // verifying | success | pending | failed | missing
    const [checking, setChecking] = useState(false);
    const [result, setResult] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [copiedRef, setCopiedRef] = useState(false);

    const runVerification = useCallback(async (isManualRetry = false) => {
        const preVerified = !isManualRetry ? location.state?.verifiedResult : null;
        if (preVerified?.success) {
            clearPendingCache();
            setResult(preVerified);
            setStatus('success');
            setErrorMessage('');
            await syncClientSession();
            return;
        }

        const effectiveTxnNo = queryParams.transactionNo || pendingCache?.transactionNo || '';
        const effectiveOrderId = queryParams.gatewayOrderId || pendingCache?.gatewayOrderId || '';

        if (!effectiveTxnNo && !effectiveOrderId) {
            setStatus('missing');
            setErrorMessage('No payment transaction reference was found in this link.');
            return;
        }

        if (!isManualRetry) {
            setStatus('verifying');
        }
        setChecking(true);
        setErrorMessage('');

        try {
            const res = await billingService.verifyCheckout({
                transactionNo: effectiveTxnNo || undefined,
                gatewayOrderId: effectiveOrderId || undefined,
                gatewayPaymentId: queryParams.gatewayPaymentId || undefined,
                gatewaySignature: queryParams.gatewaySignature || undefined
            });

            if (res?.success) {
                clearPendingCache();
                setResult(res);
                setStatus('success');
                await syncClientSession();
                return;
            }

            const fallbackStatus = String(res?.paymentStatus || '').toLowerCase() === 'failed' ? 'failed' : 'pending';
            setResult(res || null);
            setStatus(fallbackStatus);
            setErrorMessage(res?.message || 'Payment confirmation is still pending at gateway.');
        } catch (err) {
            const errData = err?.data || err?.response || {};
            const serverPaymentStatus = String(errData?.paymentStatus || '').toLowerCase();

            setResult((prev) => ({
                ...(prev || {}),
                ...(errData || {})
            }));
            setErrorMessage(errData?.message || err?.message || 'Unable to verify payment status.');

            if (serverPaymentStatus === 'pending') {
                setStatus('pending');
            } else if (serverPaymentStatus === 'failed' || err?.status === 403 || err?.status === 404) {
                if (serverPaymentStatus === 'failed') clearPendingCache();
                setStatus('failed');
            } else {
                setStatus(err?.status === 400 ? 'pending' : 'failed');
            }
        } finally {
            setChecking(false);
        }
    }, [
        location.state,
        pendingCache,
        queryParams.gatewayOrderId,
        queryParams.gatewayPaymentId,
        queryParams.gatewaySignature,
        queryParams.transactionNo
    ]);

    useEffect(() => {
        if (hasInitializedRef.current) return;
        hasInitializedRef.current = true;
        runVerification(false);
    }, [runVerification]);

    const tx = result?.transaction || {};
    const txMeta = tx?.metadata || {};
    const sub = result?.subscription || {};
    const evaluation = result?.evaluation || {};
    const invoice = result?.invoice || {};

    const txSummary = {
        transactionNo: tx.transactionNo || queryParams.transactionNo || pendingCache?.transactionNo || '—',
        gatewayOrderId: tx.gatewayOrderId || queryParams.gatewayOrderId || pendingCache?.gatewayOrderId || '—',
        gatewayPaymentId: tx.gatewayPaymentId || queryParams.gatewayPaymentId || null,
        provider: (tx.provider || pendingCache?.provider || 'Online Gateway').toUpperCase(),
        amount: Number(tx.amount ?? invoice.totalAmount ?? pendingCache?.amount ?? 0),
        baseAmount: txMeta.baseAmount ?? sub.baseAmount ?? invoice.subtotal ?? null,
        taxAmount: txMeta.taxAmount ?? sub.taxAmount ?? invoice.taxAmount ?? null,
        taxPercent: txMeta.taxPercent ?? sub.taxPercent ?? invoice.taxPercent ?? 18,
        planName: evaluation.plan?.name || txMeta.planName || pendingCache?.planName || 'SaaS Subscription Plan',
        durationDays: txMeta.planDurationDays || evaluation.plan?.duration || pendingCache?.durationDays || null,
        cycles: txMeta.cycles || pendingCache?.cycles || 1,
        actionType: txMeta.actionType || sub.actionType || pendingCache?.actionType || 'renew',
        companyName: txMeta.companyName || null,
        createdAt: tx.createdAt || null,
        completedAt: tx.completedAt || sub.paidAt || null,
        expiryDate: evaluation.expiryDate || sub.endDate || null,
        invoiceNumber: invoice.invoiceNumber || null,
        alreadyVerified: Boolean(result?.alreadyVerified),
        gatewayStatus: result?.gatewayStatus || null
    };

    const handleCopyReference = async () => {
        if (!txSummary.transactionNo || txSummary.transactionNo === '—') return;
        try {
            await navigator.clipboard.writeText(txSummary.transactionNo);
            setCopiedRef(true);
            setTimeout(() => setCopiedRef(false), 2000);
        } catch (_) {}
    };

    return {
        status,
        checking,
        errorMessage,
        copiedRef,
        txSummary,
        canRetry: Boolean(
            (queryParams.transactionNo || pendingCache?.transactionNo || queryParams.gatewayOrderId || pendingCache?.gatewayOrderId) &&
            status !== 'success'
        ),
        handleRetryVerify: () => runVerification(true),
        handleCopyReference,
        handlePrintReceipt: () => window.print(),
        goToDashboard: () => navigate('/dashboard', { replace: true }),
        goToBilling: () => navigate('/my-plan', { replace: true }),
        goToCheckout: () => navigate('/my-plan', { replace: true })
    };
}

export default usePaymentStatusLogic;
