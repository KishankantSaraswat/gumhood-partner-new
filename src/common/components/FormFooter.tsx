import React, { useEffect } from 'react';
import { MoveLeft } from 'lucide-react';

export interface FormFooterProps {
  onCancel: () => void;
  onSubmit?: () => void;
  onSave?: () => void;
  isEditing?: boolean;
  isEdit?: boolean;
  submitLabel?: string;
  submitText?: string;
  saveLabel?: string;
  updateLabel?: string;
  cancelLabel?: string;
  cancelText?: string;
  isSubmitting?: boolean;
  submitting?: boolean;
  createdBy?: string | null;
  createdAt?: string | null;
  updatedBy?: string | null;
  updatedAt?: string | null;
  createdInfo?: { by?: string; at?: string } | null;
  updatedInfo?: { by?: string; at?: string } | null;
  disableSubmit?: boolean;
  extraButtons?: React.ReactNode;
  extraActions?: React.ReactNode;
  flush?: boolean;
  className?: string;
}

export function FormFooter({
  onCancel,
  onSubmit,
  onSave,
  isEditing = false,
  isEdit = false,
  submitLabel,
  submitText,
  saveLabel,
  updateLabel,
  cancelLabel = 'List',
  cancelText,
  isSubmitting = false,
  submitting = false,
  createdBy,
  createdAt,
  updatedBy,
  updatedAt,
  createdInfo,
  updatedInfo,
  disableSubmit = false,
  extraButtons,
  extraActions,
  flush = true,
  className = '',
}: FormFooterProps) {
  // Normalize edit & submit flags
  const editing = Boolean(isEditing || isEdit);
  const busy = Boolean(isSubmitting || submitting);
  const handleAction = onSubmit || onSave;

  // Normalize audit trail metadata
  const resolvedCreatedBy = createdBy ?? createdInfo?.by;
  const resolvedCreatedAt = createdAt ?? createdInfo?.at;
  const resolvedUpdatedBy = updatedBy ?? updatedInfo?.by;
  const resolvedUpdatedAt = updatedAt ?? updatedInfo?.at;

  const hasAuditData = Boolean(
    resolvedCreatedBy || resolvedCreatedAt || resolvedUpdatedBy || resolvedUpdatedAt
  );

  // Normalize button labels
  const resolvedCancelLabel = cancelText ?? cancelLabel;
  const resolvedSubmitLabel =
    submitLabel ??
    submitText ??
    (editing ? (updateLabel || 'Update') : (saveLabel || 'Save'));

  // Esc key listener to cancel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        ) {
          return;
        }
        if (
          typeof document !== 'undefined' &&
          (document.querySelector('[role="dialog"]') || document.querySelector('.modal'))
        ) {
          return;
        }
        if (onCancel && !busy) {
          e.preventDefault();
          onCancel();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel, busy]);

  return (
    <div
      className={`shrink-0 mt-auto sticky bottom-0 z-20 bg-white dark:bg-[#121622] border-t border-slate-200/80 dark:border-white/10 shadow-[0_-2px_10px_rgba(15,23,42,0.04)] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 ${
        flush ? '-mx-2.5 sm:-mx-3 mb-0' : 'rounded-b-2xl'
      } ${className}`}
    >
      {/* Left side: Audit metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
        {editing && hasAuditData ? (
          <>
            {(resolvedCreatedBy || resolvedCreatedAt) && (
              <div className="flex gap-1.5 items-center">
                <span className="font-medium text-slate-400">Created:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {resolvedCreatedBy || '-'}
                </span>
                {resolvedCreatedAt && (
                  <span className="text-slate-400">({resolvedCreatedAt})</span>
                )}
              </div>
            )}
            {(resolvedUpdatedBy || resolvedUpdatedAt) && (
              <div className="flex gap-1.5 items-center">
                <span className="font-medium text-slate-400">Updated:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {resolvedUpdatedBy || '-'}
                </span>
                {resolvedUpdatedAt && (
                  <span className="text-slate-400">({resolvedUpdatedAt})</span>
                )}
              </div>
            )}
          </>
        ) : (
          <div />
        )}
      </div>

      {/* Right side: Action Buttons */}
      <div className="flex items-center gap-2.5">
        {extraButtons}
        {extraActions}

        {/* Cancel Button */}
        <button
          type="button"
          onClick={onCancel}
          title="Press Esc to go back"
          disabled={busy}
          className="h-9 px-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs disabled:opacity-50 cursor-pointer active:scale-95"
        >
          <MoveLeft className="w-3.5 h-3.5" /> {resolvedCancelLabel}
        </button>

        {/* Submit / Update Button */}
        <button
          type={handleAction ? 'button' : 'submit'}
          onClick={handleAction}
          disabled={busy || disableSubmit}
          className="h-9 px-5 text-xs font-bold btn-theme-primary rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:scale-95"
        >
          {busy ? 'Processing...' : resolvedSubmitLabel}
        </button>
      </div>
    </div>
  );
}

export default FormFooter;
