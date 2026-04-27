import { useEffect } from 'react';
import { PrimaryButton } from './PrimaryButton.jsx';
import { SecondaryButton } from './SecondaryButton.jsx';
import { AlertTriangleIcon, CloseIcon } from './icons.jsx';

export function ConfirmDialog({
  open,
  title = 'Confirmation requise',
  message = '',
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onCancel]);

  if (!open) return null;

  const confirmButtonClassName =
    tone === 'danger'
      ? '!bg-red-600 hover:!bg-red-700 focus-visible:!outline-red-600'
      : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        aria-label="Fermer la confirmation"
        onClick={onCancel}
      />

      <div className="ui-surface relative z-10 w-full max-w-md overflow-hidden shadow-[0_28px_90px_rgba(15,23,42,0.28)]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 bg-white/60 px-5 py-5 backdrop-blur sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <AlertTriangleIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-950">
                {title}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-700">{message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer"
            className="ui-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/70 text-slate-600 backdrop-blur transition hover:bg-white"
          >
            <CloseIcon className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <SecondaryButton type="button" className="w-full sm:w-auto" onClick={onCancel}>
            {cancelLabel}
          </SecondaryButton>
          <PrimaryButton type="button" className={`w-full sm:w-auto ${confirmButtonClassName}`} onClick={onConfirm}>
            {confirmLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
