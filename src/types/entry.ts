import type { Timestamp } from 'firebase/firestore';

export const ENTRY_CATEGORIES = [
  'ทั่วไป',
  'ลูกค้า',
  'งาน',
  'การเงิน',
  'อื่นๆ',
] as const;

export type EntryCategory = (typeof ENTRY_CATEGORIES)[number];

export const ENTRY_STATUSES = [
  'รอดำเนินการ',
  'กำลังดำเนินการ',
  'เสร็จสิ้น',
] as const;

export type EntryStatus = (typeof ENTRY_STATUSES)[number];

export interface DataEntry {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  category: EntryCategory;
  status: EntryStatus;
  amount: number;
  note: string;
  ownerId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface DataEntryFormInput {
  fullName: string;
  phone: string;
  email: string;
  category: EntryCategory;
  status: EntryStatus;
  amount: string;
  note: string;
}

export interface SanitizedEntryPayload {
  fullName: string;
  phone: string;
  email: string;
  category: EntryCategory;
  status: EntryStatus;
  amount: number;
  note: string;
}

export interface EntryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof DataEntryFormInput, string>>;
  sanitized?: SanitizedEntryPayload;
}
