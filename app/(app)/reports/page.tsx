"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpRight,
  Award,
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  GraduationCap,
  LineChart,
  PieChart,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Exam } from "@/lib/types";
import {
  downloadCsv,
  getFinanceSummary,
  getResultPercentage,
  getStudentAttendance,
  getMonthlyFeeData,
} from "@/lib/analytics";
import { classLabel, cn, formatCurrency, formatDate, percentage, toISODate } from "@/lib/utils";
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
import { Select } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { FeeCollectionChart } from "@/components/charts/fee-chart";

const STAGES = ["Early Years", "Primary", "Middle School", "Senior School"] as const;

function rangeStart(range: string) {
  const date = new Date();
  if (range === "month") date.setDate(date.getDate() - 30);
  else if (range === "year") date.setFullYear(date.getFullYear() - 1);
  else date.setDate(date.getDate() - 90);
  return toISODate(date);
}

export default function ReportsPage() {
  const { data, user, showToast } = useDemo();
  const [tab, setTab] = useState("overview");
  const [range, setRange] = useState("term");
  const [examId, setExamId] = useState("");

  const start = rangeStart(range);

  const attendanceByClass = useMemo(() => {
    if (!data) return [];
    return data.classes.map((schoolClass) => {
      const students = data.students.filter((student) => student.classId === schoolClass.id);
      const studentIds = new Set(students.map((student) => student.id));
      const records = data.attendance.filter(
        (record) => record.entityType === "student" && studentIds.has(record.entityId) && record.date >= start,
      );
      const present = records.filter((record) => record.status === "present" || record.status === "late").length;
      return {
        schoolClass,
        students: students.length,
        records: records.length,
        present,
        absent: records.filter((record) => record.status === "absent").length,
        late: records.filter((record) => record.status === "late").length,
        rate: percentage(present, records.length),
      };
    });
  }, [data, start]);

  const financeByClass = useMemo(() => {
    if (!data) return [];
    return data.classes.map((schoolClass) => {
      const students = new Set(data.students.filter((student) => student.classId === schoolClass.id).map((student) => student.id));
      const invoices = data.invoices.filter((invoice) => students.has(invoice.studentId));
      const summary = getFinanceSummary(invoices);
      return { schoolClass, total: invoices.length, ...summary };
    });
  }, [data]);

  const publishedExams = useMemo(
    () => (data ? data.exams.filter((exam) => exam.published && data.results.some((result) => result.examId === exam.id)).sort((a, b) => b.endDate.localeCompare(a.endDate)) : []),
    [data],
  );
  const selectedExam = data?.exams.find((exam) => exam.id === examId) ?? publishedExams[0];

  const examResults = useMemo(() => {
    if (!data || !selectedExam) return [];
    return data.results
      .filter((result) => result.examId === selectedExam.id)
      .map((result) => {
        const student = data.students.find((entry) => entry.id === result.studentId);
        return student ? { student, result, summary: getResultPercentage(selectedExam, result) } : null;
      })
      .filter((entry): entry is NonNullable<typeof entry> => !!entry)
      .sort((a, b) => b.summary.percentage - a.summary.percentage);
  }, [data, selectedExam]);

  if (!data || !user) return null;

  const totalStudents = data.students.filter((student) => student.status === "Active").length;
  const overallAttendanceRecords = data.attendance.filter((record) => record.entityType === "student" && record.date >= start);
  const overallPresent = overallAttendanceRecords.filter((record) => record.status === "present" || record.status === "late").length;
  const overallAttendance = percentage(overallPresent, overallAttendanceRecords.length);
  const finance = getFinanceSummary(data.invoices);
  const averageScore = examResults.length ? Math.round((examResults.reduce((sum, entry) => sum + entry.summary.percentage, 0) / examResults.length) * 10) / 10 : 0;
  const atRisk = data.students
    .map((student) => ({ student, attendance: getStudentAttendance(data.attendance, student.id, start) }))
    .filter((entry) => entry.attendance.total >= 3 && entry.attendance.percentage < 85)
    .sort((a, b) => a.attendance.percentage - b.attendance.percentage);
  const topStudents = examResults.slice(0, 6);
  const monthly = getMonthlyFeeData(data.invoices);
  const gradeCounts = data.settings.gradingScale.map((scale) => ({
    ...scale,
    count: examResults.filter((entry) => entry.summary.grade.grade === scale.grade).length,
  }));

  const stageRows = STAGES.map((stage) => {
    const classIds = data.classes.filter((schoolClass) => schoolClass.stage === stage).map((schoolClass) => schoolClass.id);
    return {
      stage,
      classes: classIds.length,
      students: data.students.filter((student) => classIds.includes(student.classId)).length,
    };
  });

  function exportStudents() {
    downloadCsv("bright-future-students.csv", data!.students.map((student) => ({
      "Admission no": student.admissionNo,
      Name: `${student.firstName} ${student.lastName}`,
      Class: classLabel(data!.classes, student.classId),
      Roll: student.rollNo,
      Gender: student.gender,
      Guardian: student.guardian.name,
      "Guardian phone": student.guardian.phone,
      "Guardian email": student.guardian.email,
      Status: student.status,
    })));
    showToast("Student roster exported.");
  }

  function exportAttendance() {
    downloadCsv("bright-future-attendance.csv", attendanceByClass.map((row) => ({
      Class: `${row.schoolClass.name} – ${row.schoolClass.section}`,
      Stage: row.schoolClass.stage,
      Enrolled: row.students,
      "Records marked": row.records,
      Present: row.present,
      Late: row.late,
      Absent: row.absent,
      "Attendance %": row.rate,
    })));
    showToast("Attendance report exported.");
  }

  function exportFinance() {
    downloadCsv("bright-future-finance.csv", financeByClass.map((row) => ({
      Class: `${row.schoolClass.name} – ${row.schoolClass.section}`,
      Invoices: row.total,
      Billed: row.billed,
      Collected: row.collected,
      Outstanding: row.pending,
      "Collection %": row.collectionRate,
    })));
    showToast("Finance report exported.");
  }

  function exportResults() {
    if (!selectedExam) return;
    downloadCsv(`bright-future-results-${selectedExam.id}.csv`, examResults.map((entry) => ({
      Exam: selectedExam.name,
      Student: `${entry.student.firstName} ${entry.student.lastName}`,
      "Admission no": entry.student.admissionNo,
      Class: classLabel(data!.classes, entry.student.classId),
      Obtained: entry.summary.obtained,
      Maximum: entry.summary.maximum,
      "Percentage %": entry.summary.percentage,
      Grade: entry.summary.grade.grade,
    })));
    showToast("Academic results exported.");
  }

  function exportStaff() {
    downloadCsv("bright-future-staff.csv", data!.teachers.map((teacher) => ({
      "Employee no": teacher.employeeNo,
      Name: `${teacher.firstName} ${teacher.lastName}`,
      Designation: teacher.designation,
      Department: teacher.department,
      Email: teacher.email,
      Phone: teacher.phone,
      Type: teacher.employmentType,
      Status: teacher.status,
    })));
    showToast("Staff directory exported.");
  }

  const exportButtons = [
    { label: "Student roster", detail: `${data.students.length} records`, icon: GraduationCap, onClick: exportStudents },
    { label: "Attendance", detail: `Last ${range === "month" ? "30" : range === "year" ? "365" : "90"} days`, icon: CalendarRange, onClick: exportAttendance },
    { label: "Fee collection", detail: `${data.invoices.length} invoices`, icon: WalletCards, onClick: exportFinance },
    { label: "Exam results", detail: selectedExam?.name ?? "No exam selected", icon: Award, onClick: exportResults },
    { label: "Staff directory", detail: `${data.teachers.length} employees`, icon: Users, onClick: exportStaff },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insights & reporting"
        title="Reports"
        description="Board-ready summaries of enrolment, attendance, finance and academic outcomes."
        actions={
          <>
            <Select value={range} onChange={(event) => setRange(event.target.value)} className="h-10 w-auto text-[11px]">
              <option value="month">Last 30 days</option>
              <option value="term">This term (90 days)</option>
              <option value="year">Full year</option>
            </Select>
            <Button leftIcon={<Download size={15} />} onClick={exportStudents}>Export roster</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Users size={17} /></span>
            <Badge tone="success" className="gap-0.5"><ArrowUpRight size={10} /> live</Badge>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{totalStudents}</p>
          <p className="mt-1 text-[10px] text-slate-400">Active students</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Activity size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">{overallAttendanceRecords.length.toLocaleString()} marks</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{overallAttendance}%</p>
          <p className="mt-1 text-[10px] text-slate-400">Overall attendance</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><WalletCards size={17} /></span>
            <span className="text-[9px] font-bold text-amber-600">{finance.pending > 0 ? formatCurrency(finance.pending, true) + " due" : "settled"}</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{finance.collectionRate}%</p>
          <p className="mt-1 text-[10px] text-slate-400">Fee collection rate</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Award size={17} /></span>
            <span className="text-[9px] font-bold text-violet-600">{examResults.length} results</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{averageScore || "—"}{averageScore ? "%" : ""}</p>
          <p className="mt-1 text-[10px] text-slate-400">Average exam score</p>
        </Card>
      </div>

      <Tabs
        items={[
          { id: "overview", label: "Overview", icon: <PieChart size={14} /> },
          { id: "attendance", label: "Attendance", icon: <CalendarRange size={14} /> },
          { id: "finance", label: "Finance", icon: <WalletCards size={14} /> },
          { id: "academics", label: "Academics", icon: <BarChart3 size={14} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "overview" && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <SectionHeading title="Enrolment by stage" description={`${data.classes.length} class sections`} />
              <div className="mt-4 space-y-3">
                {stageRows.map((row) => (
                  <div key={row.stage}>
                    <div className="mb-1 flex items-center justify-between text-[9.5px]">
                      <span className="text-slate-500">{row.stage}</span>
                      <span className="font-bold text-slate-600">{row.students} <span className="font-normal text-slate-400">· {row.classes} classes</span></span>
                    </div>
                    <Progress value={percentage(row.students, totalStudents)} size="sm" barClassName="bg-sky-500" />
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Youngest to oldest</p>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-500">Early Years through Senior School, with an average of {Math.round(totalStudents / Math.max(1, data.classes.length))} students per section.</p>
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-start justify-between">
                <SectionHeading title="Attendance health" description="Across selected period" />
                <Badge tone={overallAttendance >= 92 ? "success" : "warning"}>{overallAttendance}%</Badge>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(from -90deg, #10b981 0 ${overallAttendance}%, #e2e8f0 ${overallAttendance}% 100%)` }}>
                  <span className="absolute inset-[7px] rounded-full bg-white" />
                  <div className="relative text-center">
                    <p className="font-display text-lg font-extrabold leading-none text-ink">{overallAttendance}%</p>
                    <p className="text-[7px] text-slate-400">present</p>
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 text-[9.5px]">
                  {[
                    { label: "Present", value: overallAttendanceRecords.filter((record) => record.status === "present").length, color: "bg-emerald-500" },
                    { label: "Late", value: overallAttendanceRecords.filter((record) => record.status === "late").length, color: "bg-amber-400" },
                    { label: "Leave", value: overallAttendanceRecords.filter((record) => record.status === "leave").length, color: "bg-sky-500" },
                    { label: "Absent", value: overallAttendanceRecords.filter((record) => record.status === "absent").length, color: "bg-rose-500" },
                  ].map((entry) => (
                    <div key={entry.label} className="flex items-center gap-1.5">
                      <span className={cn("h-1.5 w-1.5 rounded-full", entry.color)} />
                      <span className="flex-1 text-slate-500">{entry.label}</span>
                      <span className="font-bold text-slate-600">{percentage(entry.value, overallAttendanceRecords.length)}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-amber-50/70 p-3">
                <p className="text-[8.5px] font-bold text-amber-800">{atRisk.length} students below 85% attendance</p>
                <p className="mt-0.5 text-[8.5px] leading-relaxed text-amber-700/70">Follow up with class teachers and guardians before the term closes.</p>
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading title="Finance snapshot" description="Current billing cycle" />
              <div className="mt-4 space-y-3">
                {[
                  { label: "Billed", value: formatCurrency(finance.billed, true), tone: "text-slate-700" },
                  { label: "Collected", value: formatCurrency(finance.collected, true), tone: "text-emerald-600" },
                  { label: "Outstanding", value: formatCurrency(finance.pending, true), tone: "text-amber-600" },
                  { label: "Overdue", value: formatCurrency(finance.overdue, true), tone: "text-rose-600" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                    <span className="text-[10px] text-slate-400">{row.label}</span>
                    <span className={cn("text-[12px] font-extrabold", row.tone)}>{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[9px]"><span className="text-slate-400">Collection rate</span><span className="font-bold text-emerald-600">{finance.collectionRate}%</span></div>
                <Progress value={finance.collectionRate} size="sm" barClassName="bg-emerald-500" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[9px] text-slate-400"><CheckCircle2 size={10} className="text-emerald-500" /> {finance.paidInvoices} invoices settled in full</div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="overflow-hidden xl:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <SectionHeading title="Class performance board" description="Enrolment, attendance and fee collection by class" />
                <Badge tone="sky">Live</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      {["Class", "Teacher", "Students", "Attendance", "Fee collection", "Occupancy"].map((header) => (
                        <th key={header} className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.classes.map((schoolClass) => {
                      const teacher = data.teachers.find((entry) => entry.id === schoolClass.classTeacherId);
                      const count = data.students.filter((student) => student.classId === schoolClass.id).length;
                      const attendance = attendanceByClass.find((row) => row.schoolClass.id === schoolClass.id);
                      const financeRow = financeByClass.find((row) => row.schoolClass.id === schoolClass.id);
                      return (
                        <tr key={schoolClass.id} className="transition hover:bg-sky-50/30">
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className="h-6 w-1 rounded-full" style={{ backgroundColor: schoolClass.color }} />
                              <div>
                                <p className="text-[10.5px] font-bold text-slate-700">{schoolClass.name} {schoolClass.section}</p>
                                <p className="text-[8px] text-slate-400">{schoolClass.stage}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-[9.5px] text-slate-500">{teacher ? `${teacher.firstName} ${teacher.lastName}` : "—"}</td>
                          <td className="px-4 py-2.5 text-[10px] font-semibold text-slate-600">{count}</td>
                          <td className="px-4 py-2.5">
                            <span className={cn("rounded-md px-1.5 py-0.5 text-[9px] font-bold", (attendance?.rate ?? 0) >= 92 ? "bg-emerald-50 text-emerald-700" : (attendance?.rate ?? 0) >= 85 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700")}>{attendance?.rate ?? 0}%</span>
                          </td>
                          <td className="px-4 py-2.5 text-[10px] font-semibold text-slate-600">{financeRow?.collectionRate ?? 0}%</td>
                          <td className="px-4 py-2.5">
                            <div className="flex w-24 items-center gap-1.5">
                              <Progress value={percentage(count, schoolClass.capacity)} size="sm" barClassName={count >= schoolClass.capacity ? "bg-amber-400" : "bg-sky-500"} />
                              <span className="text-[8px] text-slate-400">{count}/{schoolClass.capacity}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading title="Export centre" description="Download board-ready CSV files" />
              <div className="mt-3 space-y-2">
                {exportButtons.map((button) => {
                  const Icon = button.icon;
                  return (
                    <button
                      key={button.label}
                      type="button"
                      onClick={button.onClick}
                      className="flex w-full items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2 text-left transition hover:border-sky-200 hover:bg-sky-50/40"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-500"><Icon size={13} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-slate-700">{button.label}</p>
                        <p className="truncate text-[8px] text-slate-400">{button.detail}</p>
                      </div>
                      <ArrowDownToLine size={12} className="text-slate-300" />
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <SectionHeading title="Recent activity" description="Latest changes across the school" />
              <div className="mt-3 divide-y divide-slate-50">
                {data.activities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-500"><Activity size={11} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold text-slate-700">{activity.title}</p>
                      <p className="truncate text-[8.5px] text-slate-400">{activity.detail}</p>
                    </div>
                    <span className="shrink-0 text-[8px] text-slate-300">{activity.time}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Follow-up list" description="Students below 85% attendance" />
              {atRisk.length === 0 ? (
                <div className="mt-4 rounded-xl bg-emerald-50/60 p-4 text-center">
                  <p className="text-[10px] font-bold text-emerald-800">Every student is above 85%</p>
                  <p className="mt-0.5 text-[8.5px] text-emerald-700/60">Attendance is healthy across the school.</p>
                </div>
              ) : (
                <div className="mt-3 space-y-1.5">
                  {atRisk.slice(0, 6).map(({ student, attendance }) => (
                    <div key={student.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-2.5 py-1.5">
                      <Avatar name={`${student.firstName} ${student.lastName}`} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[9.5px] font-semibold text-slate-600">{student.firstName} {student.lastName}</p>
                        <p className="text-[8px] text-slate-400">{classLabel(data.classes, student.classId)}</p>
                      </div>
                      <Badge tone={attendance.percentage < 75 ? "danger" : "warning"} className="text-[8px]">{attendance.percentage}%</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {tab === "attendance" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Records marked", value: overallAttendanceRecords.length.toLocaleString(), tone: "text-ink" },
              { label: "Present & late", value: overallPresent.toLocaleString(), tone: "text-emerald-600" },
              { label: "Absences", value: overallAttendanceRecords.filter((record) => record.status === "absent").length, tone: "text-rose-600" },
              { label: "Attendance rate", value: `${overallAttendance}%`, tone: "text-sky-600" },
            ].map((stat) => (
              <Card key={stat.label} className="p-4">
                <p className="text-[9px] text-slate-400">{stat.label}</p>
                <p className={cn("mt-1 font-display text-xl font-extrabold", stat.tone)}>{stat.value}</p>
              </Card>
            ))}
          </div>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Attendance by class" description={`${formatDate(start, "medium")} – ${formatDate(toISODate(new Date()), "medium")}`} />
              <Button variant="secondary" size="sm" leftIcon={<Download size={13} />} onClick={exportAttendance}>Export CSV</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    {["Class", "Enrolled", "Marks", "Present", "Late", "Absent", "Rate"].map((header) => (
                      <th key={header} className="px-5 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendanceByClass.map((row) => (
                    <tr key={row.schoolClass.id} className="transition hover:bg-sky-50/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.schoolClass.color }} />
                          <p className="text-[10.5px] font-semibold text-slate-700">{row.schoolClass.name} {row.schoolClass.section}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[10px] text-slate-600">{row.students}</td>
                      <td className="px-5 py-3 text-[10px] text-slate-500">{row.records}</td>
                      <td className="px-5 py-3 text-[10px] font-medium text-emerald-600">{row.present}</td>
                      <td className="px-5 py-3 text-[10px] text-amber-600">{row.late}</td>
                      <td className="px-5 py-3 text-[10px] text-rose-500">{row.absent}</td>
                      <td className="px-5 py-3">
                        <div className="flex w-32 items-center gap-2">
                          <Progress value={row.rate} size="sm" barClassName={row.rate >= 92 ? "bg-emerald-500" : row.rate >= 85 ? "bg-amber-400" : "bg-rose-400"} />
                          <span className="text-[9px] font-bold text-slate-600">{row.rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <SectionHeading title="Students needing follow-up" description="Below 85% attendance in the selected period" />
              <Badge tone={atRisk.length ? "warning" : "success"}>{atRisk.length} students</Badge>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {atRisk.slice(0, 9).map(({ student, attendance }) => (
                <div key={student.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2">
                  <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold text-slate-700">{student.firstName} {student.lastName}</p>
                    <p className="text-[8.5px] text-slate-400">{classLabel(data.classes, student.classId)} · {attendance.present + attendance.late} present</p>
                  </div>
                  <Badge tone={attendance.percentage < 75 ? "danger" : "warning"}>{attendance.percentage}%</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "finance" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Total billed", value: formatCurrency(finance.billed), tone: "text-ink" },
              { label: "Collected", value: formatCurrency(finance.collected), tone: "text-emerald-600" },
              { label: "Outstanding", value: formatCurrency(finance.pending), tone: "text-amber-600" },
              { label: "Overdue", value: formatCurrency(finance.overdue), tone: "text-rose-600" },
            ].map((stat) => (
              <Card key={stat.label} className="p-4">
                <p className="text-[9px] text-slate-400">{stat.label}</p>
                <p className={cn("mt-1 font-display text-lg font-extrabold", stat.tone)}>{stat.value}</p>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="flex items-center justify-between px-5 pt-5">
                <SectionHeading title="Collection performance" description="Collected against monthly targets" />
                <Badge tone="success">{finance.collectionRate}% collected</Badge>
              </div>
              <div className="px-2 pt-2 sm:px-4"><FeeCollectionChart data={monthly} /></div>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Invoice health" description="School-wide billing" />
              <div className="mt-4 space-y-3">
                {[
                  { label: "Paid in full", count: finance.paidInvoices, total: data.invoices.length, color: "bg-emerald-500" },
                  { label: "Partially paid", count: finance.partialInvoices, total: data.invoices.length, color: "bg-amber-400" },
                  { label: "Unpaid", count: finance.unpaidInvoices, total: data.invoices.length, color: "bg-rose-500" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between text-[9.5px]"><span className="text-slate-500">{row.label}</span><span className="font-bold text-slate-600">{row.count}</span></div>
                    <Progress value={percentage(row.count, row.total)} size="sm" barClassName={row.color} />
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Average invoice</p>
                <p className="mt-1 font-display text-lg font-extrabold text-ink">{formatCurrency(finance.billed / Math.max(1, data.invoices.length))}</p>
                <p className="text-[8px] text-slate-400">across {data.invoices.length} invoices</p>
              </div>
            </Card>
          </div>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Finance by class" description="Billed, collected and outstanding" />
              <Button variant="secondary" size="sm" leftIcon={<Download size={13} />} onClick={exportFinance}>Export CSV</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    {["Class", "Invoices", "Billed", "Collected", "Outstanding", "Collection"].map((header) => (
                      <th key={header} className="px-5 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {financeByClass.map((row) => (
                    <tr key={row.schoolClass.id} className="transition hover:bg-sky-50/30">
                      <td className="px-5 py-2.5 text-[10.5px] font-semibold text-slate-700">{row.schoolClass.name} {row.schoolClass.section}</td>
                      <td className="px-5 py-2.5 text-[10px] text-slate-500">{row.total}</td>
                      <td className="px-5 py-2.5 text-[10px] text-slate-600">{formatCurrency(row.billed)}</td>
                      <td className="px-5 py-2.5 text-[10px] font-medium text-emerald-600">{formatCurrency(row.collected)}</td>
                      <td className="px-5 py-2.5 text-[10px] font-medium text-amber-600">{formatCurrency(row.pending)}</td>
                      <td className="px-5 py-2.5">
                        <div className="flex w-28 items-center gap-2">
                          <Progress value={row.collectionRate} size="sm" barClassName="bg-emerald-500" />
                          <span className="text-[9px] font-bold text-slate-600">{row.collectionRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === "academics" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Select value={selectedExam?.id ?? ""} onChange={(event) => setExamId(event.target.value)} className="h-10 w-auto min-w-[260px] text-[11px]">
              {publishedExams.map((exam: Exam) => <option key={exam.id} value={exam.id}>{exam.name} · {exam.term}</option>)}
              {publishedExams.length === 0 && <option value="">No published exams</option>}
            </Select>
            <Button variant="secondary" size="sm" leftIcon={<Download size={13} />} onClick={exportResults} disabled={!selectedExam}>Export results</Button>
          </div>

          {!selectedExam || examResults.length === 0 ? (
            <Card><EmptyState icon={BarChart3} title="No published results yet" description="Publish an exam from the Examinations module to see academic reporting here." /></Card>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Card className="p-4"><p className="text-[9px] text-slate-400">Students assessed</p><p className="mt-1 font-display text-xl font-extrabold text-ink">{examResults.length}</p></Card>
                <Card className="p-4"><p className="text-[9px] text-slate-400">Average score</p><p className="mt-1 font-display text-xl font-extrabold text-sky-600">{averageScore}%</p></Card>
                <Card className="p-4"><p className="text-[9px] text-slate-400">Pass rate</p><p className="mt-1 font-display text-xl font-extrabold text-emerald-600">{percentage(examResults.filter((entry) => entry.summary.percentage >= 40).length, examResults.length)}%</p></Card>
                <Card className="p-4"><p className="text-[9px] text-slate-400">Highest score</p><p className="mt-1 font-display text-xl font-extrabold text-violet-600">{examResults[0]?.summary.percentage ?? 0}%</p></Card>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="p-5">
                  <SectionHeading title="Grade distribution" description={selectedExam.name} />
                  <div className="mt-4 space-y-2.5">
                    {gradeCounts.filter((entry) => entry.count > 0).map((entry) => (
                      <div key={entry.grade}>
                        <div className="mb-1 flex justify-between text-[9px]"><span className="text-slate-500">Grade {entry.grade} · {entry.remark}</span><span className="font-bold text-slate-600">{entry.count}</span></div>
                        <Progress value={percentage(entry.count, examResults.length)} size="sm" barClassName={["bg-emerald-500", "bg-emerald-400", "bg-sky-500", "bg-sky-400", "bg-amber-400", "bg-orange-400", "bg-rose-500"][data.settings.gradingScale.findIndex((scale) => scale.grade === entry.grade)] ?? "bg-slate-300"} />
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="overflow-hidden xl:col-span-2">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <SectionHeading title="Top performers" description="Highest overall percentages" />
                    <Badge tone="sky"><TrendingUp size={10} /> {selectedExam.name}</Badge>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {topStudents.map((entry, index) => (
                      <div key={entry.student.id} className="flex items-center gap-3 px-5 py-2.5">
                        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-extrabold", index === 0 ? "bg-amber-100 text-amber-700" : index === 1 ? "bg-slate-200 text-slate-600" : index === 2 ? "bg-orange-100 text-orange-700" : "bg-slate-50 text-slate-400")}>{index + 1}</span>
                        <Avatar name={`${entry.student.firstName} ${entry.student.lastName}`} size="xs" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10.5px] font-semibold text-slate-700">{entry.student.firstName} {entry.student.lastName}</p>
                          <p className="text-[8.5px] text-slate-400">{classLabel(data.classes, entry.student.classId)} · {entry.student.admissionNo}</p>
                        </div>
                        <Badge tone="success" className="hidden sm:flex">{entry.summary.grade.grade}</Badge>
                        <p className="w-12 text-right text-[11px] font-extrabold text-slate-700">{entry.summary.percentage}%</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <SectionHeading title="Class averages" description={`${selectedExam.name} · ${selectedExam.term}`} />
                  <Button variant="secondary" size="sm" leftIcon={<FileSpreadsheet size={13} />} onClick={exportResults}>Export full results</Button>
                </div>
                <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
                  {data.classes
                    .filter((schoolClass) => selectedExam.classIds.includes(schoolClass.id))
                    .map((schoolClass) => {
                      const entries = examResults.filter((entry) => entry.student.classId === schoolClass.id);
                      const average = entries.length ? Math.round((entries.reduce((sum, entry) => sum + entry.summary.percentage, 0) / entries.length) * 10) / 10 : 0;
                      return (
                        <div key={schoolClass.id} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-bold text-slate-700">{schoolClass.name} {schoolClass.section}</p>
                            <span className="text-[9px] text-slate-400">{entries.length} students</span>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <Progress value={average} size="sm" barClassName={average >= 75 ? "bg-emerald-500" : average >= 55 ? "bg-sky-500" : "bg-amber-400"} />
                            <span className="text-[10px] font-extrabold text-slate-600">{average}%</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
