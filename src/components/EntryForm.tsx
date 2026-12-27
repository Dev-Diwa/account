import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import {
  ENTRY_CATEGORIES,
  ENTRY_STATUSES,
  type DataEntry,
  type DataEntryFormInput,
  type EntryCategory,
  type EntryStatus,
  type SanitizedEntryPayload,
} from '../types/entry';
import { ENTRY_CONSTRAINTS, validateEntryInput } from '../lib/validation';

interface EntryFormProps {
  editingEntry: DataEntry | null;
  onSubmit: (payload: SanitizedEntryPayload, editingId: string | null) => Promise<void>;
  onCancelEdit: () => void;
  focusTrigger: number;
}

const EMPTY_FORM: DataEntryFormInput = {
  fullName: '',
  phone: '',
  email: '',
  category: 'ทั่วไป',
  status: 'รอดำเนินการ',
  amount: '',
  note: '',
};

export function EntryForm({
  editingEntry,
  onSubmit,
  onCancelEdit,
  focusTrigger,
}: EntryFormProps) {
  const [form, setForm] = useState<DataEntryFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof DataEntryFormInput, string>>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingEntry) {
      setForm({
        fullName: editingEntry.fullName,
        phone: editingEntry.phone,
        email: editingEntry.email,
        category: editingEntry.category,
        status: editingEntry.status,
        amount: editingEntry.amount > 0 ? String(editingEntry.amount) : '',
        note: editingEntry.note,
      });
      setErrors({});
      setSubmitError(null);
      nameInputRef.current?.focus();
    } else {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitError(null);
    }
  }, [editingEntry]);

  useEffect(() => {
    if (focusTrigger > 0) {
      nameInputRef.current?.focus();
    }
  }, [focusTrigger]);

  const updateField = <K extends keyof DataEntryFormInput>(
    key: K,
    value: DataEntryFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateEntryInput(form);
    if (!validation.valid || !validation.sanitized) {
      setErrors(validation.errors);
      return;
    }

    setIsSaving(true);
    setSubmitError(null);
    try {
      await onSubmit(validation.sanitized, editingEntry?.id ?? null);
      if (!editingEntry) {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      nameInputRef.current?.focus();
    } catch {
      setSubmitError('บันทึกข้อมูลไม่สำเร็จ กรุณาตรวจสอบสิทธิ์และการเชื่อมต่อแล้วลองใหม่');
    } finally {
      setIsSaving(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent';

  return (
    <section
      id="entry-form"
      aria-labelledby="entry-form-heading"
      className="rounded-lg border border-line bg-surface p-6"
    >
      <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-line">
        <div>
          <h2 id="entry-form-heading" className="text-base font-semibold text-ink">
            {editingEntry ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {editingEntry
              ? 'ปรับปรุงรายละเอียดแล้วกดบันทึกการเปลี่ยนแปลง'
              : 'กรอกข้อมูลด้านล่างเพื่อบันทึกลงฐานข้อมูล'}
          </p>
        </div>
        {editingEntry && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ยกเลิก</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="field-fullName" className="block text-sm font-medium text-ink mb-1.5">
            ชื่อ-นามสกุล / หัวข้อ <span className="text-red-600">*</span>
          </label>
          <input
            ref={nameInputRef}
            id="field-fullName"
            type="text"
            value={form.fullName}
            maxLength={ENTRY_CONSTRAINTS.fullName.maxLength}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="เช่น สมชาย ใจดี หรือ สั่งซื้ออุปกรณ์"
            className={`${inputBaseClass} ${errors.fullName ? 'border-red-500' : 'border-line-strong'}`}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'error-fullName' : undefined}
          />
          {errors.fullName && (
            <p id="error-fullName" className="mt-1 text-xs text-red-700">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-phone" className="block text-sm font-medium text-ink mb-1.5">
              เบอร์โทรศัพท์
            </label>
            <input
              id="field-phone"
              type="tel"
              value={form.phone}
              maxLength={ENTRY_CONSTRAINTS.phone.maxLength}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="081-234-5678"
              className={`${inputBaseClass} font-mono tabular-nums ${errors.phone ? 'border-red-500' : 'border-line-strong'}`}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="field-amount" className="block text-sm font-medium text-ink mb-1.5">
              จำนวนเงิน (บาท)
            </label>
            <input
              id="field-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => updateField('amount', e.target.value)}
              placeholder="0.00"
              className={`${inputBaseClass} font-mono tabular-nums ${errors.amount ? 'border-red-500' : 'border-line-strong'}`}
              aria-invalid={Boolean(errors.amount)}
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-700">{errors.amount}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="field-email" className="block text-sm font-medium text-ink mb-1.5">
            อีเมล
          </label>
          <input
            id="field-email"
            type="email"
            value={form.email}
            maxLength={ENTRY_CONSTRAINTS.email.maxLength}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="name@example.com"
            className={`${inputBaseClass} ${errors.email ? 'border-red-500' : 'border-line-strong'}`}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-700">{errors.email}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-category" className="block text-sm font-medium text-ink mb-1.5">
              หมวดหมู่
            </label>
            <select
              id="field-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value as EntryCategory)}
              className={`${inputBaseClass} border-line-strong`}
            >
              {ENTRY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="field-status" className="block text-sm font-medium text-ink mb-1.5">
              สถานะ
            </label>
            <select
              id="field-status"
              value={form.status}
              onChange={(e) => updateField('status', e.target.value as EntryStatus)}
              className={`${inputBaseClass} border-line-strong`}
            >
              {ENTRY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label htmlFor="field-note" className="block text-sm font-medium text-ink">
              หมายเหตุ
            </label>
            <span className="text-xs font-mono text-ink-muted tabular-nums">
              {form.note.length}/{ENTRY_CONSTRAINTS.note.maxLength}
            </span>
          </div>
          <textarea
            id="field-note"
            rows={3}
            value={form.note}
            maxLength={ENTRY_CONSTRAINTS.note.maxLength}
            onChange={(e) => updateField('note', e.target.value)}
            placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
            className={`${inputBaseClass} resize-y min-h-[84px] ${errors.note ? 'border-red-500' : 'border-line-strong'}`}
            aria-invalid={Boolean(errors.note)}
          />
          {errors.note && (
            <p className="mt-1 text-xs text-red-700">{errors.note}</p>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
          >
            {submitError}
          </div>
        )}

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{editingEntry ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}</span>
              </>
            )}
          </button>
          {editingEntry && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSaving}
              className="rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              ยกเลิก
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
