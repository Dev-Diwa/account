import { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ENTRY_CATEGORIES,
  ENTRY_STATUSES,
  type DataEntry,
  type EntryStatus,
} from '../types/entry';
import { formatThaiDate } from '../lib/csv';

type SortOption = 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';

interface RecordsTableProps {
  entries: DataEntry[];
  isLoading: boolean;
  editingId: string | null;
  onEdit: (entry: DataEntry) => void;
  onDeleteRequest: (entry: DataEntry) => void;
  onQuickStatusChange: (entryId: string, status: EntryStatus) => Promise<void>;
  onExportCsv: (filtered: DataEntry[]) => void;
  onFocusForm: () => void;
}

export function RecordsTable({
  entries,
  isLoading,
  editingId,
  onEdit,
  onDeleteRequest,
  onQuickStatusChange,
  onExportCsv,
  onFocusForm,
}: RecordsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      const aTime = a.createdAt ? a.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
      const bTime = b.createdAt ? b.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
      return sortBy === 'oldest' ? aTime - bTime : bTime - aTime;
    });
    return sorted;
  }, [entries, searchQuery, categoryFilter, statusFilter, sortBy]);

  const filteredTotalAmount = useMemo(
    () => filteredEntries.reduce((sum, item) => sum + item.amount, 0),
    [filteredEntries]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== 'all' || statusFilter !== 'all';

  const handleStatusSelect = async (entryId: string, nextStatus: EntryStatus) => {
    setUpdatingStatusId(entryId);
    try {
      await onQuickStatusChange(entryId, nextStatus);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  const formatAmount = (num: number) =>
    new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);

  return (
    <section
      id="records-table"
      aria-labelledby="records-table-heading"
      className="rounded-lg border border-line bg-surface overflow-hidden flex flex-col"
    >
      <div className="p-6 pb-4 border-b border-line space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="records-table-heading" className="text-base font-semibold text-ink">
              รายการข้อมูลทั้งหมด
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
              {hasActiveFilters
                ? `แสดง ${filteredEntries.length} จาก ${entries.length} รายการ`
                : `ทั้งหมด ${entries.length} รายการ`}
              {filteredEntries.length > 0 && ` · ยอดรวม ${formatAmount(filteredTotalAmount)} บาท`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExportCsv(filteredEntries)}
            disabled={filteredEntries.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ส่งออก CSV</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อ เบอร์โทร อีเมล หรือหมายเหตุ..."
              aria-label="ค้นหารายการ"
              className="w-full rounded-lg border border-line-strong bg-surface pl-9 pr-8 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="กรองตามหมวดหมู่"
              className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            >
              <option value="all">ทุกหมวดหมู่</option>
              {ENTRY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative flex items-center">
              <ArrowDownUp
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted"
                aria-hidden="true"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="เรียงลำดับ"
                className="rounded-lg border border-line-strong bg-surface pl-8 pr-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
              >
                <option value="newest">ล่าสุดก่อน</option>
                <option value="oldest">เก่าสุดก่อน</option>
                <option value="amount_desc">ยอดมากสุด</option>
                <option value="amount_asc">ยอดน้อยสุด</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="กรองตามสถานะ"
            className="inline-flex items-center gap-1 rounded-lg bg-subtle p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              ทั้งหมด
            </button>
            {ENTRY_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        {isLoading ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                <th className="py-3 px-6">ชื่อ-นามสกุล / รายละเอียด</th>
                <th className="py-3 px-4">ติดต่อ</th>
                <th className="py-3 px-4">สถานะ</th>
                <th className="py-3 px-4 text-right">จำนวนเงิน</th>
                <th className="py-3 px-6 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-4 px-6">
                    <div className="h-4 w-36 rounded bg-subtle mb-1.5" />
                    <div className="h-3 w-24 rounded bg-subtle" />
                  </td>
                  <td className="py-4 px-4">
                    <div className="h-3.5 w-28 rounded bg-subtle" />
                  </td>
                  <td className="py-4 px-4">
                    <div className="h-3.5 w-24 rounded bg-subtle" />
                  </td>
                  <td className="py-4 px-4">
                    <div className="ml-auto h-3.5 w-20 rounded bg-subtle" />
                  </td>
                  <td className="py-4 px-6">
                    <div className="ml-auto h-7 w-16 rounded bg-subtle" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : filteredEntries.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-ink">
              {hasActiveFilters ? 'ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา' : 'ยังไม่มีข้อมูลในฐานข้อมูล'}
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              {hasActiveFilters
                ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองเพื่อดูรายการทั้งหมด'
                : 'เริ่มต้นกรอกข้อมูลในแบบฟอร์มด้านซ้ายเพื่อบันทึกรายการแรกของคุณ'}
            </p>
            <div className="mt-5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-subtle transition-colors cursor-pointer"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFocusForm}
                  className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors cursor-pointer"
                >
                  เริ่มกรอกรายการแรก
                </button>
              )}
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                <th className="py-3 px-6">ชื่อ-นามสกุล / รายละเอียด</th>
                <th className="py-3 px-4">ติดต่อ</th>
                <th className="py-3 px-4">สถานะ</th>
                <th className="py-3 px-4 text-right">จำนวนเงิน (บาท)</th>
                <th className="py-3 px-6 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredEntries.map((entry) => {
                const isSelected = editingId === entry.id;
                return (
                  <tr
                    key={entry.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-accent-soft/60' : 'hover:bg-subtle/40'
                    }`}
                  >
                    <td className="py-3.5 px-6 align-top max-w-[280px]">
                      <div className="font-medium text-ink break-words">
                        {entry.fullName}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                        <span>{entry.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatThaiDate(entry)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="mt-1.5 text-xs text-ink-secondary line-clamp-2 break-words">
                          {entry.note}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      {entry.phone ? (
                        <div className="font-mono text-xs text-ink tabular-nums">
                          {entry.phone}
                        </div>
                      ) : (
                        <div className="text-xs text-ink-muted">-</div>
                      )}
                      {entry.email && (
                        <div className="mt-0.5 text-xs text-ink-secondary max-w-[180px] truncate">
                          {entry.email}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {updatingStatusId === entry.id ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin text-ink-muted"
                            aria-hidden="true"
                          />
                        ) : entry.status === 'เสร็จสิ้น' ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock
                            className={`h-3.5 w-3.5 shrink-0 ${
                              entry.status === 'กำลังดำเนินการ'
                                ? 'text-accent'
                                : 'text-amber-700'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <select
                          aria-label={`เปลี่ยนสถานะของ ${entry.fullName}`}
                          value={entry.status}
                          disabled={updatingStatusId === entry.id}
                          onChange={(e) =>
                            handleStatusSelect(entry.id, e.target.value as EntryStatus)
                          }
                          className={`bg-transparent text-xs font-medium focus:outline-none focus:ring-2 focus:ring-accent/20 rounded px-1 py-0.5 cursor-pointer ${
                            entry.status === 'เสร็จสิ้น'
                              ? 'text-emerald-700'
                              : entry.status === 'กำลังดำเนินการ'
                              ? 'text-accent'
                              : 'text-amber-700'
                          }`}
                        >
                          {ENTRY_STATUSES.map((st) => (
                            <option key={st} value={st} className="text-ink bg-surface">
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top text-right font-mono text-sm text-ink tabular-nums whitespace-nowrap">
                      {entry.amount > 0 ? formatAmount(entry.amount) : '-'}
                    </td>

                    <td className="py-3.5 px-6 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(entry)}
                          aria-label={`แก้ไข ${entry.fullName}`}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(entry)}
                          aria-label={`ลบ ${entry.fullName}`}
                          className="inline-flex items-center justify-center rounded-md p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
