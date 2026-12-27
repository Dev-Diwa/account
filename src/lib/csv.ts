import type { DataEntry } from '../types/entry';

function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function formatThaiDate(entry: DataEntry): string {
  if (!entry.createdAt) return '-';
  const date = entry.createdAt.toDate();
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function exportEntriesToCsv(entries: DataEntry[]): void {
  const headers = [
    'รหัสรายการ',
    'ชื่อ-นามสกุล / หัวข้อ',
    'เบอร์โทรศัพท์',
    'อีเมล',
    'หมวดหมู่',
    'สถานะ',
    'จำนวนเงิน (บาท)',
    'หมายเหตุ',
    'วันที่บันทึก',
  ];

  const rows = entries.map((entry) => [
    entry.id,
    entry.fullName,
    entry.phone,
    entry.email,
    entry.category,
    entry.status,
    entry.amount,
    entry.note,
    formatThaiDate(entry),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  // Prefix UTF-8 BOM so Microsoft Excel renders Thai characters properly
  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `data-entries-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
