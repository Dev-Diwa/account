import { ArrowRight, CheckCircle2, Clock, Database, FileSpreadsheet, Lock, Search } from 'lucide-react';

interface AuthGateProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

const PREVIEW_ROWS = [
  {
    name: 'สมชาย ใจดี',
    contact: '081-234-5678',
    category: 'ลูกค้า',
    status: 'เสร็จสิ้น',
    amount: '12,500.00',
  },
  {
    name: 'วิภาดา สุขสันต์',
    contact: '089-456-7890',
    category: 'งาน',
    status: 'กำลังดำเนินการ',
    amount: '4,200.00',
  },
  {
    name: 'ณัฐพล พงษ์ไพศาล',
    contact: '086-112-3344',
    category: 'การเงิน',
    status: 'รอดำเนินการ',
    amount: '8,900.00',
  },
];

export function AuthGate({ onSignIn, isSigningIn, authError }: AuthGateProps) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="w-full border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-semibold tracking-tight text-ink whitespace-nowrap shrink-0">
            ระบบบันทึกข้อมูล
          </span>
          <nav className="hidden sm:flex items-center gap-6 text-sm text-ink-secondary">
            <a href="#features" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              ความสามารถ
            </a>
            <a href="#security" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              ความปลอดภัย
            </a>
          </nav>
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSigningIn ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-tight [text-wrap:balance]">
              กรอกข้อมูล จัดเก็บ และค้นหาในที่เดียว
            </h1>
            <p className="mt-4 text-base text-ink-secondary leading-relaxed max-w-md">
              แบบฟอร์มบันทึกข้อมูลที่เรียบง่าย พร้อมฐานข้อมูลคลาวด์ส่วนตัว แยกข้อมูลตามบัญชีผู้ใช้ ค้นหา กรอง แก้ไข และส่งออกเป็นไฟล์ CSV ได้ทันที
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {authError}
              </div>
            )}

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{isSigningIn ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Google'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-xs text-ink-muted">
              เข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกข้อมูลส่วนตัวของคุณลงฐานข้อมูลอย่างปลอดภัย
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="rounded-lg border border-line bg-surface overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-subtle/60">
                <span className="text-sm font-medium text-ink">
                  ตัวอย่างตารางข้อมูล
                </span>
                <span className="text-xs text-ink-muted">
                  ข้อมูลตัวอย่าง
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line text-xs font-medium text-ink-muted">
                      <th className="py-3 px-5">ชื่อ-นามสกุล</th>
                      <th className="py-3 px-4">ติดต่อ</th>
                      <th className="py-3 px-4">สถานะ</th>
                      <th className="py-3 px-5 text-right">จำนวนเงิน (บาท)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-sm">
                    {PREVIEW_ROWS.map((row) => (
                      <tr key={row.name} className="hover:bg-subtle/40 transition-colors">
                        <td className="py-3.5 px-5 font-medium text-ink">
                          <div>{row.name}</div>
                          <div className="text-xs font-normal text-ink-muted mt-0.5">
                            {row.category}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-ink-secondary tabular-nums whitespace-nowrap">
                          {row.contact}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 ${
                              row.status === 'เสร็จสิ้น'
                                ? 'text-emerald-700'
                                : row.status === 'กำลังดำเนินการ'
                                ? 'text-accent'
                                : 'text-amber-700'
                            }`}
                          >
                            {row.status === 'เสร็จสิ้น' ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{row.status}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono text-ink tabular-nums whitespace-nowrap">
                          {row.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 border-t border-line bg-subtle/30 flex items-center justify-between text-xs text-ink-muted">
                <span>แสดง 3 รายการตัวอย่าง</span>
                <span className="font-mono tabular-nums">รวม 25,600.00 บาท</span>
              </div>
            </div>
          </div>
        </div>

        <section
          id="features"
          className="mt-16 pt-12 border-t border-line grid grid-cols-1 md:grid-cols-4 gap-8"
        >
          <div>
            <Database className="h-5 w-5 text-accent mb-3" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">ฐานข้อมูลจริงบนคลาวด์</h2>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              บันทึกข้อมูลอัตโนมัติ เปิดดูได้ทุกอุปกรณ์ ไม่หายเมื่อรีเฟรชหน้าเว็บ
            </p>
          </div>
          <div>
            <Search className="h-5 w-5 text-accent mb-3" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">ค้นหาและกรองรวดเร็ว</h2>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              ค้นหาตามชื่อ เบอร์โทร อีเมล หรือแยกดูตามหมวดหมู่และสถานะได้ทันที
            </p>
          </div>
          <div>
            <FileSpreadsheet className="h-5 w-5 text-accent mb-3" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">ส่งออกไฟล์ CSV</h2>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              ดาวน์โหลดข้อมูลทั้งหมดเป็นไฟล์ CSV รองรับภาษาไทยเปิดใน Excel ได้เลย
            </p>
          </div>
          <div id="security">
            <Lock className="h-5 w-5 text-accent mb-3" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">แยกข้อมูลส่วนตัว</h2>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              ข้อมูลทุกแถวผูกกับบัญชีผู้บันทึก ผู้ใช้คนอื่นไม่สามารถเข้าถึงได้
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface py-5 px-6">
        <div className="mx-auto max-w-6xl flex items-center justify-between text-xs text-ink-muted">
          <span>ระบบบันทึกข้อมูล</span>
          <span>จัดเก็บข้อมูลบน Cloud Firestore</span>
        </div>
      </footer>
    </div>
  );
}
