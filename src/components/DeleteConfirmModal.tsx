import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { DataEntry } from '../types/entry';

interface DeleteConfirmModalProps {
  entry: DataEntry | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  entry,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entry, isDeleting, onCancel]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6">
        <h3 id="delete-dialog-title" className="text-base font-semibold text-ink">
          ยืนยันการลบข้อมูล
        </h3>
        <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
          ต้องการลบรายการ <strong className="font-semibold text-ink">{entry.fullName}</strong> ออกจากฐานข้อมูลใช่หรือไม่ การลบนี้ไม่สามารถย้อนกลับได้
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>ลบรายการ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
