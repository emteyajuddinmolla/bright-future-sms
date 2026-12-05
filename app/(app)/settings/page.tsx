"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  GraduationCap,
  ImagePlus,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCcw,
  Save,
  School,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  WalletCards,
  Globe2,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Role, SchoolSettings, UserAccount } from "@/lib/types";
import { cn, formatDate, toISODate } from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Progress,
  SectionHeading,
} from "@/components/ui/primitives";
import { Field, Input, SearchInput, Select, Toggle } from "@/components/ui/form";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { roleBadgeClass, roleLabels } from "@/components/layout/nav-config";

const ROLES: Role[] = ["super-admin", "admin", "teacher", "student", "parent"];

const roleDescription: Record<Role, string> = {
  "super-admin": "Full platform access, settings and school-wide data.",
  admin: "Day-to-day school operations, finance, staff and academics.",
  teacher: "Assigned classes, attendance, marks, homework and messages.",
  student: "Own timetable, homework, attendance, results and library.",
  parent: "Child's progress, fees, attendance, messages and transport.",
};

export default function SettingsPage() {
  const { data, user, updateSettings, addUser, updateUser, resetDemo, showToast } = useDemo();
  const [tab, setTab] = useState("school");
  const [draft, setDraft] = useState<SchoolSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteValues, setInviteValues] = useState({ name: "", email: "", role: "teacher" as Role });
  const [inviteErrors, setInviteErrors] = useState<Record<string, string>>({});
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!data) return;
    setDraft({ ...data.settings, gradingScale: data.settings.gradingScale.map((entry) => ({ ...entry })) });
  }, [data?.settings]);

  const filteredUsers = useMemo(() => {
    if (!data) return [];
    const query = userSearch.toLowerCase().trim();
    return data.users
      .filter((entry) => roleFilter === "all" || entry.role === roleFilter)
      .filter((entry) => !query || `${entry.name} ${entry.email}`.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data, roleFilter, userSearch]);

  if (!data || !user || !draft) return null;

  const isSuperAdmin = user.role === "super-admin";
  const activeUsers = data.users.filter((entry) => entry.status === "Active").length;
  const roleCounts = ROLES.map((role) => ({ role, count: data.users.filter((entry) => entry.role === role).length }));

  function saveSettings() {
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    if (!draft.name.trim()) nextErrors.name = "School name is required.";
    if (!draft.address.trim()) nextErrors.address = "Add the school address.";
    if (!draft.phone.trim()) nextErrors.phone = "Add a contact phone number.";
    if (!draft.email.trim() || !draft.email.includes("@")) nextErrors.email = "Enter a valid school email.";
    if (!draft.principal.trim()) nextErrors.principal = "Add the principal's name.";
    if (!draft.currentSession.trim()) nextErrors.currentSession = "Add the current academic session.";
    if (draft.lateFee < 0) nextErrors.lateFee = "Late fee cannot be negative.";
    if (draft.gradingScale.some((entry) => !entry.grade.trim() || entry.min < 0 || entry.min > 100)) {
      nextErrors.gradingScale = "Each grade needs a label and a minimum from 0 to 100.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    updateSettings({
      ...draft,
      gradingScale: draft.gradingScale.slice().sort((a, b) => b.min - a.min),
    });
  }

  function handleLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please choose a PNG, JPG or SVG image.", "error");
      return;
    }
    if (file.size > 600_000) {
      showToast("Logo must be smaller than 600 KB in this demo.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((current) => (current ? { ...current, logoUrl: String(reader.result) } : current));
      showToast("Logo ready — save changes to apply it.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function submitInvite(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!inviteValues.name.trim()) nextErrors.name = "Add the person's full name.";
    if (!inviteValues.email.trim() || !inviteValues.email.includes("@")) nextErrors.email = "Enter a valid email address.";
    if (data!.users.some((entry) => entry.email.toLowerCase() === inviteValues.email.trim().toLowerCase())) nextErrors.email = "An account with this email already exists.";
    setInviteErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    addUser({
      id: `usr-${Date.now()}`,
      name: inviteValues.name.trim(),
      email: inviteValues.email.trim().toLowerCase(),
      role: inviteValues.role,
      status: "Active",
      lastLogin: "Never",
    });
    setInviteOpen(false);
    setInviteValues({ name: "", email: "", role: "teacher" });
  }

  function exportSnapshot() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bright-future-demo-snapshot.json";
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Demo snapshot downloaded.");
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="School identity, academic rules and the people who keep Bright Future running."
        actions={
          <>
            <Badge tone="sky" className="h-9 px-3"><ShieldCheck size={13} /> {data.settings.currentSession}</Badge>
            <Button leftIcon={<Save size={15} />} onClick={saveSettings}>Save changes</Button>
          </>
        }
      />

      <Tabs
        items={[
          { id: "school", label: "School profile", icon: <School size={14} /> },
          { id: "academic", label: "Academic & finance", icon: <GraduationCap size={14} /> },
          { id: "users", label: "Users & roles", icon: <Users size={14} />, count: data.users.length },
          ...(isSuperAdmin ? [{ id: "demo", label: "Demo & data", icon: <Database size={14} /> }] : []),
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "school" && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
          <Card className="p-5">
            <SectionHeading title="School identity" description="This information appears on receipts, report cards and portals." />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="School name" required error={errors.name} className="sm:col-span-2">
                <Input value={draft.name} onChange={(event) => setDraft((current) => (current ? { ...current, name: event.target.value } : current))} invalid={!!errors.name} />
              </Field>
              <Field label="Tagline" className="sm:col-span-2">
                <Input value={draft.tagline} onChange={(event) => setDraft((current) => (current ? { ...current, tagline: event.target.value } : current))} />
              </Field>
              <Field label="Address" required error={errors.address} className="sm:col-span-2">
                <Input value={draft.address} onChange={(event) => setDraft((current) => (current ? { ...current, address: event.target.value } : current))} invalid={!!errors.address} />
              </Field>
              <Field label="Phone" required error={errors.phone}>
                <Input value={draft.phone} onChange={(event) => setDraft((current) => (current ? { ...current, phone: event.target.value } : current))} invalid={!!errors.phone} />
              </Field>
              <Field label="Email" required error={errors.email}>
                <Input type="email" value={draft.email} onChange={(event) => setDraft((current) => (current ? { ...current, email: event.target.value } : current))} invalid={!!errors.email} />
              </Field>
              <Field label="Website">
                <Input value={draft.website} onChange={(event) => setDraft((current) => (current ? { ...current, website: event.target.value } : current))} />
              </Field>
              <Field label="Principal" required error={errors.principal}>
                <Input value={draft.principal} onChange={(event) => setDraft((current) => (current ? { ...current, principal: event.target.value } : current))} invalid={!!errors.principal} />
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
              <p className="flex items-center gap-1.5 text-[9.5px] text-sky-800/70"><Sparkles size={11} className="text-sky-600" /> Saved settings apply across the entire demo instantly.</p>
              <Button size="sm" leftIcon={<Save size={13} />} onClick={saveSettings}>Save profile</Button>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <SectionHeading title="School logo" description="Shown in the sidebar and on printouts" />
              <div className="mt-3 flex items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5">
                {draft.logoUrl ? (
                  <div className="text-center">
                    <span className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                      <img src={draft.logoUrl} alt="School logo preview" className="h-full w-full object-contain" />
                    </span>
                    <p className="mt-2 text-[8.5px] text-slate-400">Custom logo ready</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-sm"><Building2 size={26} /></span>
                    <p className="mt-2 text-[9px] font-medium text-slate-400">The default brand mark is in use</p>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={handleLogo} className="hidden" />
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" size="sm" className="flex-1" leftIcon={<ImagePlus size={13} />} onClick={() => fileRef.current?.click()}>Upload logo</Button>
                {draft.logoUrl && (
                  <Button variant="ghost" size="sm" onClick={() => setDraft((current) => (current ? { ...current, logoUrl: undefined } : current))} aria-label="Remove logo"><Trash2 size={14} /></Button>
                )}
              </div>
              <p className="mt-2 text-[8px] leading-relaxed text-slate-400">PNG, JPG, SVG or WebP up to 600 KB. A square image works best. Remember to save changes.</p>
            </Card>

            <Card className="p-5">
              <SectionHeading title="Contact preview" description="How families see the school" />
              <div className="mt-3 rounded-xl bg-[#0B1B3A] p-4 text-white">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-sky-300">Bright Future</p>
                <p className="mt-1 font-display text-base font-extrabold leading-tight">{draft.name}</p>
                <p className="mt-1 text-[8.5px] leading-relaxed text-slate-400">{draft.tagline}</p>
                <div className="mt-3 space-y-1 text-[8.5px] text-slate-300">
                  <p className="flex items-center gap-1.5"><MapPin size={9} className="text-sky-400" /> {draft.address}</p>
                  <p className="flex items-center gap-1.5"><Phone size={9} className="text-sky-400" /> {draft.phone}</p>
                  <p className="flex items-center gap-1.5"><Mail size={9} className="text-sky-400" /> {draft.email}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "academic" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <SectionHeading title="Session" description="Current academic year" />
              <Field label="Academic session" required error={errors.currentSession} className="mt-4">
                <Input value={draft.currentSession} onChange={(event) => setDraft((current) => (current ? { ...current, currentSession: event.target.value } : current))} invalid={!!errors.currentSession} />
              </Field>
              <p className="mt-2 text-[8.5px] leading-relaxed text-slate-400">Used across admissions, classes, fees and reports. Changing it does not re-date existing records.</p>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Finance rules" description="Billing defaults" />
              <Field label="Late fee (USD per month)" error={errors.lateFee} className="mt-4">
                <Input type="number" min={0} value={draft.lateFee} onChange={(event) => setDraft((current) => (current ? { ...current, lateFee: Number(event.target.value) } : current))} invalid={!!errors.lateFee} />
              </Field>
              <Field label="Currency" className="mt-3">
                <Input value={`${draft.currency} — US Dollar`} readOnly className="bg-slate-50 text-slate-400" />
              </Field>
              <p className="mt-2 text-[8.5px] text-slate-400">Applied automatically to overdue invoices.</p>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Grading model" description="Grades and pass thresholds" />
              <div className="mt-3 space-y-1.5">
                {draft.gradingScale.slice(0, 4).map((entry) => (
                  <div key={entry.grade} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="text-[9.5px] font-bold text-slate-700">Grade {entry.grade}</span>
                    <span className="text-[8.5px] text-slate-400">{entry.min}% and above · {entry.remark}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[8.5px] text-slate-400">Edit the full scale in the table below.</p>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Grading scale" description="Minimum percentage for each grade and the remark shown on report cards" />
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus size={13} />}
                onClick={() => setDraft((current) => current ? { ...current, gradingScale: [...current.gradingScale, { grade: "NG", min: 0, remark: "Not graded" }] } : current)}
              >
                Add grade
              </Button>
            </div>
            {errors.gradingScale && <p className="px-5 pt-3 text-[10px] font-medium text-rose-600">{errors.gradingScale}</p>}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    {["Grade", "Minimum %", "Remark", ""].map((header) => (
                      <th key={header} className="px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {draft.gradingScale.map((entry, index) => (
                    <tr key={`${entry.grade}-${index}`}>
                      <td className="px-5 py-2">
                        <input
                          value={entry.grade}
                          onChange={(event) => setDraft((current) => current ? { ...current, gradingScale: current.gradingScale.map((row, rowIndex) => rowIndex === index ? { ...row, grade: event.target.value } : row) } : current)}
                          className="h-8 w-16 rounded-lg border border-slate-200 px-2 text-center text-[10.5px] font-bold text-slate-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                          aria-label={`Grade label ${index + 1}`}
                        />
                      </td>
                      <td className="px-5 py-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={entry.min}
                          onChange={(event) => setDraft((current) => current ? { ...current, gradingScale: current.gradingScale.map((row, rowIndex) => rowIndex === index ? { ...row, min: Number(event.target.value) } : row) } : current)}
                          className="h-8 w-20 rounded-lg border border-slate-200 px-2 text-[10.5px] text-slate-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                          aria-label={`Grade ${entry.grade} minimum`}
                        />
                      </td>
                      <td className="px-5 py-2">
                        <input
                          value={entry.remark}
                          onChange={(event) => setDraft((current) => current ? { ...current, gradingScale: current.gradingScale.map((row, rowIndex) => rowIndex === index ? { ...row, remark: event.target.value } : row) } : current)}
                          className="h-8 w-full max-w-[280px] rounded-lg border border-slate-200 px-2.5 text-[10.5px] text-slate-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                          aria-label={`Grade ${entry.grade} remark`}
                        />
                      </td>
                      <td className="px-5 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => setDraft((current) => current ? { ...current, gradingScale: current.gradingScale.filter((_, rowIndex) => rowIndex !== index) } : current)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                          aria-label={`Remove grade ${entry.grade}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
              <p className="flex items-center gap-1.5 text-[9px] text-slate-400"><AlertTriangle size={11} className="text-amber-500" /> Grades are matched highest-first when report cards are generated.</p>
              <Button size="sm" leftIcon={<Save size={13} />} onClick={saveSettings}>Save academic settings</Button>
            </div>
          </Card>
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Card className="p-4"><p className="text-[9px] text-slate-400">Total accounts</p><p className="mt-1 font-display text-xl font-extrabold text-ink">{data.users.length}</p></Card>
            <Card className="p-4"><p className="text-[9px] text-slate-400">Active accounts</p><p className="mt-1 font-display text-xl font-extrabold text-emerald-600">{activeUsers}</p></Card>
            <Card className="p-4"><p className="text-[9px] text-slate-400">Staff roles</p><p className="mt-1 font-display text-xl font-extrabold text-sky-600">{data.users.filter((entry) => ["super-admin", "admin", "teacher"].includes(entry.role)).length}</p></Card>
            <Card className="p-4"><p className="text-[9px] text-slate-400">Family accounts</p><p className="mt-1 font-display text-xl font-extrabold text-amber-600">{data.users.filter((entry) => ["student", "parent"].includes(entry.role)).length}</p></Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <SearchInput value={userSearch} onChange={setUserSearch} placeholder="Search by name or email…" className="w-full sm:max-w-[300px]" />
                <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="h-9 w-auto min-w-[140px] text-[11px]">
                  <option value="all">All roles</option>
                  {ROLES.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-slate-400">{filteredUsers.length} accounts</p>
                <Button size="sm" leftIcon={<UserPlus size={13} />} onClick={() => { setInviteErrors({}); setInviteOpen(true); }}>Invite user</Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    {["User", "Role", "Status", "Last login", "Permissions", ""].map((header) => (
                      <th key={header} className={cn("px-5 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400", header === "" && "text-right")}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((account) => {
                    const isSelf = account.email.toLowerCase() === user.email.toLowerCase();
                    return (
                      <tr key={account.id} className="group transition hover:bg-sky-50/30">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={account.name} size="sm" />
                            <div>
                              <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                {account.name}
                                {isSelf && <span className="rounded bg-sky-100 px-1 py-0.5 text-[7px] font-bold uppercase text-sky-700">You</span>}
                              </p>
                              <p className="text-[9px] text-slate-400">{account.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3"><span className={cn("rounded-md px-1.5 py-0.5 text-[8.5px] font-semibold ring-1 ring-inset", roleBadgeClass[account.role])}>{roleLabels[account.role]}</span></td>
                        <td className="px-5 py-3"><Badge tone={account.status === "Active" ? "success" : "danger"} dot>{account.status}</Badge></td>
                        <td className="px-5 py-3 text-[10px] text-slate-500">{account.lastLogin === "Never" ? "Never" : account.lastLogin}</td>
                        <td className="max-w-[240px] px-5 py-3 text-[9px] leading-relaxed text-slate-400">{roleDescription[account.role]}</td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => updateUser(account.id, { status: account.status === "Active" ? "Suspended" : "Active" })}
                            className={cn(
                              "rounded-lg border px-2 py-1 text-[8.5px] font-bold transition",
                              isSelf
                                ? "cursor-not-allowed border-slate-100 text-slate-300"
                                : account.status === "Active"
                                  ? "border-rose-100 text-rose-500 hover:bg-rose-50"
                                  : "border-emerald-100 text-emerald-600 hover:bg-emerald-50",
                            )}
                          >
                            {isSelf ? "Current" : account.status === "Active" ? "Suspend" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredUsers.length === 0 && <EmptyState icon={Users} title="No accounts found" description="Try another role or search term." />}
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <SectionHeading title="Role distribution" description="Accounts by access level" />
              <div className="mt-3 space-y-2.5">
                {roleCounts.map((entry) => (
                  <div key={entry.role}>
                    <div className="mb-1 flex items-center justify-between text-[9.5px]">
                      <span className="text-slate-500">{roleLabels[entry.role]}</span>
                      <span className="font-bold text-slate-600">{entry.count}</span>
                    </div>
                    <Progress value={(entry.count / Math.max(1, data.users.length)) * 100} size="sm" barClassName={entry.role === "super-admin" ? "bg-violet-500" : entry.role === "admin" ? "bg-sky-500" : entry.role === "teacher" ? "bg-emerald-500" : entry.role === "student" ? "bg-amber-400" : "bg-rose-400"} />
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Access policy" description="What each role can do" />
              <div className="mt-3 space-y-2">
                {["Super Admin — everything, including resetting the demo.", "Admin — students, staff, classes, fees, reports and settings.", "Teacher — only assigned classes for attendance, marks and homework.", "Student — own records, read-only for school-wide data.", "Parent — linked child's records and family finance only."].map((line) => (
                  <p key={line} className="flex items-start gap-1.5 text-[9px] leading-relaxed text-slate-500"><Lock size={10} className="mt-0.5 shrink-0 text-slate-300" /> {line}</p>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "demo" && isSuperAdmin && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { label: "Students", value: data.students.length, icon: GraduationCap },
              { label: "Staff", value: data.teachers.length, icon: Users },
              { label: "Fee invoices", value: data.invoices.length, icon: WalletCards },
              { label: "Exam results", value: data.results.length, icon: School },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="flex items-center gap-3 p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Icon size={16} /></span>
                  <div><p className="font-display text-lg font-extrabold leading-none text-ink">{stat.value}</p><p className="mt-1 text-[9px] text-slate-400">{stat.label}</p></div>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <SectionHeading title="Demo data" description="Everything is stored locally in this browser" />
              <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-[9.5px] text-slate-500">
                <p className="flex items-center justify-between"><span>Storage</span><span className="font-semibold text-slate-700">localStorage (this browser)</span></p>
                <p className="flex items-center justify-between"><span>Seeded</span><span className="font-semibold text-slate-700">{formatDate(toISODate(new Date()), "medium")}</span></p>
                <p className="flex items-center justify-between"><span>Accounts</span><span className="font-semibold text-slate-700">{data.users.length} · all use demo1234</span></p>
                <p className="flex items-center justify-between"><span>Backend</span><span className="font-semibold text-slate-700">None — database-ready models</span></p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" leftIcon={<Database size={13} />} onClick={exportSnapshot}>Download JSON snapshot</Button>
                <Button variant="secondary" size="sm" leftIcon={<RefreshCcw size={13} />} onClick={() => setResetOpen(true)}>Reset demo data</Button>
              </div>
            </Card>

            <Card className="border-rose-100 p-5">
              <SectionHeading title="Danger zone" description="Destructive demo actions" />
              <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/50 p-4">
                <p className="flex items-center gap-1.5 text-[10px] font-bold text-rose-700"><AlertTriangle size={12} /> Reset the entire demo</p>
                <p className="mt-1 text-[9px] leading-relaxed text-rose-700/70">All students, payments, marks, messages and settings added in this session will be discarded. The original seeded demo will be restored.</p>
                <Button variant="danger" size="sm" className="mt-3" leftIcon={<RefreshCcw size={13} />} onClick={() => setResetOpen(true)}>Reset demo data</Button>
              </div>
            </Card>
          </div>

          <Card className="p-5">
            <SectionHeading title="Demo accounts" description="Five roles, one password: demo1234" />
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {data.users.slice(0, 9).map((account) => (
                <div key={account.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2">
                  <Avatar name={account.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold text-slate-700">{account.name}</p>
                    <p className="truncate text-[8.5px] text-slate-400">{account.email}</p>
                  </div>
                  <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[7.5px] font-bold ring-1 ring-inset", roleBadgeClass[account.role])}>{roleLabels[account.role]}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50/70 p-3">
              <KeyRound size={12} className="mt-0.5 shrink-0 text-sky-600" />
              <p className="text-[9px] leading-relaxed text-sky-800/70">This is a demo environment. No real emails, SMS, payments or external services are connected. The five role logins let you experience each portal.</p>
            </div>
          </Card>
        </div>
      )}

      {/* Invite user */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        size="md"
        title="Invite a user"
        description="Create an account and choose the access level it receives."
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" form="invite-form" leftIcon={<UserPlus size={14} />}>Create account</Button>
          </>
        }
      >
        <form id="invite-form" onSubmit={submitInvite} className="space-y-4">
          <Field label="Full name" required error={inviteErrors.name}>
            <Input value={inviteValues.name} onChange={(event) => setInviteValues((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Jordan Ellis" invalid={!!inviteErrors.name} />
          </Field>
          <Field label="Email address" required error={inviteErrors.email}>
            <Input type="email" value={inviteValues.email} onChange={(event) => setInviteValues((current) => ({ ...current, email: event.target.value }))} placeholder="name@brightfuture.edu" invalid={!!inviteErrors.email} />
          </Field>
          <Field label="Role" required>
            <Select value={inviteValues.role} onChange={(event) => setInviteValues((current) => ({ ...current, role: event.target.value as Role }))}>
              {ROLES.map((role) => <option key={role} value={role}>{roleLabels[role]} — {roleDescription[role]}</option>)}
            </Select>
          </Field>
          <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <ShieldCheck size={13} className="mt-0.5 shrink-0 text-sky-600" />
            <p className="text-[9px] leading-relaxed text-sky-800/70">In this demo, the account is created instantly with the shared password <span className="font-bold">demo1234</span>. No invitation email is sent.</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => { resetDemo(); setResetOpen(false); }}
        title="Reset the entire demo?"
        description="All changes made in this session — students, payments, marks, messages and settings — will be discarded and the original seeded demo restored."
        confirmLabel="Yes, reset demo"
      />
    </div>
  );
}
