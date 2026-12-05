"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  Download,
  Droplets,
  GraduationCap,
  Home,
  Bus,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Printer,
  ReceiptText,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Exam, ExamResult } from "@/lib/types";
import {
  getClassRank,
  getResultPercentage,
  getStudentAttendance,
  getStudentBalance,
} from "@/lib/analytics";
import {
  classLabel,
  cn,
  feeTotals,
  formatCurrency,
  formatDate,
  parseDate,
  percentage,
} from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Progress,
  SectionHeading,
  buttonStyles,
} from "@/components/ui/primitives";
import { Tabs } from "@/components/ui/tabs";
import { AttendanceDonut } from "@/components/charts/attendance-donut";
import { Modal } from "@/components/ui/modal";
import { ReportCard } from "@/components/modules/report-card";

function AccessDenied({ title }: { title: string }) {
  return (
    <Card>
      <EmptyState
        icon={ShieldAlert}
        title="You don't have access to this profile"
        description={title}
        action={
          <Link href="/dashboard" className={buttonStyles({ variant: "primary", size: "md" })}>
            Return to dashboard
          </Link>
        }
      />
    </Card>
  );
}

function StudentProfileContent() {
  const searchParams = useSearchParams();
  const studentId = searchParams.get("id") ?? "";
  const router = useRouter();
  const { data, user } = useDemo();
  const [tab, setTab] = useState("overview");
  const [reportExam, setReportExam] = useState<{ exam: Exam; result: ExamResult } | null>(null);

  const student = data?.students.find((entry) => entry.id === studentId);
  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);

  const allowed = useMemo(() => {
    if (!user || !student) return false;
    if (user.role === "super-admin" || user.role === "admin") return true;
    if (user.role === "teacher") return !!teacher?.classIds.includes(student.classId);
    if (user.role === "student") return user.studentId === student.id;
    if (user.role === "parent") return user.childId === student.id;
    return false;
  }, [student, teacher?.classIds, user]);

  const attendance = useMemo(
    () => (data && student ? getStudentAttendance(data.attendance, student.id) : null),
    [data, student],
  );

  const publishedResults = useMemo(() => {
    if (!data || !student) return [];
    return data.exams
      .filter(
        (exam) =>
          exam.status === "Completed" &&
          exam.published &&
          exam.classIds.includes(student.classId),
      )
      .map((exam) => ({
        exam,
        result: data.results.find(
          (entry) => entry.examId === exam.id && entry.studentId === student.id,
        ),
      }))
      .filter((entry): entry is { exam: Exam; result: ExamResult } => !!entry.result)
      .sort((a, b) => b.exam.endDate.localeCompare(a.exam.endDate));
  }, [data, student]);

  if (!data || !user) return null;

  if (!student) {
    return (
      <Card>
        <EmptyState
          icon={GraduationCap}
          title="Student not found"
          description="This profile may have been removed from the demo database."
          action={<Link href="/students" className={buttonStyles({ variant: "primary" })}>Back to students</Link>}
        />
      </Card>
    );
  }

  if (!allowed) {
    return (
      <AccessDenied
        title={
          user.role === "parent" || user.role === "student"
            ? "For privacy, student profiles can only be viewed by the student, their guardian and school staff."
            : "This student is not enrolled in one of your assigned classes."
        }
      />
    );
  }

  const schoolClass = data.classes.find((entry) => entry.id === student.classId);
  const classTeacher = data.teachers.find((entry) => entry.id === schoolClass?.classTeacherId);
  const balance = getStudentBalance(data.invoices, student.id);
  const latest = publishedResults[0];
  const latestSummary = latest ? getResultPercentage(latest.exam, latest.result) : null;
  const rank = latest ? getClassRank(data, student.id, latest.exam.id) : { rank: 0, total: 0 };
  const transport = data.routes.find((route) => route.id === student.transportRouteId);
  const canSeeFees = user.role !== "student";
  const tabs = [
    { id: "overview", label: "Overview", icon: <UserRound size={14} /> },
    { id: "attendance", label: "Attendance", icon: <CalendarCheck2 size={14} />, count: attendance?.total },
    {
      id: "results",
      label: "Results",
      icon: <ClipboardList size={14} />,
      count: publishedResults.length,
    },
    ...(canSeeFees
      ? [{ id: "fees", label: "Fees", icon: <ReceiptText size={14} />, count: balance.invoices.length }]
      : []),
  ];

  const guardianIsParent = user.role === "parent";

  return (
    <div className="space-y-5 print-target">
      <div className="flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
          aria-label="Go back"
        >
          <ArrowLeft size={15} />
        </button>
        <p className="text-[11px] text-slate-400">
          <Link href="/students" className="font-medium text-slate-500 hover:text-sky-600">
            Students
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-slate-600">{student.firstName} {student.lastName}</span>
        </p>
      </div>

      <PageHeader
        eyebrow="Student profile"
        title={`${student.firstName} ${student.lastName}`}
        description={`${classLabel(data.classes, student.classId)} · ${student.admissionNo} · ${student.academicYear} academic session`}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Printer size={15} />} onClick={() => window.print()}>
              <span className="hidden sm:inline">Print profile</span>
              <span className="sm:hidden">Print</span>
            </Button>
            {user.role !== "student" && (
              <Link href="/messages" className={buttonStyles({ variant: "primary", size: "md" })}>
                <MessageSquareText size={15} />
                Message guardian
              </Link>
            )}
          </>
        }
      />

      <div className="relative overflow-hidden rounded-2xl bg-[#0B1B3A] p-5 text-white shadow-lift sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.2),transparent_45%)]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 pattern-dots opacity-25" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={`${student.firstName} ${student.lastName}`} size="2xl" className="ring-4 ring-white/10" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                  {student.firstName} {student.lastName}
                </h2>
                <Badge tone={student.status === "Active" ? "success" : "danger"}>{student.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                {classLabel(data.classes, student.classId)} · Roll {student.rollNo} · {student.house} House
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-400">
                <span className="flex items-center gap-1"><GraduationCap size={11} /> {student.admissionNo}</span>
                <span className="flex items-center gap-1"><Droplets size={11} /> {student.bloodGroup}</span>
                <span className="flex items-center gap-1"><CalendarDays size={11} /> Admitted {formatDate(student.admissionDate, "short")}</span>
              </div>
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-center backdrop-blur">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">Attendance</p>
              <p className="mt-0.5 font-display text-lg font-extrabold">{attendance?.percentage ?? 0}%</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-center backdrop-blur">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">Latest result</p>
              <p className="mt-0.5 font-display text-lg font-extrabold">{latestSummary?.percentage ?? "—"}{latestSummary ? "%" : ""}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-center backdrop-blur">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">Class rank</p>
              <p className="mt-0.5 font-display text-lg font-extrabold">{rank.rank ? `#${rank.rank}` : "—"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print">
        <Tabs items={tabs} active={tab} onChange={setTab} />
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            <Card>
              <div className="border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Personal information" description="Core student record and contact details" />
              </div>
              <div className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
                {[
                  { label: "Full name", value: `${student.firstName} ${student.lastName}`, icon: UserRound },
                  { label: "Date of birth", value: formatDate(student.dob, "long"), icon: CalendarDays },
                  { label: "Gender", value: student.gender, icon: Users },
                  { label: "Blood group", value: student.bloodGroup, icon: Droplets },
                  { label: "Student email", value: student.email, icon: Mail },
                  { label: "Phone", value: student.phone, icon: Phone },
                  { label: "Residential address", value: student.address, icon: MapPin },
                  { label: "Previous school", value: student.previousSchool, icon: Home },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                        <Icon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{row.label}</p>
                        <p className="mt-0.5 break-words text-[12px] font-medium text-slate-700">{row.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {student.medicalNotes && (
                <div className="mx-5 mb-5 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-amber-700">Medical note</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-800/80">{student.medicalNotes}</p>
                </div>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Latest academic result" description={latest ? `${latest.exam.name} · ${latest.exam.term}` : "No published results yet"} />
                {latest && (
                  <button
                    type="button"
                    onClick={() => setReportExam(latest)}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-600 hover:text-sky-700"
                  >
                    <Download size={12} /> Report card
                  </button>
                )}
              </div>
              {latest && latestSummary ? (
                <>
                  <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
                    {latest.exam.subjects.map((subject) => {
                      const marks = latest.result.marks[subject.name] ?? 0;
                      const pct = percentage(marks, subject.maxMarks);
                      return (
                        <div key={subject.name}>
                          <div className="mb-1.5 flex items-center justify-between">
                            <p className="text-[11px] font-semibold text-slate-600">{subject.name}</p>
                            <p className="text-[10px] font-bold text-slate-700">
                              {marks}<span className="font-normal text-slate-400">/{subject.maxMarks}</span>
                            </p>
                          </div>
                          <Progress value={pct} size="sm" barClassName={pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-sky-500" : "bg-amber-500"} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <p className="text-[10px] text-slate-500">
                      Overall <span className="font-bold text-ink">{latestSummary.percentage}%</span> · Grade{" "}
                      <span className="font-bold text-ink">{latestSummary.grade.grade}</span> · Rank{" "}
                      <span className="font-bold text-ink">{rank.rank} of {rank.total}</span>
                    </p>
                    <Badge tone={latestSummary.percentage >= 60 ? "success" : "warning"}>{latestSummary.grade.remark}</Badge>
                  </div>
                </>
              ) : (
                <EmptyState icon={ClipboardList} title="No published results" description="Results will appear here once the academic office publishes them." />
              )}
            </Card>
          </div>

          <div className="space-y-5">
            <Card>
              <div className="border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Parent / guardian" description="Primary family contact" />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <Avatar name={student.guardian.name} size="lg" />
                  <div>
                    <p className="text-sm font-bold text-slate-700">{student.guardian.name}</p>
                    <p className="text-[10px] text-slate-400">{student.guardian.relation} · {student.guardian.occupation}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2.5">
                  <p className="flex items-center gap-2 text-[11px] text-slate-600">
                    <Phone size={13} className="text-slate-400" /> {student.guardian.phone}
                  </p>
                  <p className="flex items-center gap-2 break-all text-[11px] text-slate-600">
                    <Mail size={13} className="shrink-0 text-slate-400" /> {student.guardian.email}
                  </p>
                </div>
                {!guardianIsParent && (
                  <Link
                    href="/messages"
                    className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <MessageSquareText size={12} /> Send a message
                  </Link>
                )}
              </div>
            </Card>

            <Card>
              <div className="border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Class & teacher" description="Current academic placement" />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: schoolClass?.color ?? "#0ea5e9" }}>
                    <GraduationCap size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-700">{classLabel(data.classes, student.classId)}</p>
                    <p className="text-[10px] text-slate-400">Room {schoolClass?.room} · Capacity {schoolClass?.capacity}</p>
                  </div>
                </div>
                {classTeacher && (
                  <div className="mt-4 rounded-xl border border-slate-100 p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Class teacher</p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <Avatar name={`${classTeacher.firstName} ${classTeacher.lastName}`} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-slate-700">{classTeacher.firstName} {classTeacher.lastName}</p>
                        <p className="truncate text-[9px] text-slate-400">{classTeacher.designation}</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="mt-3 rounded-xl bg-sky-50/70 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-sky-800"><Sparkles size={11} /> {student.house} House</p>
                  <p className="mt-0.5 text-[9px] text-sky-700/70">House points and inter-house events appear in the student portal.</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Transport" description="Assigned school bus route" />
              </div>
              <div className="p-5">
                {transport ? (
                  <>
                    <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <Bus size={14} className="text-sky-500" /> {transport.name}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">Vehicle {transport.vehicleId.toUpperCase()} · Driver {transport.driverName}</p>
                    <div className="mt-3 space-y-1.5">
                      {transport.stops.map((stop, index) => (
                        <div key={stop.name} className="flex items-center gap-2 text-[10px]">
                          <span className={cn("h-1.5 w-1.5 rounded-full", index === 0 ? "bg-sky-500" : index === transport.stops.length - 1 ? "bg-emerald-500" : "bg-slate-300")} />
                          <span className="flex-1 text-slate-500">{stop.name}</span>
                          <span className="font-semibold text-slate-400">{stop.time}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-[11px] text-slate-400">No school transport assigned. Families can request a route through the transport office.</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "attendance" && attendance && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-1">
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Attendance summary" description={`${attendance.total} recorded school days`} />
            </div>
            <div className="px-5 py-6">
              <AttendanceDonut present={attendance.present} late={attendance.late} leave={attendance.leave} absent={attendance.absent} />
            </div>
            <div className="mx-5 mb-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-emerald-50/70 p-3">
                <p className="text-[9px] font-medium text-emerald-700/70">Present days</p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-emerald-700">{attendance.present}</p>
              </div>
              <div className="rounded-xl bg-rose-50/70 p-3">
                <p className="text-[9px] font-medium text-rose-600/70">Absent days</p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-rose-700">{attendance.absent}</p>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden xl:col-span-2">
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Recent attendance" description="Daily register records, newest first" action={<Badge tone="success" dot>{attendance.percentage}% present</Badge>} />
            </div>
            <div className="divide-y divide-slate-100">
              {attendance.records.slice(0, 18).map((record) => (
                <div key={record.id} className="flex items-center gap-3 px-5 py-3">
                  <span className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg",
                    record.status === "present" ? "bg-emerald-50 text-emerald-600" : record.status === "late" ? "bg-amber-50 text-amber-600" : record.status === "leave" ? "bg-sky-50 text-sky-600" : "bg-rose-50 text-rose-600",
                  )}>
                    <CalendarCheck2 size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-700">{formatDate(record.date, "long")}</p>
                    <p className="text-[9px] text-slate-400">{record.note ?? "Morning register"}</p>
                  </div>
                  <Badge tone={record.status === "present" ? "success" : record.status === "late" ? "warning" : record.status === "leave" ? "info" : "danger"} dot className="capitalize">
                    {record.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "results" && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <SectionHeading title="Academic results" description="Published examination results for this student" />
            <Badge tone="sky">{publishedResults.length} report card{publishedResults.length === 1 ? "" : "s"}</Badge>
          </div>
          {publishedResults.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No results published" description="Published examination results will appear here." />
          ) : (
            <div className="divide-y divide-slate-100">
              {publishedResults.map(({ exam, result }) => {
                const summary = getResultPercentage(exam, result);
                const examRank = getClassRank(data, student.id, exam.id);
                return (
                  <div key={exam.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/60 sm:flex-row sm:items-center">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <ClipboardList size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-700">{exam.name}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {exam.term} · {exam.subjects.length} subjects · Published {formatDate(exam.endDate, "short")}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-display text-lg font-extrabold text-ink">{summary.percentage}%</p>
                        <p className="text-[9px] text-slate-400">Grade {summary.grade.grade} · Rank {examRank.rank}/{examRank.total}</p>
                      </div>
                      <Button variant="secondary" size="sm" leftIcon={<Download size={13} />} onClick={() => setReportExam({ exam, result })}>
                        Report card
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === "fees" && canSeeFees && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-1">
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Fee summary" description="Across all issued invoices" />
            </div>
            <div className="p-5">
              <div className="rounded-xl bg-gradient-to-br from-[#0B1B3A] to-[#153b65] p-4 text-white">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-400">Outstanding balance</p>
                <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">{formatCurrency(balance.balance)}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Billed {formatCurrency(balance.billed)}</span>
                  <span>Paid {formatCurrency(balance.paid)}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${percentage(balance.paid, balance.billed)}%` }} />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px]"><span className="text-slate-500">Invoices issued</span><span className="font-bold text-slate-700">{balance.invoices.length}</span></div>
                <div className="flex items-center justify-between text-[11px]"><span className="text-slate-500">Fully paid</span><span className="font-bold text-emerald-600">{balance.invoices.filter((invoice) => feeTotals(invoice).status === "Paid").length}</span></div>
                <div className="flex items-center justify-between text-[11px]"><span className="text-slate-500">Outstanding</span><span className="font-bold text-amber-600">{balance.invoices.filter((invoice) => feeTotals(invoice).status !== "Paid").length}</span></div>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden xl:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Invoices & payments" description="Full fee history for this student" />
              {user.role !== "student" && (
                <Link href="/fees" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">
                  Open fee desk
                </Link>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {balance.invoices.map((invoice) => {
                const totals = feeTotals(invoice);
                return (
                  <div key={invoice.id} className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-slate-700">{invoice.title}</p>
                        <p className="mt-0.5 text-[9px] text-slate-400">{invoice.feeType} · {invoice.term} · Due {formatDate(invoice.dueDate, "short")}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-[11px] font-bold text-slate-700">{formatCurrency(invoice.amount)}</p>
                          <p className="text-[9px] text-slate-400">Paid {formatCurrency(invoice.paidAmount)}</p>
                        </div>
                        <Badge tone={totals.status === "Paid" ? "success" : totals.status === "Partial" ? "warning" : "danger"} dot>{totals.status}</Badge>
                      </div>
                    </div>
                    {invoice.payments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {invoice.payments.slice(0, 3).map((payment) => (
                          <span key={payment.id} className="rounded-md bg-slate-100 px-2 py-1 text-[8px] font-medium text-slate-500">
                            {formatCurrency(payment.amount)} · {payment.method} · {formatDate(payment.date, "short")}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      <Modal
        open={!!reportExam}
        onClose={() => setReportExam(null)}
        size="2xl"
        title="Report card preview"
        description="Ready to print or save as PDF."
        footer={
          <>
            <Button variant="secondary" onClick={() => setReportExam(null)}>Close</Button>
            <Button leftIcon={<Printer size={15} />} onClick={() => window.print()}>Print report card</Button>
          </>
        }
      >
        {reportExam && (
          <ReportCard
            student={student}
            exam={reportExam.exam}
            result={reportExam.result}
            schoolName={data.settings.name}
            principal={data.settings.principal}
            session={data.settings.currentSession}
            attendance={attendance?.percentage}
            rank={getClassRank(data, student.id, reportExam.exam.id)}
            classNameLabel={classLabel(data.classes, student.classId)}
          />
        )}
      </Modal>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-xs font-medium text-slate-400">Loading student profile…</p>
        </div>
      }
    >
      <StudentProfileContent />
    </Suspense>
  );
}
