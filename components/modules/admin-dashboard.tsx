"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  GraduationCap,
  Megaphone,
  Plus,
  School,
  Settings2,
  TrendingUp,
  UserPlus,
  Users,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import {
  getAttendanceSummary,
  getClassDistribution,
  getFinanceSummary,
  getMonthlyFeeData,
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
import { EnrollmentChart } from "@/components/charts/enrollment-chart";
import { FeeCollectionChart } from "@/components/charts/fee-chart";
import { AttendanceDonut } from "@/components/charts/attendance-donut";

const activityStyles = {
  fee: { icon: CircleDollarSign, className: "bg-emerald-50 text-emerald-600" },
  student: { icon: UserPlus, className: "bg-sky-50 text-sky-600" },
  attendance: { icon: CalendarCheck2, className: "bg-amber-50 text-amber-600" },
  exam: { icon: ClipboardList, className: "bg-violet-50 text-violet-600" },
  teacher: { icon: Users, className: "bg-indigo-50 text-indigo-600" },
  announcement: { icon: Megaphone, className: "bg-rose-50 text-rose-600" },
};

const quickActions = [
  { label: "Add student", href: "/students?new=1", icon: UserPlus },
  { label: "Add teacher", href: "/teachers?new=1", icon: GraduationCap },
  { label: "Create class", href: "/classes?new=1", icon: School },
  { label: "Post announcement", href: "/announcements?new=1", icon: Megaphone },
];

export function AdminDashboard() {
  const router = useRouter();
  const { data, user } = useDemo();
  if (!data || !user) return null;

  const today = toISODate(new Date());
  const finance = getFinanceSummary(data.invoices);
  const attendance = getAttendanceSummary(data.attendance, today, "student");
  const teachingStaff = data.teachers.filter((teacher) => teacher.isTeaching).length;
  const totalStaff = data.teachers.length;
  const distribution = getClassDistribution(data.students, data.classes).slice(0, 7);
  const upcomingExams = getUpcomingExams(data, "admin").slice(0, 3);
  const maxClass = Math.max(...distribution.map((entry) => entry.count), 1);
  const monthlyFees = getMonthlyFeeData(data.invoices);
  const todayScheduledClasses = data.timetable.filter(
    (slot) => slot.day === new Date().toLocaleDateString("en-US", { weekday: "long" }) && slot.period <= 3,
  );
  const busesActive = data.routes.filter((route) => route.status === "Active").length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · ${data.settings.currentSession} academic year`}
        title={
          <span>
            {getGreeting()}, {user.name.split(" ")[0]}
            <span className="ml-2 inline-block align-middle text-2xl">👋</span>
          </span>
        }
        description="Here's a clear view of your school today — academics, attendance, finance and everything in between."
        actions={
          <>
            <Link href="/reports" className={buttonStyles({ variant: "secondary", size: "md" })}>
              <TrendingUp size={15} />
              <span className="hidden sm:inline">School report</span>
              <span className="sm:hidden">Reports</span>
            </Link>
            <Link href="/students?new=1" className={buttonStyles({ variant: "primary", size: "md" })}>
              <Plus size={15} />
              Add student
            </Link>
          </>
        }
      />

      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white p-2 shadow-card">
        <span className="hidden shrink-0 items-center gap-1.5 px-2 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 sm:flex">
          <Plus size={12} />
          Quick actions
        </span>
        <div className="hidden h-5 w-px shrink-0 bg-slate-200 sm:block" />
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-sky-50 hover:text-sky-700"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <Icon size={13} />
              </span>
              {action.label}
            </Link>
          );
        })}
        <Link
          href="/exams?new=1"
          className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold text-sky-600 transition hover:bg-sky-50 lg:flex"
        >
          Schedule exam <ArrowRight size={12} />
        </Link>
      </div>

      <div className="stagger grid grid-cols-2 gap-3.5 lg:grid-cols-3 2xl:grid-cols-6">
        <MetricCard
          label="Total students"
          value={data.students.length}
          icon={GraduationCap}
          trend={8.6}
          trendLabel="+18 this academic year"
          tone="sky"
          sparkline={[222, 231, 236, 238, 247, 251, 257, 264, 269, 276]}
          onClick={() => router.push("/students")}
        />
        <MetricCard
          label="Teachers & staff"
          value={totalStaff}
          icon={Users}
          trend={2.6}
          trendLabel={`${teachingStaff} teaching · ${totalStaff - teachingStaff} staff`}
          tone="violet"
          sparkline={[31, 32, 33, 34, 36, 37, 37, 39, 40]}
          onClick={() => router.push("/teachers")}
        />
        <MetricCard
          label="Total classes"
          value={data.classes.length}
          icon={School}
          trendLabel="4 stages · 15 sections"
          tone="emerald"
          sparkline={[12, 12, 13, 13, 14, 14, 15, 15, 15]}
          onClick={() => router.push("/classes")}
        />
        <MetricCard
          label="Revenue collected"
          value={formatCurrency(finance.collected, true)}
          icon={WalletCards}
          trend={9.2}
          trendLabel={`${finance.collectionRate}% of billed fees`}
          tone="navy"
          sparkline={[40, 55, 48, 68, 61, 79, 74, 88, 92]}
          onClick={() => router.push("/fees")}
        />
        <MetricCard
          label="Pending fees"
          value={formatCurrency(finance.pending, true)}
          icon={CircleDollarSign}
          trend={-3.1}
          trendLabel={`${formatCurrency(finance.overdue, true)} overdue`}
          tone="amber"
          onClick={() => router.push("/fees?status=Unpaid")}
        />
        <MetricCard
          label="Attendance today"
          value={`${attendance.percentage}%`}
          icon={CalendarCheck2}
          trend={1.4}
          trendLabel={`${attendance.present + attendance.late} of ${attendance.total} present`}
          tone="rose"
          sparkline={[89, 92, 91, 94, 93, 96, 92, 95, 94]}
          onClick={() => router.push("/attendance")}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <SectionHeading
              title="Student enrollment"
              description="Total enrollment and admissions over the last 9 months"
              action={
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" /> Total students
                  </span>
                  <Badge tone="success" className="gap-1">
                    <ArrowUpRight size={10} /> 8.6%
                  </Badge>
                </div>
              }
            />
            <Link href="/students" className="mt-1 text-[11px] font-semibold text-sky-600 hover:text-sky-700">
              View roster
            </Link>
          </div>
          <div className="px-2 pb-2 pt-2 sm:px-4">
            <EnrollmentChart total={data.students.length} />
          </div>
          <div className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50/80 px-3.5 py-2.5">
            <p className="text-[10px] text-slate-400">
              <span className="font-bold text-slate-700">{data.students.length}</span> enrolled students ·{" "}
              <span className="font-semibold text-emerald-600">+18</span> this academic year
            </p>
            <p className="text-[10px] text-slate-400">
              Retention rate <span className="font-semibold text-slate-600">96.4%</span>
            </p>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading
              title="Attendance today"
              description={new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            />
            <Badge tone={attendance.percentage >= 90 ? "success" : "warning"} dot>
              {attendance.percentage >= 90 ? "On track" : "Needs review"}
            </Badge>
          </div>
          <div className="px-5 pb-2 pt-5">
            <AttendanceDonut
              present={attendance.present}
              late={attendance.late}
              leave={attendance.leave}
              absent={attendance.absent}
            />
          </div>
          <div className="mx-5 mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 py-3">
            <div className="rounded-lg bg-emerald-50/60 px-2.5 py-2">
              <p className="text-[9px] font-medium text-emerald-700/70">Present</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-700">{attendance.present + attendance.late}</p>
            </div>
            <div className="rounded-lg bg-rose-50/60 px-2.5 py-2">
              <p className="text-[9px] font-medium text-rose-600/70">Absent or leave</p>
              <p className="mt-0.5 text-sm font-bold text-rose-700">{attendance.absent + attendance.leave}</p>
            </div>
          </div>
          <Link
            href="/attendance"
            className="mx-5 mb-5 flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:border-sky-200 hover:bg-sky-50/40 hover:text-sky-700"
          >
            Open attendance register
            <ArrowRight size={13} />
          </Link>
        </Card>

        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <SectionHeading
              title="Fee collection"
              description="Collected payments compared with monthly targets"
            />
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                <span className="h-2 w-2 rounded-sm bg-sky-500" /> Collected
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                <span className="h-2 w-2 rounded-sm bg-slate-200" /> Target
              </span>
            </div>
          </div>
          <div className="px-2 pt-3 sm:px-4">
            <FeeCollectionChart data={monthlyFees} />
          </div>
          <div className="mx-5 mb-5 mt-1 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">Collected</p>
              <p className="mt-0.5 font-display text-sm font-extrabold text-ink">{formatCurrency(finance.collected, true)}</p>
            </div>
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">Pending</p>
              <p className="mt-0.5 font-display text-sm font-extrabold text-amber-600">{formatCurrency(finance.pending, true)}</p>
            </div>
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">Overdue</p>
              <p className="mt-0.5 font-display text-sm font-extrabold text-rose-600">{formatCurrency(finance.overdue, true)}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Class distribution" description="Students by class section" />
            <Link href="/classes" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">
              All classes
            </Link>
          </div>
          <div className="space-y-3 px-5 py-5">
            {distribution.slice(0, 6).map((entry) => (
              <div key={entry.id}>
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="truncate text-[11px] font-medium text-slate-600">{entry.name}</span>
                  <span className="text-[10px] font-semibold text-slate-400">{entry.count} students</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${(entry.count / maxClass) * 100}%`, backgroundColor: entry.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mx-5 mb-5 flex items-center justify-between rounded-xl bg-navy-50/60 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy-950 text-white">
                <School size={12} />
              </span>
              <div>
                <p className="text-[9px] text-slate-400">Average class size</p>
                <p className="text-[11px] font-bold text-ink">{Math.round(data.students.length / data.classes.length)} students</p>
              </div>
            </div>
            <span className="text-[9px] font-semibold text-emerald-600">Healthy</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5">
            <SectionHeading title="Recent school activity" description="Live across academics, finance and operations" />
            <Badge tone="success" dot>
              Live
            </Badge>
          </div>
          <div className="mt-2 divide-y divide-slate-100 px-5">
            {data.activities.slice(0, 5).map((activity) => {
              const style = activityStyles[activity.type] ?? activityStyles.student;
              const Icon = style.icon;
              return (
                <div key={activity.id} className="flex items-start gap-3 py-3">
                  <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", style.className)}>
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-700">{activity.title}</p>
                    <p className="mt-0.5 truncate text-[10.5px] text-slate-400">{activity.detail}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[9px] font-medium text-slate-400">{activity.time}</p>
                    <p className="mt-0.5 text-[9px] text-slate-300">{activity.actor}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/reports" className="mx-5 mb-4 mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-100 py-2 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
            Open activity reports <ArrowRight size={11} />
          </Link>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Upcoming examinations" description="Next on the academic calendar" />
            <Link href="/exams" className="text-[11px] font-semibold text-sky-600 hover:text-sky-700">
              View all
            </Link>
          </div>
          <div className="space-y-2.5 px-4 py-4">
            {upcomingExams.map((exam) => {
              const date = new Date(`${exam.startDate}T00:00:00`);
              return (
                <Link
                  key={exam.id}
                  href="/exams"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5 transition hover:border-sky-200 hover:bg-sky-50/30"
                >
                  <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <span className="text-[8px] font-bold uppercase">{date.toLocaleDateString("en-US", { month: "short" })}</span>
                    <span className="font-display text-base font-extrabold leading-none">{date.getDate()}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-slate-700">{exam.name}</p>
                    <p className="mt-0.5 text-[9px] text-slate-400">
                      {exam.classIds.length} classes · Starts {formatDate(exam.startDate, "short")}
                    </p>
                  </div>
                  <ArrowRight size={12} className="shrink-0 text-slate-300" />
                </Link>
              );
            })}
          </div>
          <div className="mx-4 mb-4 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
            <div className="flex items-start gap-2">
              <BellRing size={14} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-[10px] font-bold text-amber-800">Exam preparation week</p>
                <p className="mt-0.5 text-[9px] leading-relaxed text-amber-700/70">
                  Revision guides are now available in the Homework & Resources module.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3.5 shadow-card sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {busesActive} transport routes active
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpenCheck size={12} className="text-slate-400" />
            {data.books.reduce((sum, book) => sum + book.copiesAvailable, 0)} library books available
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={12} className="text-slate-400" />
            {todayScheduledClasses.length} classes in the current block
          </span>
        </div>
        <p className="text-[9px] text-slate-300">Last synced just now</p>
      </div>
    </div>
  );
}
