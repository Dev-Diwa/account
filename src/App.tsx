import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { CheckCircle2, Loader2, LogOut } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import { exportEntriesToCsv } from './lib/csv';
import {
  createEntry,
  deleteEntry,
  subscribeUserEntries,
  updateEntry,
  updateEntryStatus,
} from './services/entries';
import type { DataEntry, EntryStatus, SanitizedEntryPayload } from './types/entry';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { EntryForm } from './components/EntryForm';
import { RecordsTable } from './components/RecordsTable';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';

function DataApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [entries, setEntries] = useState<DataEntry[]>([]);
  const [isLoadingEntries, setIsLoadingEntries] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [editingEntry, setEditingEntry] = useState<DataEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<DataEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setEntries([]);
        setEditingEntry(null);
        setEntryToDelete(null);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) return;
    setIsLoadingEntries(true);
    const unsubscribe = subscribeUserEntries(
      uid,
      (items) => {
        setEntries(items);
        setIsLoadingEntries(false);
      },
      (err) => {
        setIsLoadingEntries(false);
        setFatalError(err);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัปแล้วลองอีกครั้ง');
      } else {
        setAuthError('ไม่สามารถเข้าสู่ระบบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSubmitEntry = async (
    payload: SanitizedEntryPayload,
    editingId: string | null
  ) => {
    if (!uid) return;
    if (editingId) {
      await updateEntry(editingId, payload);
      setEditingEntry(null);
      showToast('อัปเดตข้อมูลเรียบร้อยแล้ว');
    } else {
      await createEntry(uid, payload);
      showToast('บันทึกข้อมูลลงฐานข้อมูลเรียบร้อยแล้ว');
    }
  };

  const handleQuickStatusChange = async (entryId: string, status: EntryStatus) => {
    await updateEntryStatus(entryId, status);
    showToast('เปลี่ยนสถานะเรียบร้อยแล้ว');
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEntry(entryToDelete.id);
      if (editingEntry?.id === entryToDelete.id) {
        setEditingEntry(null);
      }
      setEntryToDelete(null);
      showToast('ลบรายการออกจากฐานข้อมูลแล้ว');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = (filtered: DataEntry[]) => {
    if (filtered.length === 0) return;
    exportEntriesToCsv(filtered);
    showToast(`ส่งออก ${filtered.length} รายการเป็นไฟล์ CSV แล้ว`);
  };

  const handleFocusForm = () => {
    setFocusTrigger((n) => n + 1);
    document.getElementById('entry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const summary = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let totalAmount = 0;
    for (const item of entries) {
      if (item.status === 'รอดำเนินการ') pending += 1;
      if (item.status === 'เสร็จสิ้น') completed += 1;
      totalAmount += item.amount;
    }
    return { total: entries.length, pending, completed, totalAmount };
  }, [entries]);

  const formatAmount = (num: number) =>
    new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" aria-label="กำลังโหลด" />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        onSignIn={handleSignIn}
        isSigningIn={isSigningIn}
        authError={authError}
      />
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto max-w-[1360px] px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            ระบบบันทึกข้อมูล
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-ink-secondary">
            <a
              href="#entry-form"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              กรอกข้อมูล
            </a>
            <a
              href="#records-table"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              ตารางข้อมูล
            </a>
            <button
              type="button"
              onClick={() => handleExportCsv(entries)}
              disabled={entries.length === 0}
              className="hover:text-ink disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              ส่งออก CSV
            </button>
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 mx-auto w-full max-w-[1360px] px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              จัดการข้อมูล
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              บัญชีผู้ใช้งาน {user.email || user.displayName || ''}
            </p>
          </div>
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{toast}</span>
            </div>
          )}
        </div>

        <section
          aria-label="สรุปข้อมูล"
          className="grid grid-cols-2 lg:grid-cols-4 border border-line bg-surface rounded-lg overflow-hidden"
        >
          <div className="px-5 py-4 border-r border-b lg:border-b-0 border-line">
            <div className="text-xs text-ink-muted">รายการทั้งหมด</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
              {summary.total}
            </div>
          </div>
          <div className="px-5 py-4 border-b lg:border-b-0 lg:border-r border-line">
            <div className="text-xs text-ink-muted">รอดำเนินการ</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
              {summary.pending}
            </div>
          </div>
          <div className="px-5 py-4 border-r border-line">
            <div className="text-xs text-ink-muted">เสร็จสิ้น</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {summary.completed}
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-xs text-ink-muted">ยอดรวม (บาท)</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums truncate">
              {formatAmount(summary.totalAmount)}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <EntryForm
              editingEntry={editingEntry}
              onSubmit={handleSubmitEntry}
              onCancelEdit={() => setEditingEntry(null)}
              focusTrigger={focusTrigger}
            />
          </div>

          <div className="lg:col-span-8 min-w-0">
            <RecordsTable
              entries={entries}
              isLoading={isLoadingEntries}
              editingId={editingEntry?.id ?? null}
              onEdit={(entry) => {
                setEditingEntry(entry);
                if (window.innerWidth < 1024) {
                  document
                    .getElementById('entry-form')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              onDeleteRequest={setEntryToDelete}
              onQuickStatusChange={handleQuickStatusChange}
              onExportCsv={handleExportCsv}
              onFocusForm={handleFocusForm}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface py-5 px-6 mt-8">
        <div className="mx-auto max-w-[1360px] flex items-center justify-between text-xs text-ink-muted">
          <span>ระบบบันทึกข้อมูล</span>
          <span>จัดเก็บข้อมูลบน Cloud Firestore</span>
        </div>
      </footer>

      <DeleteConfirmModal
        entry={entryToDelete}
        isDeleting={isDeleting}
        onCancel={() => setEntryToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DataApp />
    </ErrorBoundary>
  );
}
