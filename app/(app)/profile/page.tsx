"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  KeyRound,
  Layers3,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { classLabel, cn, formatCurrency } from "@/lib/utils";
import { getFinanceSummary } from "@/lib/analytics";
import {
  Avatar,
  Badge,
  Button,
  Card,
  PageHeader,
  Progress,
  SectionHeading,
} from "@/components/ui/primitives";
import { Field, Input, Toggle } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { roleBadgeClass, roleLabels } from "@/components/layout/nav-config";

const ROLE_PERMISSIONS: Record<string, string[]> = {
  "super-admin": ["Full platform access", "School settings & branding", "Users, roles & permissions", "Finance, academic and HR reports", "Reset demo data"],
  admin: ["Students, staff and classes", "Attendance and examinations", "Fees, invoices and payments", "Announcements and messages", "Reports and school settings"],
  teacher: ["Assigned classes only", "Mark attendance", "Enter exam marks", "Assign homework & resources", "Message families"],
  student: ["Own timetable & attendance", "Homework & study materials", "Exams & report cards", "Library catalogue", "School announcements"],
  parent: ["Linked child's progress", "Attendance & report cards", "Fees & printable receipts", "Transport details", "Messages with teachers"],
};

const ROLE_LINKS: Record<string, { label: string; href: string; icon: typeof GraduationCap }[]> = {
  "super-admin": [
    { label: "School settings", href: "/settings", icon: Building2 },
    { label: "Reports", href: "/reports", icon: ClipboardList },
    { label: "Users & roles", href: "/settings", icon: Users },
  ],
  admin: [
    { label: "Student roster", href: "/students", icon: GraduationCap },
    { label: "Fee collection", href: "/fees", icon: WalletCards },
    { label: "Reports", href: "/reports", icon: ClipboardList },
  ],
  teacher: [
    { label: "Mark attendance", href: "/attendance", icon: CalendarDays },
    { label: "Enter marks", href: "/exams", icon: ClipboardList },
    { label: "Set homework", href: "/homework", icon: BookOpen },
  ],
  student: [
    { label: "My timetable", href: "/timetable", icon: CalendarDays },
    { label: "My results", href: "/exams", icon: GraduationCap },
    { label: "Homework", href: "/homework", icon: BookOpen },
  ],
  parent: [
    { label: "Fees & payments", href: "/fees", icon: WalletCards },
    { label: "Child's attendance", href: "/attendance", icon: CalendarDays },
    { label: "Messages", href: "/messages", icon: Mail },
  ],
};

export default function ProfilePage() {
  const { data, user, showToast } = useDemo();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordValues, setPasswordValues] = useState({ current: "", next: "", confirm: "" });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [prefs, setPrefs] = useState({ email: true, fees: true, attendance: true, announcements: true });

  const storageKey = user ? `bfis_prefs_${user.email}` : "";

  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setPrefs(JSON.parse(raw));
    } catch {
      // ignore malformed preferences
    }
  }, [storageKey]);

  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const linkedTeacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const account = data?.users.find((entry) => entry.email.toLowerCase() === user?.email.toLowerCase());

  const childFinance = useMemo(() => {
    if (!data || !linkedStudent) return null;
    return getFinanceSummary(data.invoices.filter((invoice) => invoice.studentId === linkedStudent.id));
  }, [data, linkedStudent]);

  if (!data || !user) return null;

  const permissions = ROLE_PERMISSIONS[user.role] ?? [];
  const quickLinks = ROLE_LINKS[user.role] ?? [];
  const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2);

  function savePrefs(next: typeof prefs) {
    setPrefs(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // preferences are optional
    }
  }

  function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!passwordValues.current) errors.current = "Enter your current password.";
    if (passwordValues.next.length < 8) errors.next = "Use at least 8 characters.";
    if (passwordValues.next !== passwordValues.confirm) errors.confirm = "Passwords do not match.";
    setPasswordErrors(errors);
    if (Object.keys(errors).length) return;
    showToast("Password updated for this demo session.");
    setPasswordOpen(false);
    setPasswordValues({ current: "", next: "", confirm: "" });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Your account details, role permissions and personal preferences."
        actions={<Badge tone="sky" className="h-9 px-3"><ShieldCheck size={13} /> {roleLabels[user.role]}</Badge>}
      />

      <Card className="relative overflow-hidden bg-[#0B1B3A] p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.22),transparent_48%)]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="xl" className="h-16 w-16 text-lg ring-2 ring-white/20" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-extrabold tracking-tight">{user.name}</h2>
                <span className={cn("rounded-md px-1.5 py-0.5 text-[8px] font-bold ring-1 ring-inset", roleBadgeClass[user.role])}>{roleLabels[user.role]}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">{user.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] text-slate-400">
                <span className="flex items-center gap-1"><Mail size={10} className="text-sky-400" /> {user.email}</span>
                <span className="flex items-center gap-1"><Building2 size={10} className="text-sky-400" /> {data.settings.name}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="dark" className="border border-white/10"><CheckCircle2 size={10} className="text-emerald-300" /> Account active</Badge>
            <Badge tone="dark" className="border border-white/10">{data.settings.currentSession}</Badge>
            <Button variant="secondary" size="sm" leftIcon={<KeyRound size={13} />} onClick={() => setPasswordOpen(true)}>Change password</Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="p-5">
            <SectionHeading title="Account details" description="Managed by the school office" />
            <div className="mt-3 space-y-2.5 text-[10px]">
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Full name</span><span className="text-right font-semibold text-slate-700">{user.name}</span></p>
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Role</span><span className="text-right font-semibold text-slate-700">{roleLabels[user.role]}</span></p>
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Email</span><span className="truncate text-right font-semibold text-slate-700">{user.email}</span></p>
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Account ID</span><span className="text-right font-mono text-[9px] font-semibold text-slate-500">{account?.id ?? "—"}</span></p>
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Last login</span><span className="text-right font-semibold text-slate-700">{account?.lastLogin ?? "Today"}</span></p>
              <p className="flex items-center justify-between gap-3"><span className="text-slate-400">Status</span><Badge tone="success" dot>{account?.status ?? "Active"}</Badge></p>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between">
              <SectionHeading title="Role permissions" description={`What ${roleLabels[user.role].toLowerCase()} access includes`} />
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><ShieldCheck size={14} /></span>
            </div>
            <div className="mt-3 space-y-1.5">
              {permissions.map((permission) => (
                <p key={permission} className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-slate-500">
                  <CheckCircle2 size={10} className="mt-0.5 shrink-0 text-emerald-500" /> {permission}
                </p>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {linkedStudent && (
            <Card className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SectionHeading title={user.role === "parent" ? "Linked child" : "Student record"} description={linkedStudent.admissionNo} />
                <Link href={`/students/view?id=${linkedStudent.id}`} className="flex items-center gap-1 text-[10px] font-bold text-sky-600 hover:text-sky-700">
                  Open profile <ArrowRight size={11} />
                </Link>
              </div>
              <div className="mt-3 flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center">
                <Avatar name={`${linkedStudent.firstName} ${linkedStudent.lastName}`} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-slate-700">{linkedStudent.firstName} {linkedStudent.lastName}</p>
                  <p className="text-[9px] text-slate-400">{classLabel(data.classes, linkedStudent.classId)} · Roll {linkedStudent.rollNo} · {linkedStudent.academicYear}</p>
                </div>
                <Badge tone="success" dot>{linkedStudent.status}</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-100 p-2.5"><p className="text-[8px] text-slate-400">Guardian</p><p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">{linkedStudent.guardian.name}</p></div>
                <div className="rounded-xl border border-slate-100 p-2.5"><p className="text-[8px] text-slate-400">Contact</p><p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">{linkedStudent.guardian.phone}</p></div>
                <div className="rounded-xl border border-slate-100 p-2.5"><p className="text-[8px] text-slate-400">House</p><p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">{linkedStudent.house}</p></div>
                <div className="rounded-xl border border-slate-100 p-2.5"><p className="text-[8px] text-slate-400">Blood group</p><p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">{linkedStudent.bloodGroup}</p></div>
              </div>
              {user.role === "parent" && childFinance && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-100 bg-sky-50/60 px-3 py-2.5">
                  <p className="text-[9.5px] text-sky-800/80">Family fees: <span className="font-bold">{formatCurrency(childFinance.pending)} outstanding</span> · {childFinance.collectionRate}% settled</p>
                  <Link href="/fees" className="text-[9px] font-bold text-sky-700 hover:text-sky-800">View fees →</Link>
                </div>
              )}
            </Card>
          )}

          {linkedTeacher && (
            <Card className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SectionHeading title="Staff record" description={`${linkedTeacher.employeeNo} · ${linkedTeacher.department}`} />
                <Badge tone="success" dot>{linkedTeacher.status}</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[8px] text-slate-400">Designation</p><p className="mt-0.5 text-[10px] font-semibold text-slate-700">{linkedTeacher.designation}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[8px] text-slate-400">Subjects</p><p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">{linkedTeacher.subjects.slice(0, 2).join(", ")}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[8px] text-slate-400">Classes</p><p className="mt-0.5 text-[10px] font-semibold text-slate-700">{linkedTeacher.classIds.length} assigned</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[8px] text-slate-400">Joined</p><p className="mt-0.5 text-[10px] font-semibold text-slate-700">{linkedTeacher.joiningDate}</p></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {linkedTeacher.classIds.map((classId) => (
                  <Badge key={classId} tone="neutral">{classLabel(data.classes, classId)}</Badge>
                ))}
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="p-5">
              <SectionHeading title="Notification preferences" description="Choose what reaches your inbox" />
              <div className="mt-3 space-y-3">
                {[
                  { key: "email" as const, label: "Email updates", detail: "School news and account notices" },
                  { key: "fees" as const, label: "Fee reminders", detail: "Invoice due dates and receipts" },
                  { key: "attendance" as const, label: "Attendance alerts", detail: "Absences and late arrivals" },
                  { key: "announcements" as const, label: "Announcements", detail: "Targeted school notices" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-700">{item.label}</p>
                      <p className="text-[8px] text-slate-400">{item.detail}</p>
                    </div>
                    <Toggle checked={prefs[item.key]} onChange={(checked) => savePrefs({ ...prefs, [item.key]: checked })} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[8px] text-slate-300">Saved to this browser only.</p>
            </Card>

            <Card className="p-5">
              <SectionHeading title="Quick links" description="Your most-used pages" />
              <div className="mt-3 space-y-2">
                {quickLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link key={link.label} href={link.href} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2 transition hover:border-sky-200 hover:bg-sky-50/40">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-500"><Icon size={13} /></span>
                      <p className="flex-1 text-[10px] font-semibold text-slate-700">{link.label}</p>
                      <ArrowRight size={11} className="text-slate-300" />
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>

          <Card className="p-5">
            <div className="flex items-start justify-between">
              <SectionHeading title="Account security" description="Session and sign-in information" />
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><KeyRound size={14} /></span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[8px] text-slate-400">Sign-in method</p>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-700">Email & password</p>
                <Badge tone="success" className="mt-1.5 text-[7.5px]">Demo password</Badge>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[8px] text-slate-400">Session</p>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-700">Local browser session</p>
                <p className="mt-1 text-[8px] text-slate-400">Expires on sign out</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-[8px] text-slate-400">Data access</p>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-700">{roleLabels[user.role]} scope</p>
                <Progress value={user.role === "super-admin" ? 100 : user.role === "admin" ? 85 : user.role === "teacher" ? 55 : 30} size="sm" barClassName="mt-1.5 bg-sky-500" />
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3">
              <Sparkles size={12} className="mt-0.5 shrink-0 text-sky-500" />
              <p className="text-[8.5px] leading-relaxed text-slate-400">This is a demonstration environment. No real personal data is stored beyond this browser, and no authentication service is connected.</p>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        size="md"
        title="Change password"
        description="Demo only — your sign-in password will not actually change."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPasswordOpen(false)}>Cancel</Button>
            <Button type="submit" form="password-form" leftIcon={<KeyRound size={14} />}>Update password</Button>
          </>
        }
      >
        <form id="password-form" onSubmit={submitPassword} className="space-y-4">
          <Field label="Current password" required error={passwordErrors.current}>
            <Input type="password" value={passwordValues.current} onChange={(event) => setPasswordValues((current) => ({ ...current, current: event.target.value }))} placeholder="••••••••" invalid={!!passwordErrors.current} />
          </Field>
          <Field label="New password" required error={passwordErrors.next} hint="At least 8 characters">
            <Input type="password" value={passwordValues.next} onChange={(event) => setPasswordValues((current) => ({ ...current, next: event.target.value }))} placeholder="••••••••" invalid={!!passwordErrors.next} />
          </Field>
          <Field label="Confirm new password" required error={passwordErrors.confirm}>
            <Input type="password" value={passwordValues.confirm} onChange={(event) => setPasswordValues((current) => ({ ...current, confirm: event.target.value }))} placeholder="••••••••" invalid={!!passwordErrors.confirm} />
          </Field>
          <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/70 p-3">
            <KeyRound size={13} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-[9px] leading-relaxed text-amber-800/70">In the demo, all accounts continue to use <span className="font-bold">demo1234</span>. Password changes are not persisted.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
