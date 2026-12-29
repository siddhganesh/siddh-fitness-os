'use client';

import React, { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './primitives';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible confirmation modal built on native <dialog>.
 * Uses showModal() so browser handles inert background, focus containment, Esc, and focus return.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = ref.current;
    if (!dialog) return;
    const val = dialog.returnValue;
    dialog.returnValue = '';
    if (val === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <div className="p-6">
        <div className="flex items-start gap-3">
          {variant === 'danger' && (
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8F1D2C]/15 text-[#8F1D2C]">
              <AlertTriangle className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 id={titleId} className="font-display text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
              {title}
            </h1>
            <p id={descId} className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {description}
            </p>
          </div>
        </div>
        <form method="dialog" className="mt-6 flex items-center justify-end gap-2.5">
          <Button type="submit" value="cancel" variant="secondary" autoFocus>
            {cancelLabel}
          </Button>
          <Button type="submit" value="confirm" variant={variant === 'danger' ? 'danger' : 'primary'}>
            {confirmLabel}
          </Button>
        </form>
      </div>
    </dialog>
  );
}
