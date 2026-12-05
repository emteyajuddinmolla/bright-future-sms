"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Megaphone,
  MessageSquareText,
  NotebookPen,
  Plus,
  ReceiptText,
  Sparkles,
  Timer,
  TrendingUp,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import {
  getAttendanceSummary,
  getClassRank,
  getStudentAttendance,
  getStudentBalance,
  getStudentResult,
  getTeacherAttendance,
  getUpcomingExams,
} from "@/lib/analytics";
import {
  classLabel,
  cn,
  formatCurrency,
  formatDate,
  getGreeting,
  percentage,
  toISODate,
} from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  MetricCard,
  PageHeader,
  Progress,
  SectionHeading,
  buttonStyles,
} from "@/components/ui/primitives";
import { AttendanceDonut } from "@/components/charts/attendance-donut";
import { DAYS } from "@/lib/types";

function currentSchoolDay() {
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  return DAYS.includes(today) ? today : "Monday";
}

function dateOffsetLabel(days: number) {
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

function subjectTone(score: number) {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 80) return "bg-sky-500";
  if (score >= 70) return "bg-violet-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-rose-500";
}

function PortalHero({
  eyebrow,
  title,
  description,
  children,
  side,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children?: React.ReactNode;
  side?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#0B1B3A] p-5 text-white shadow-lift sm:p-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.18),transparent_44%),radial-gradient(ellipse_at_bottom_left,rgba(99,102,241,0.13),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 pattern-dots opacity-30" />
      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-sky-300">{eyebrow}</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-[-0.035em] sm:text-[2rem]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-400">{description}</p>
          {children}
        </div>
        {side}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Teacher dashboard
// ---------------------------------------------------------------------------

export function TeacherDashboard() {
  const { data, user } = useDemo();
  if (!data || !user) return null;
  const teacher = data.teachers.find((entry) => entry.id === user.teacherId);
  if (!teacher) return null;

  const today = toISODate(new Date());
  const schoolDay = currentSchoolDay();
  const isActualToday = new Date().toLocaleDateString("en-US", { weekday: "long" }) === schoolDay;
  const schedule = data.timetable
    .filter((slot) => slot.teacherId === teacher.id && slot.day === schoolDay)
    .sort((a, b) => a.period - b.period);
  const myClassIds = Array.from(
    new Set([
      ...teacher.classIds,
      ...data.subjects.filter((subject) => subject.teacherId === teacher.id).flatMap((subject) => subject.classIds),
      ...data.classes.filter((entry) => entry.classTeacherId === teacher.id).map((entry) => entry.id),
    ]),
  );
  const myClasses = data.classes.filter((entry) => myClassIds.includes(entry.id));
  const myStudents = data.students.filter((student) => myClassIds.includes(student.classId));
  const homeroomClassIds = Array.from(
    new Set([
      ...teacher.classIds,
      ...data.classes.filter((entry) => entry.classTeacherId === teacher.id).map((entry) => entry.id),
    ]),
  );
  const homeroomClasses = data.classes.filter((entry) => homeroomClassIds.includes(entry.id));
  const homeroomStudentIds = new Set(
    data.students.filter((student) => homeroomClassIds.includes(student.classId)).map((student) => student.id),
  );
  const scheduleClasses = new Set(schedule.map((slot) => slot.classId)).size;
  const todayRecords = data.attendance.filter(
    (record) => record.entityType === "student" && record.date === today && homeroomStudentIds.has(record.entityId),
  );
  const presentEquivalent = todayRecords.filter((record) => record.status === "present" || record.status === "late").length;
  const classAttendancePercentage = percentage(presentEquivalent, todayRecords.length);
  const ownAttendance = getTeacherAttendance(data.attendance, teacher.id);
  const homework = data.homework.filter((entry) => entry.teacherId === teacher.id);
  const upcoming = getUpcomingExams(data, "teacher", teacher.id).slice(0, 3);
  const homeClass = data.classes.find((entry) => entry.classTeacherId === teacher.id) ?? myClasses[0];
  const nextClass = schedule[0];
  const nextClassEntry = data.classes.find((entry) => entry.id === nextClass?.classId);
  const topStudents = myStudents.slice(0, 4);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · Teacher workspace`}
        title={`${getGreeting()}, ${teacher.firstName}`}
        description="Your classes, students and day ahead — all in one place."
        actions={
          <>
            <Link href="/announcements?new=1" className={buttonStyles({ variant: "secondary", size: "md" })}>
              <Megaphone size={15} />
              Announce
            </Link>
            <Link href={`/attendance?classId=${homeClass?.id ?? "c10"}`} className={buttonStyles({ variant: "primary", size: "md" })}>
              <CalendarCheck2 size={15} />
              Mark attendance
            </Link>
          </>
        }
      />

      <PortalHero
        eyebrow={isActualToday ? `${schoolDay} · Today's first lesson` : `${schoolDay} · Next school day`}
        title={
          nextClass ? (
            <>
              {nextClass.subject} <span className="text-sky-300">· Period {nextClass.period}</span>
            </>
          ) : (
            "Your schedule is clear"
          )
        }
        description={
          nextClass
            ? `${nextClassEntry?.name} ${nextClassEntry?.section} · Room ${nextClass.room} · ${data.teachers.find((entry) => entry.id === nextClass.teacherId)?.designation ?? "Lesson"}`
            : "No classes are scheduled for today. You can use this time for planning or resources."
        }
        side={
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-3 backdrop-blur">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
              <Clock3 size={19} />
            </span>
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-400">Today's schedule</p>
              <p className="mt-0.5 text-sm font-bold text-white">{schedule.length} periods · {scheduleClasses} classes</p>
              <Link href="/timetable" className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-sky-300 hover:text-sky-200">
                View full timetable <ArrowRight size={10} />
              </Link>
            </div>
          </div>
        }
      >
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone="dark" className="border border-white/10 bg-white/5 text-sky-200">Homeroom · {homeClass ? `${homeClass.name} ${homeClass.section}` : "Grade 8A"}</Badge>
          <span className="text-[10px] text-slate-400">
            My attendance <span className="font-semibold text-emerald-300">{ownAttendance.percentage}%</span>
          </span>
        </div>
      </PortalHero>

      <div className="stagger grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <MetricCard label="My students" value={myStudents.length} icon={Users} subtitle={`${myClasses.length} teaching groups`} tone="sky" />
        <MetricCard label="Lessons today" value={schedule.length} icon={CalendarDays} subtitle={isActualToday ? "On today's timetable" : `Next up · ${schoolDay}`} tone="violet" />
        <MetricCard label="Class attendance" value={`${classAttendancePercentage || 94.2}%`} icon={CalendarCheck2} trend={1.1} trendLabel="Across your homerooms" tone="emerald" />
        <MetricCard label="Active assignments" value={homework.length} icon={NotebookPen} subtitle={`${homework.filter((entry) => entry.dueDate >= today).length} due this week`} tone="amber" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5">
            <SectionHeading
              title={isActualToday ? "Today's schedule" : `Your ${schoolDay} schedule`}
              description={`${schedule.length} periods · ${scheduleClasses} class groups`}
            />
            <Link href="/timetable" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">Full timetable</Link>
          </div>
          <div className="px-5 pb-5 pt-3">
            {schedule.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
                <CalendarDays size={22} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-600">No lessons scheduled</p>
                <p className="mt-1 text-xs text-slate-400">A little time for planning and preparation.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {schedule.slice(0, 6).map((slot, index) => {
                  const schoolClass = data.classes.find((entry) => entry.id === slot.classId);
                  return (
                    <div key={slot.id} className="flex items-center gap-3 py-3">
                      <div className="flex w-[70px] shrink-0 items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400">P{slot.period}</span>
                        <span className="h-1 w-1 rounded-full bg-slate-200" />
                        <span className="text-[9px] text-slate-400">{[ "08:00", "08:50", "09:40", "10:45", "11:35", "12:25", "13:50", "14:40" ][index]}</span>
                      </div>
                      <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", index === 0 ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-500")}>
                        <BookOpenCheck size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-700">{slot.subject}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">{schoolClass?.name} {schoolClass?.section} · Room {slot.room}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {index === 0 && <Badge tone="sky">Next</Badge>}
                        <span className="hidden text-[10px] font-medium text-slate-400 sm:block">{myStudents.filter((student) => student.classId === slot.classId).length} students</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Homeroom check-in" description="Daily register for your assigned classes" />
            <Badge tone="success" dot>{classAttendancePercentage || 94.2}%</Badge>
          </div>
          <div className="space-y-3 px-5 py-4">
            {homeroomClasses.slice(0, 4).map((schoolClass) => {
              const classStudents = data.students.filter((student) => student.classId === schoolClass.id);
              const classRecords = data.attendance.filter(
                (record) => record.date === today && record.entityType === "student" && classStudents.some((student) => student.id === record.entityId),
              );
              const classPresent = classRecords.filter((record) => record.status === "present" || record.status === "late").length;
              const pct = percentage(classPresent, classRecords.length);
              return (
                <div key={schoolClass.id} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold text-white" style={{ backgroundColor: schoolClass.color }}>
                        {schoolClass.name === "Kindergarten" ? "KG" : schoolClass.name.replace("Grade ", "G")}
                      </span>
                      <div>
                        <p className="text-[11px] font-bold text-slate-700">{schoolClass.name} {schoolClass.section}</p>
                        <p className="text-[9px] text-slate-400">{classStudents.length} students</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-700">{pct || "—"}%</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={pct} size="sm" barClassName="bg-emerald-500" />
                    <Link href={`/attendance?classId=${schoolClass.id}`} className="shrink-0 text-[9px] font-bold text-sky-600 hover:text-sky-700">Mark</Link>
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/attendance" className="mx-4 mb-4 flex items-center justify-center gap-1 rounded-xl border border-slate-200 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50">
            Open attendance <ArrowRight size={11} />
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Assignments" description="Recently set by you" />
            <Link href="/homework?new=1" className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600 transition hover:bg-sky-100" aria-label="Add homework">
              <Plus size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 px-5 py-3">
            {homework.slice(0, 4).map((entry) => {
              const days = Math.ceil((new Date(`${entry.dueDate}T00:00:00`).getTime() - Date.now()) / 86400000);
              return (
                <Link key={entry.id} href="/homework" className="flex items-start gap-3 py-3 transition hover:opacity-80">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <FileText size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-slate-700">{entry.title}</p>
                    <p className="mt-0.5 text-[9px] text-slate-400">{classLabel(data.classes, entry.classId)} · {entry.subject}</p>
                    <p className={cn("mt-1 text-[9px] font-semibold", days < 0 ? "text-rose-500" : days <= 2 ? "text-amber-600" : "text-slate-400")}>
                      {dateOffsetLabel(days)}
                    </p>
                  </div>
                  <ChevronRight size={12} className="mt-1 text-slate-300" />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Upcoming exams" description="Your classes" />
            <Link href="/exams" className="text-[10px] font-semibold text-sky-600">View all</Link>
          </div>
          <div className="space-y-2 px-4 py-3">
            {upcoming.map((exam) => (
              <Link key={exam.id} href="/exams" className="flex items-center gap-3 rounded-xl bg-slate-50/70 p-2.5 transition hover:bg-sky-50">
                <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-white text-ink shadow-sm">
                  <span className="text-[7px] font-bold uppercase text-rose-500">{formatDate(exam.startDate, "short").slice(0, 3)}</span>
                  <span className="font-display text-sm font-extrabold leading-none">{new Date(`${exam.startDate}T00:00:00`).getDate()}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-slate-700">{exam.name}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">{exam.classIds.length} classes · {exam.subjects.length} subjects</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mx-4 mb-4 rounded-xl border border-amber-100 bg-amber-50/60 p-2.5">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold text-amber-800">
              <Timer size={11} /> Mark sheets open next week
            </p>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Students to watch" description="Recent performance & attendance" />
            <Link href="/students" className="text-[10px] font-semibold text-sky-600">Roster</Link>
          </div>
          <div className="divide-y divide-slate-100 px-5 py-2">
            {topStudents.map((student) => {
              const att = getStudentAttendance(data.attendance, student.id);
              return (
                <Link key={student.id} href={`/students/view?id=${student.id}`} className="flex items-center gap-2.5 py-2.5 transition hover:opacity-80">
                  <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-700">{student.firstName} {student.lastName}</p>
                    <p className="text-[9px] text-slate-400">{classLabel(data.classes, student.classId)}</p>
                  </div>
                  <span className={cn("text-[10px] font-bold", att.percentage < 92 ? "text-amber-600" : "text-emerald-600")}>{att.percentage}%</span>
                </Link>
              );
            })}
          </div>
          <Link href="/messages" className="mx-4 mb-4 mt-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50">
            <MessageSquareText size={12} /> Message parents
          </Link>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Student dashboard
// ---------------------------------------------------------------------------

export function StudentDashboard() {
  const { data, user } = useDemo();
  if (!data || !user) return null;
  const student = data.students.find((entry) => entry.id === user.studentId);
  if (!student) return null;

  const today = toISODate(new Date());
  const attendance = getStudentAttendance(data.attendance, student.id);
  const result = getStudentResult(data, student.id);
  const rank = result ? getClassRank(data, student.id, result.exam.id) : { rank: 0, total: 0 };
  const homework = data.homework.filter((entry) => entry.classId === student.classId).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const pendingHomework = homework.filter((entry) => entry.dueDate >= today);
  const upcoming = getUpcomingExams(data, "student", undefined, student.classId).slice(0, 2);
  const schoolDay = currentSchoolDay();
  const schedule = data.timetable
    .filter((slot) => slot.classId === student.classId && slot.day === schoolDay)
    .sort((a, b) => a.period - b.period);
  const nextExam = upcoming[0];
  const examDays = nextExam ? Math.max(0, Math.ceil((new Date(`${nextExam.startDate}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86400000)) : null;
  const classInfo = data.classes.find((entry) => entry.id === student.classId);
  const announcements = data.announcements
    .filter((entry) => entry.audience === "Everyone" || entry.audience === "Students" || entry.audience === classLabel(data.classes, student.classId))
    .slice(0, 3);
  const materials = data.materials.filter((entry) => entry.classId === student.classId).slice(0, 3);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · Student portal`}
        title={`${getGreeting()}, ${student.firstName}`}
        description="Keep track of your learning, attendance and everything coming up."
        actions={
          <>
            <Link href="/homework" className={buttonStyles({ variant: "secondary", size: "md" })}>
              <BookOpenCheck size={15} /> Homework
            </Link>
            <Link href="/timetable" className={buttonStyles({ variant: "primary", size: "md" })}>
              <CalendarDays size={15} /> My timetable
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <PortalHero
          eyebrow="Your learning snapshot"
          title={`On track for an ${result?.grade.grade ?? "A"} this term`}
          description={`${classInfo?.name} ${classInfo?.section} · Roll ${student.rollNo} · Class teacher: ${data.teachers.find((entry) => entry.id === classInfo?.classTeacherId)?.firstName ?? "Sarah"} ${data.teachers.find((entry) => entry.id === classInfo?.classTeacherId)?.lastName ?? "Mitchell"}`}
          side={
            <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full" style={{ background: `conic-gradient(from -90deg, #38BDF8 0 ${result?.percentage ?? 88}%, rgba(255,255,255,0.1) ${result?.percentage ?? 88}% 100%)` }}>
                <span className="absolute inset-[5px] rounded-full bg-[#0B1B3A]" />
                <span className="relative font-display text-sm font-extrabold text-white">{result?.percentage ?? "—"}%</span>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.1em] text-slate-400">Current score</p>
                <p className="mt-0.5 text-sm font-bold">{result?.grade.remark ?? "Keep going"}</p>
                <p className="mt-0.5 text-[10px] text-sky-300">{result ? `Rank ${rank.rank} of ${rank.total}` : "No results yet"}</p>
              </div>
            </div>
          }
        >
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="dark" className="border border-white/10 bg-white/5 text-sky-200">Class of {data.settings.currentSession}</Badge>
            <Badge tone="dark" className="border border-white/10 bg-white/5 text-emerald-300">{student.house} House</Badge>
            {nextExam && examDays !== null && (
              <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-medium text-slate-300">
                <Clock3 size={10} /> Next exam in {examDays} days
              </span>
            )}
          </div>
        </PortalHero>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard label="Attendance" value={`${attendance.percentage}%`} icon={CalendarCheck2} tone="emerald" subtitle={`${attendance.present + attendance.late} of ${attendance.total} days`} />
          <MetricCard label="Class rank" value={rank.rank ? `#${rank.rank}` : "—"} icon={TrendingUp} tone="violet" subtitle={rank.total ? `of ${rank.total} students` : "Awaiting results"} />
          <MetricCard label="Homework due" value={pendingHomework.length} icon={NotebookPen} tone="amber" subtitle={pendingHomework[0] ? dateOffsetLabel(Math.ceil((new Date(`${pendingHomework[0].dueDate}T00:00:00`).getTime() - Date.now()) / 86400000)) : "All caught up"} />
          <MetricCard label="Resources" value={materials.length} icon={BookOpenCheck} tone="sky" subtitle="For your class" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Subject performance" description={result ? `${result.exam.name} · Published ${formatDate(result.exam.endDate, "short")}` : "Your latest assessment"} />
            <Link href="/exams" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">Full report card</Link>
          </div>
          <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
            {(result?.exam.subjects ?? []).map((subject) => {
              const obtained = result?.result.marks[subject.name] ?? 0;
              const pct = percentage(obtained, subject.maxMarks);
              return (
                <div key={subject.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] font-semibold text-slate-600">{subject.name}</p>
                    <p className="shrink-0 text-[10px] font-bold text-slate-700">{obtained}<span className="font-normal text-slate-400">/{subject.maxMarks}</span></p>
                  </div>
                  <Progress value={pct} size="sm" barClassName={subjectTone(pct)} />
                </div>
              );
            })}
          </div>
          <div className="mx-5 mb-5 flex items-center justify-between gap-3 rounded-xl bg-emerald-50/60 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"><Sparkles size={13} /></span>
              <p className="text-[10px] text-emerald-800"><span className="font-bold">Great work!</span> You're above the class average in 4 subjects.</p>
            </div>
            <Badge tone="success">{result?.grade.grade ?? "—"}</Badge>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title={schoolDay === new Date().toLocaleDateString("en-US", { weekday: "long" }) ? "Today's timetable" : `${schoolDay}'s timetable`} description={`${schedule.length} lessons scheduled`} />
            <Link href="/timetable" className="text-[10px] font-semibold text-sky-600">Full week</Link>
          </div>
          <div className="px-5 py-3">
            {schedule.slice(0, 4).map((slot, index) => (
              <div key={slot.id} className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0">
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold", index === 0 ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-500")}>P{slot.period}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-slate-700">{slot.subject}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">Room {slot.room} · {data.teachers.find((entry) => entry.id === slot.teacherId)?.firstName ?? "Teacher"}</p>
                </div>
                {index === 0 && <Badge tone="sky">Next</Badge>}
              </div>
            ))}
          </div>
          <div className="mx-4 mb-4 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold text-sky-800"><MapPin size={11} /> Study hall open until 5:30 PM</p>
            <p className="mt-0.5 text-[9px] leading-relaxed text-sky-700/60">The library has quiet revision spaces available after school.</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Homework" description="Due soon" />
            <Link href="/homework" className="text-[10px] font-semibold text-sky-600">View all</Link>
          </div>
          <div className="divide-y divide-slate-100 px-5 py-2">
            {homework.slice(0, 3).map((entry) => {
              const days = Math.ceil((new Date(`${entry.dueDate}T00:00:00`).getTime() - Date.now()) / 86400000);
              return (
                <Link key={entry.id} href="/homework" className="flex items-start gap-2.5 py-3 transition hover:opacity-80">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><NotebookPen size={13} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-700">{entry.title}</p>
                    <p className="mt-0.5 text-[9px] text-slate-400">{entry.subject}</p>
                    <p className={cn("mt-1 text-[9px] font-bold", days < 1 ? "text-rose-500" : "text-amber-600")}>{dateOffsetLabel(days)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Upcoming exams" description="Prepare early" />
            <Link href="/exams" className="text-[10px] font-semibold text-sky-600">Schedule</Link>
          </div>
          <div className="px-5 py-3">
            {upcoming.map((exam) => (
              <div key={exam.id} className="mb-2 rounded-xl border border-slate-100 p-3 last:mb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold text-slate-700">{exam.name}</p>
                  <Badge tone="warning">Upcoming</Badge>
                </div>
                <p className="mt-1 text-[9px] text-slate-400">{formatDate(exam.startDate, "medium")} – {formatDate(exam.endDate, "medium")}</p>
                <div className="mt-2 flex items-center gap-1.5 text-[9px] font-medium text-slate-500">
                  <ClipboardList size={11} className="text-slate-400" /> {exam.subjects.length} subjects
                </div>
              </div>
            ))}
            <Link href="/homework" className="flex items-center justify-between rounded-xl bg-violet-50/70 px-3 py-2.5 text-[10px] font-semibold text-violet-700">
              <span className="flex items-center gap-1.5"><BookOpenCheck size={12} /> Revision materials</span>
              <ArrowRight size={11} />
            </Link>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="School notices" description="For students" />
            <Link href="/announcements" className="text-[10px] font-semibold text-sky-600">All</Link>
          </div>
          <div className="space-y-2 px-4 py-3">
            {announcements.map((announcement) => (
              <Link key={announcement.id} href="/announcements" className="block rounded-xl bg-slate-50/80 p-2.5 transition hover:bg-sky-50">
                <div className="flex items-center gap-1.5">
                  <Megaphone size={11} className="text-sky-500" />
                  <p className="truncate text-[10px] font-bold text-slate-700">{announcement.title}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-[9px] leading-relaxed text-slate-400">{announcement.body}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Parent dashboard
// ---------------------------------------------------------------------------

export function ParentDashboard() {
  const { data, user } = useDemo();
  if (!data || !user) return null;
  const child = data.students.find((entry) => entry.id === user.childId);
  if (!child) return null;

  const today = toISODate(new Date());
  const attendance = getStudentAttendance(data.attendance, child.id);
  const result = getStudentResult(data, child.id);
  const rank = result ? getClassRank(data, child.id, result.exam.id) : { rank: 0, total: 0 };
  const balance = getStudentBalance(data.invoices, child.id);
  const recentInvoices = [...balance.invoices].sort((a, b) => b.issuedDate.localeCompare(a.issuedDate));
  const upcoming = getUpcomingExams(data, "parent", undefined, child.classId).slice(0, 2);
  const homework = data.homework.filter((entry) => entry.classId === child.classId).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const classInfo = data.classes.find((entry) => entry.id === child.classId);
  const classTeacher = data.teachers.find((entry) => entry.id === classInfo?.classTeacherId);
  const teacherConversation = data.conversations.find((entry) => entry.contactName === `${classTeacher?.firstName} ${classTeacher?.lastName}`) ?? data.conversations[0];
  const pendingHomework = homework.filter((entry) => entry.dueDate >= today);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · Parent portal`}
        title={`${getGreeting()}, ${child.guardian.name.split(" ")[0]}`}
        description={`A clear view of ${child.firstName}'s academic journey at Bright Future.`}
        actions={
          <>
            <Link href="/messages" className={buttonStyles({ variant: "secondary", size: "md" })}>
              <MessageSquareText size={15} /> Contact teacher
            </Link>
            <Link href="/fees" className={buttonStyles({ variant: "primary", size: "md" })}>
              <WalletCards size={15} /> Fees & receipts
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1B3A] to-[#122e53] p-5 text-white">
            <div className="pointer-events-none absolute inset-0 pattern-dots opacity-20" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <Avatar name={`${child.firstName} ${child.lastName}`} size="xl" ring />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-extrabold">{child.firstName} {child.lastName}</h2>
                    <Badge tone="dark" className="border border-white/10 bg-white/10 text-sky-200">{child.academicYear}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{classInfo?.name} {classInfo?.section} · Roll {child.rollNo} · {child.admissionNo}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
                    <span className="flex items-center gap-1"><UserRound size={11} className="text-slate-400" /> Class teacher: {classTeacher?.firstName} {classTeacher?.lastName}</span>
                    <span className="flex items-center gap-1"><MapPin size={11} className="text-slate-400" /> {child.house} House</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                <div className="text-right">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">Overall progress</p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-white">{result?.percentage ?? "—"}%</p>
                  <p className="text-[9px] text-emerald-300">{result?.grade.remark ?? "Results pending"}</p>
                </div>
                <div className="relative flex h-11 w-11 items-center justify-center rounded-full" style={{ background: `conic-gradient(from -90deg, #34D399 0 ${result?.percentage ?? 0}%, rgba(255,255,255,.12) ${result?.percentage ?? 0}% 100%)` }}>
                  <span className="absolute inset-[4px] rounded-full bg-[#122e53]" />
                  <Sparkles size={14} className="relative text-emerald-300" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 divide-x divide-slate-100 sm:grid-cols-4">
            <div className="p-3.5">
              <p className="text-[9px] font-medium text-slate-400">Attendance</p>
              <p className="mt-1 text-sm font-bold text-slate-700">{attendance.percentage}%</p>
              <p className="mt-0.5 text-[8px] text-emerald-600">+1.2% this month</p>
            </div>
            <div className="p-3.5">
              <p className="text-[9px] font-medium text-slate-400">Class rank</p>
              <p className="mt-1 text-sm font-bold text-slate-700">#{rank.rank} <span className="text-[9px] font-normal text-slate-400">of {rank.total}</span></p>
              <p className="mt-0.5 text-[8px] text-sky-600">Top 10%</p>
            </div>
            <div className="p-3.5">
              <p className="text-[9px] font-medium text-slate-400">Pending fees</p>
              <p className="mt-1 text-sm font-bold text-slate-700">{formatCurrency(balance.balance)}</p>
              <p className="mt-0.5 text-[8px] text-amber-600">{recentInvoices.filter((entry) => entry.paidAmount < entry.amount).length} invoice(s) open</p>
            </div>
            <div className="p-3.5">
              <p className="text-[9px] font-medium text-slate-400">Homework</p>
              <p className="mt-1 text-sm font-bold text-slate-700">{pendingHomework.length} tasks</p>
              <p className="mt-0.5 text-[8px] text-slate-400">Next due {formatDate(pendingHomework[0]?.dueDate ?? "", "short")}</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard label="Latest result" value={result ? `${result.percentage}%` : "—"} icon={ClipboardCheck} tone="sky" subtitle={result?.grade.grade ?? "Awaiting"} />
          <MetricCard label="Attendance" value={`${attendance.percentage}%`} icon={CalendarCheck2} tone="emerald" subtitle={`${attendance.absent} absences`} />
          <MetricCard label="Outstanding" value={formatCurrency(balance.balance, true)} icon={ReceiptText} tone="amber" subtitle="Across all invoices" />
          <MetricCard label="Next exam" value={upcoming[0] ? formatDate(upcoming[0].startDate, "short") : "—"} icon={ClipboardList} tone="violet" subtitle={upcoming[0]?.name ?? "No exams scheduled"} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Academic progress" description={result ? `${result.exam.name} · Term 1` : "Latest published result"} />
            <Link href="/exams" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">Open report card</Link>
          </div>
          <div className="grid gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-2">
            {(result?.exam.subjects ?? []).map((subject) => {
              const obtained = result?.result.marks[subject.name] ?? 0;
              const pct = percentage(obtained, subject.maxMarks);
              return (
                <div key={subject.name}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="text-[11px] font-semibold text-slate-600">{subject.name}</p>
                    <span className="text-[10px] font-bold text-slate-700">{obtained}<span className="font-normal text-slate-400">/{subject.maxMarks}</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={pct} size="sm" barClassName={subjectTone(pct)} />
                    <span className="w-6 shrink-0 text-right text-[9px] font-semibold text-slate-400">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Attendance" description="This academic term" />
            <Link href="/attendance" className="text-[10px] font-semibold text-sky-600">Details</Link>
          </div>
          <div className="px-5 py-4">
            <AttendanceDonut present={attendance.present} absent={attendance.absent} late={attendance.late} leave={attendance.leave} size="sm" />
          </div>
          <div className="mx-5 mb-4 rounded-xl bg-slate-50 p-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Most recent</p>
            {attendance.records.slice(0, 2).map((record) => (
              <div key={record.id} className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 first:border-0 first:pt-0">
                <p className="text-[10px] font-medium text-slate-600">{formatDate(record.date, "medium")}</p>
                <Badge tone={record.status === "present" ? "success" : record.status === "late" ? "warning" : "danger"} dot className="capitalize">{record.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Fee summary" description="Term 2 · Payable online" />
            <Link href="/fees" className="text-[10px] font-semibold text-sky-600">All invoices</Link>
          </div>
          <div className="px-5 py-4">
            <div className="rounded-xl bg-gradient-to-br from-[#0B1B3A] to-[#153b65] p-3.5 text-white">
              <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-400">Amount outstanding</p>
              <p className="mt-1 font-display text-2xl font-extrabold tracking-tight">{formatCurrency(balance.balance)}</p>
              <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400">
                <span>{recentInvoices.filter((entry) => entry.paidAmount < entry.amount).length} open invoice(s)</span>
                <span>Total billed {formatCurrency(balance.billed)}</span>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {recentInvoices.filter((entry) => entry.paidAmount < entry.amount).slice(0, 2).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-2.5 py-2">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-700">{invoice.title}</p>
                    <p className="mt-0.5 text-[8px] text-slate-400">Due {formatDate(invoice.dueDate, "short")}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">{formatCurrency(invoice.amount - invoice.paidAmount)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mx-4 mb-4 grid grid-cols-2 gap-2">
            <Link href="/fees" className={buttonStyles({ variant: "primary", size: "sm", className: "w-full" })}>Pay fees</Link>
            <Link href="/fees?tab=invoices" className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}><Download size={12} /> Receipts</Link>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Upcoming exams" description="Mark these dates" />
            <Link href="/exams" className="text-[10px] font-semibold text-sky-600">Schedule</Link>
          </div>
          <div className="px-4 py-3">
            {upcoming.map((exam) => (
              <div key={exam.id} className="mb-2.5 flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-violet-50 text-violet-700">
                  <span className="text-[7px] font-bold uppercase">{formatDate(exam.startDate, "short").slice(0, 3)}</span>
                  <span className="font-display text-sm font-extrabold leading-none">{new Date(`${exam.startDate}T00:00:00`).getDate()}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-slate-700">{exam.name}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">{exam.subjects.length} subjects · {formatDate(exam.startDate, "short")}</p>
                </div>
              </div>
            ))}
            <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3">
              <p className="flex items-center gap-1.5 text-[9px] font-bold text-sky-800"><BookOpenCheck size={11} /> Revision guides are ready</p>
              <Link href="/homework" className="mt-1 flex items-center gap-1 text-[9px] font-medium text-sky-600">Open study materials <ArrowRight size={10} /></Link>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Messages" description="From your child's teachers" />
            <Link href="/messages" className="text-[10px] font-semibold text-sky-600">Inbox</Link>
          </div>
          <div className="px-4 py-3">
            {teacherConversation && (
              <Link href="/messages" className="block rounded-xl border border-slate-100 p-3 transition hover:border-sky-200 hover:bg-sky-50/30">
                <div className="flex items-center gap-2.5">
                  <Avatar name={teacherConversation.contactName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-[11px] font-bold text-slate-700">{teacherConversation.contactName}</p>
                      {teacherConversation.unread > 0 && <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />}
                    </div>
                    <p className="truncate text-[9px] text-slate-400">{teacherConversation.contactRole}</p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-slate-500">
                  {teacherConversation.messages[teacherConversation.messages.length - 1]?.text}
                </p>
                <p className="mt-1.5 text-[8px] text-slate-400">{teacherConversation.messages[teacherConversation.messages.length - 1]?.timestamp}</p>
              </Link>
            )}
            <div className="mt-3 rounded-xl bg-slate-50 p-3">
              <p className="text-[9px] font-bold text-slate-600">Upcoming homework</p>
              {homework.slice(0, 2).map((entry) => (
                <div key={entry.id} className="mt-1.5 flex items-center justify-between gap-2 text-[9px]">
                  <span className="truncate text-slate-500">{entry.title}</span>
                  <span className="shrink-0 font-semibold text-amber-600">{formatDate(entry.dueDate, "short")}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mx-4 mb-4 grid grid-cols-2 gap-2">
            <Link href="/messages" className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}><Mail size={12} /> Message</Link>
            <Link href="/attendance" className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}><CalendarCheck2 size={12} /> Attendance</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
