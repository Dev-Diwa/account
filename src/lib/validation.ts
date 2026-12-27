import {
  ENTRY_CATEGORIES,
  ENTRY_STATUSES,
  type DataEntryFormInput,
  type EntryCategory,
  type EntryStatus,
  type EntryValidationResult,
} from '../types/entry';

// Constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const ENTRY_CONSTRAINTS = {
  fullName: {
    minLength: 1,
    maxLength: 120,
  },
  phone: {
    maxLength: 30,
    pattern: /^[0-9+\-\s()]*$/,
  },
  email: {
    maxLength: 120,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  note: {
    maxLength: 1000,
  },
  amount: {
    min: 0,
    max: 1_000_000_000,
  },
} as const;

export function validateEntryInput(input: DataEntryFormInput): EntryValidationResult {
  const errors: Partial<Record<keyof DataEntryFormInput, string>> = {};

  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const note = input.note.trim();
  const rawAmount = input.amount.trim();

  if (fullName.length < ENTRY_CONSTRAINTS.fullName.minLength) {
    errors.fullName = 'กรุณากรอกชื่อ-นามสกุล หรือหัวข้อรายการ';
  } else if (fullName.length > ENTRY_CONSTRAINTS.fullName.maxLength) {
    errors.fullName = `ต้องไม่เกิน ${ENTRY_CONSTRAINTS.fullName.maxLength} ตัวอักษร`;
  }

  if (phone.length > ENTRY_CONSTRAINTS.phone.maxLength) {
    errors.phone = `เบอร์โทรศัพท์ต้องไม่เกิน ${ENTRY_CONSTRAINTS.phone.maxLength} ตัวอักษร`;
  } else if (!ENTRY_CONSTRAINTS.phone.pattern.test(phone)) {
    errors.phone = 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง (ใช้ตัวเลข + - หรือเว้นวรรคได้)';
  }

  if (email.length > ENTRY_CONSTRAINTS.email.maxLength) {
    errors.email = `อีเมลต้องไม่เกิน ${ENTRY_CONSTRAINTS.email.maxLength} ตัวอักษร`;
  } else if (email.length > 0 && !ENTRY_CONSTRAINTS.email.pattern.test(email)) {
    errors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
  }

  const category = ENTRY_CATEGORIES.includes(input.category)
    ? input.category
    : null;
  if (!category) {
    errors.category = 'กรุณาเลือกหมวดหมู่ที่ถูกต้อง';
  }

  const status = ENTRY_STATUSES.includes(input.status) ? input.status : null;
  if (!status) {
    errors.status = 'กรุณาเลือกสถานะที่ถูกต้อง';
  }

  let parsedAmount = 0;
  if (rawAmount.length > 0) {
    const cleaned = rawAmount.replace(/,/g, '');
    const num = Number(cleaned);
    if (!Number.isFinite(num)) {
      errors.amount = 'กรุณากรอกจำนวนเงินเป็นตัวเลข';
    } else if (num < ENTRY_CONSTRAINTS.amount.min) {
      errors.amount = 'จำนวนเงินต้องไม่ติดลบ';
    } else if (num > ENTRY_CONSTRAINTS.amount.max) {
      errors.amount = 'จำนวนเงินเกินขอบเขตที่กำหนด';
    } else {
      parsedAmount = Math.round(num * 100) / 100;
    }
  }

  if (note.length > ENTRY_CONSTRAINTS.note.maxLength) {
    errors.note = `หมายเหตุต้องไม่เกิน ${ENTRY_CONSTRAINTS.note.maxLength} ตัวอักษร`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      fullName,
      phone,
      email,
      category: category as EntryCategory,
      status: status as EntryStatus,
      amount: parsedAmount,
      note,
    },
  };
}
