"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  Filter,
  GraduationCap,
  ListChecks,
  PencilLine,
  Plus,
  Printer,
  SearchX,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Exam, ExamResult, ExamSubject, Student } from "@/lib/types";
import {
  getClassRank,
  getResultPercentage,
  getStudentAttendance,
  getUpcomingExams,
} from "@/lib/analytics";
import {
  classLabel,
  cn,
  formatDate,
  percentage,
  toISODate,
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
import { Field, Input, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { ReportCard } from "@/components/modules/report-card";

const EXAM_TYPES: Array<Exam["type"]> = ["Term", "Unit test", "Midterm", "Final"];
const SUBJECT_CATALOGUE = [
  "English", "Mathematics", "Science", "Physics", "Chemistry", "Biology",
  "Social Studies", "History", "Geography", "Computer Science", "Hindi",
  "French", "Business Studies", "Economics", "Physical Education", "Art & Design",
];

function examTone(status: Exam["status"]) {
  if (status === "Completed") return "success" as const;
  if (status === "Ongoing") return "warning" as const;
  return "sky" as const;
}

function scoreTone(value: number) {
  if (value >= 85) return "bg-emerald-500";
  if (value >= 70) return "bg-sky-500";
  if (value >= 55) return "bg-amber-400";
  return "bg-rose-500";
}

function examResultsFor(data: ReturnType<typeof useDemo>["data"], exam: Exam) {
  if (!data) return [];
  return data.students
    .filter((student) => exam.classIds.includes(student.classId))
    .map((student) => {
      const result = data.results.find((entry) => entry.examId === exam.id && entry.studentId === student.id);
      return result ? { student, result, summary: getResultPercentage(exam, result) } : null;
    })
    .filter((entry): entry is { student: Student; result: ExamResult; summary: ReturnType<typeof getResultPercentage> } => !!entry);
}

export default function ExamsPage() {
  const { data, user, addExam, saveExamResults, publishExam, showToast } = useDemo();
  const [tab, setTab] = useState("schedule");
  const [statusFilter, setStatusFilter] = useState<"all" | Exam["status"]>("all");
  const [reportTarget, setReportTarget] = useState<{ exam: Exam; student: Student; result: ExamResult } | null>(null);
  const [marksExam, setMarksExam] = useState<Exam | null>(null);
  const [marksClassId, setMarksClassId] = useState("");
  const [marksDraft, setMarksDraft] = useState<Record<string, Record<string, string>>>({});
  const [marksError, setMarksError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [resultExamId, setResultExamId] = useState("");
  const [resultClassId, setResultClassId] = useState("all");
  const [createValues, setCreateValues] = useState({
    name: "",
    type: "Term" as Exam["type"],
    term: "Term 2",
    startDate: toISODate(new Date(Date.now() + 21 * 86400000)),
    endDate: toISODate(new Date(Date.now() + 27 * 86400000)),
    classIds: [] as string[],
    subjects: ["English", "Mathematics", "Science"] as string[],
  });
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  const isManager = user?.role === "super-admin" || user?.role === "admin";
  const isTeacher = user?.role === "teacher";
  const isLearner = user?.role === "student" || user?.role === "parent";

  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const scopedClassIds = useMemo(() => {
    if (!data) return [] as string[];
    if (isTeacher) return teacher?.classIds ?? [];
    if (linkedStudent) return [linkedStudent.classId];
    return data.classes.map((entry) => entry.id);
  }, [data, isTeacher, linkedStudent, teacher?.classIds]);

  const exams = useMemo(() => {
    if (!data) return [];
    return data.exams
      .filter((exam) => exam.classIds.some((id) => scopedClassIds.includes(id)))
      .filter((exam) => statusFilter === "all" || exam.status === statusFilter)
      .sort((a, b) => {
        if (a.status === "Upcoming" && b.status !== "Upcoming") return -1;
        if (b.status === "Upcoming" && a.status !== "Upcoming") return 1;
        return b.startDate.localeCompare(a.startDate);
      });
  }, [data, scopedClassIds, statusFilter]);

  const publishedExams = useMemo(() => {
    if (!data) return [];
    return data.exams
      .filter((exam) => exam.published && exam.classIds.some((id) => scopedClassIds.includes(id)))
      .sort((a, b) => b.endDate.localeCompare(a.endDate));
  }, [data, scopedClassIds]);

  useEffect(() => {
    if (publishedExams.length && !resultExamId) setResultExamId(publishedExams[0].id);
  }, [publishedExams, resultExamId]);

  if (!data || !user) return null;

  const selectedExam = data.exams.find((exam) => exam.id === resultExamId) ?? publishedExams[0];
  const selectedResults = selectedExam ? examResultsFor(data, selectedExam) : [];
  const visibleResults = selectedResults.filter(
    (entry) => resultClassId === "all" || entry.student.classId === resultClassId,
  );
  const classAverages = selectedResults.length
    ? Math.round((selectedResults.reduce((sum, entry) => sum + entry.summary.percentage, 0) / selectedResults.length) * 10) / 10
    : 0;
  const passRate = selectedResults.length
    ? Math.round((selectedResults.filter((entry) => entry.summary.percentage >= 40).length / selectedResults.length) * 1000) / 10
    : 0;
  const topPerformer = selectedResults.slice().sort((a, b) => b.summary.percentage - a.summary.percentage)[0];
  const upcoming = getUpcomingExams(data, user.role, teacher?.id, linkedStudent?.classId).slice(0, 3);

  const myReportCards = linkedStudent
    ? publishedExams.map((exam) => ({
        exam,
        result: data.results.find((entry) => entry.examId === exam.id && entry.studentId === linkedStudent.id),
      })).filter((entry): entry is { exam: Exam; result: ExamResult } => !!entry.result)
    : [];

  function openMarks(exam: Exam) {
    const targetClass = marksClassId || exam.classIds.find((id) => scopedClassIds.includes(id)) || exam.classIds[0];
    setMarksExam(exam);
    setMarksClassId(targetClass);
    setMarksError("");
    const draft: Record<string, Record<string, string>> = {};
    data!.students
      .filter((student) => student.classId === targetClass)
      .forEach((student) => {
        const result = data!.results.find((entry) => entry.examId === exam.id && entry.studentId === student.id);
        draft[student.id] = {};
        exam.subjects.forEach((subject) => {
          draft[student.id][subject.name] = result ? String(result.marks[subject.name] ?? "") : "";
        });
      });
    setMarksDraft(draft);
  }

  useEffect(() => {
    if (!marksExam || !data) return;
    const draft: Record<string, Record<string, string>> = {};
    data.students
      .filter((student) => student.classId === marksClassId)
      .forEach((student) => {
        const result = data.results.find((entry) => entry.examId === marksExam.id && entry.studentId === student.id);
        draft[student.id] = {};
        marksExam.subjects.forEach((subject) => {
          draft[student.id][subject.name] = result ? String(result.marks[subject.name] ?? "") : "";
        });
      });
    setMarksDraft(draft);
    setMarksError("");
  }, [data, marksClassId, marksExam]);

  function submitMarks() {
    if (!marksExam || !data) return;
    const entries: { studentId: string; marks: Record<string, number> }[] = [];
    const students = data.students.filter((student) => student.classId === marksClassId);
    for (const student of students) {
      const marks: Record<string, number> = {};
      for (const subject of marksExam.subjects) {
        const raw = marksDraft[student.id]?.[subject.name];
        const value = Number(raw);
        if (raw === "" || raw === undefined || Number.isNaN(value)) {
          setMarksError(`Enter marks for ${student.firstName} ${student.lastName} in ${subject.name}.`);
          return;
        }
        if (value < 0 || value > subject.maxMarks) {
          setMarksError(`${subject.name} marks for ${student.firstName} must be between 0 and ${subject.maxMarks}.`);
          return;
        }
        marks[subject.name] = value;
      }
      entries.push({ studentId: student.id, marks });
    }
    saveExamResults(marksExam.id, entries);
    setMarksExam(null);
    setMarksError("");
  }

  function submitCreate(event: React.FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!createValues.name.trim()) errors.name = "Exam name is required.";
    if (!createValues.startDate || !createValues.endDate) errors.dates = "Choose a start and end date.";
    if (createValues.endDate < createValues.startDate) errors.dates = "End date must be after the start date.";
    if (!createValues.classIds.length) errors.classIds = "Select at least one class.";
    if (!createValues.subjects.length) errors.subjects = "Select at least one subject.";
    setCreateErrors(errors);
    if (Object.keys(errors).length) return;
    const subjects: ExamSubject[] = createValues.subjects.map((name) => ({
      name,
      maxMarks: 100,
      passMarks: 40,
      date: createValues.startDate,
    }));
    addExam({
      id: `exam-${Date.now()}`,
      name: createValues.name,
      type: createValues.type,
      term: createValues.term,
      startDate: createValues.startDate,
      endDate: createValues.endDate,
      classIds: createValues.classIds,
      subjects,
      status: createValues.startDate <= toISODate(new Date()) ? "Ongoing" : "Upcoming",
      published: false,
    });
    setCreateOpen(false);
    setCreateValues({ name: "", type: "Term", term: "Term 2", startDate: toISODate(new Date(Date.now() + 21 * 86400000)), endDate: toISODate(new Date(Date.now() + 27 * 86400000)), classIds: [], subjects: ["English", "Mathematics", "Science"] });
  }

  const publishedCount = exams.filter((exam) => exam.published).length;
  const completed = exams.filter((exam) => exam.status === "Completed");
  const averageAcrossSchool = completed.length
    ? Math.round(completed.reduce((sum, exam) => {
        const results = examResultsFor(data, exam);
        return sum + (results.length ? results.reduce((inner, entry) => inner + entry.summary.percentage, 0) / results.length : 0);
      }, 0) / completed.length * 10) / 10
    : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academics"
        title={isLearner ? "Exams & report cards" : "Examinations & results"}
        description={
          isLearner
            ? "View your examination schedule, published results and printable report cards."
            : "Plan assessments, record marks and publish results to student and parent portals."
        }
        actions={
          isManager ? (
            <Button leftIcon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>Schedule exam</Button>
          ) : isTeacher ? (
            <Badge tone="sky" className="h-9 px-3">{teacher?.classIds.length ?? 0} assigned classes</Badge>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><ClipboardList size={17} /></span>
            <span className="text-[9px] font-bold text-sky-600">{upcoming.length} upcoming</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{exams.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Examinations this term</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">{publishedCount} published</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{completed.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Completed assessments</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><TrendingUp size={17} /></span>
            <span className="text-[9px] font-bold text-violet-600">All classes</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{averageAcrossSchool || "—"}{averageAcrossSchool ? "%" : ""}</p>
          <p className="mt-1 text-[10px] text-slate-400">Average score</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Target size={17} /></span>
            <span className="text-[9px] font-bold text-amber-600">{passRate || "—"}{passRate ? "%" : ""}</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{passRate || "—"}{passRate ? "%" : ""}</p>
          <p className="mt-1 text-[10px] text-slate-400">Pass rate · selected exam</p>
        </Card>
      </div>

      <Tabs
        items={[
          { id: "schedule", label: isLearner ? "Exam schedule" : "Examinations", icon: <CalendarDays size={14} />, count: exams.length },
          { id: "results", label: isLearner ? "My report cards" : "Results & reports", icon: <Award size={14} />, count: isLearner ? myReportCards.length : publishedExams.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "schedule" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "Upcoming", "Ongoing", "Completed"] as const).map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setStatusFilter(entry)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-[10px] font-semibold transition",
                  statusFilter === entry
                    ? "border-ink bg-ink text-white"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700",
                )}
              >
                {entry === "all" ? "All exams" : entry}
              </button>
            ))}
            <span className="ml-auto text-[10px] text-slate-400">{exams.length} examination{exams.length === 1 ? "" : "s"}</span>
          </div>

          {exams.length === 0 ? (
            <Card><EmptyState icon={ClipboardList} title="No examinations found" description="Try another status filter or schedule a new assessment." action={isManager ? <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus size={14} />}>Schedule exam</Button> : undefined} /></Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {exams.map((exam) => {
                const start = new Date(`${exam.startDate}T00:00:00`);
                const end = new Date(`${exam.endDate}T00:00:00`);
                const daysAway = Math.ceil((start.getTime() - new Date(`${toISODate(new Date())}T00:00:00`).getTime()) / 86400000);
                const results = examResultsFor(data, exam);
                const average = results.length ? Math.round(results.reduce((sum, entry) => sum + entry.summary.percentage, 0) / results.length * 10) / 10 : null;
                const canEnterMarks = (isManager || isTeacher) && exam.classIds.some((id) => scopedClassIds.includes(id));
                return (
                  <Card key={exam.id} className="overflow-hidden">
                    <div className="flex items-start gap-3.5 p-5">
                      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#0B1B3A] text-white">
                        <span className="text-[8px] font-bold uppercase tracking-wide text-sky-300">{start.toLocaleDateString("en-US", { month: "short" })}</span>
                        <span className="font-display text-lg font-extrabold leading-none">{start.getDate()}</span>
                        <span className="mt-0.5 text-[7px] text-slate-400">{start.getFullYear()}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-800">{exam.name}</h3>
                          <Badge tone={examTone(exam.status)}>{exam.status}</Badge>
                          {exam.published && <Badge tone="success" dot>Published</Badge>}
                        </div>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {exam.type} · {exam.term} · {formatDate(exam.startDate, "short")} – {formatDate(exam.endDate, "short")}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-slate-500">
                          <span className="flex items-center gap-1"><BookOpenCheck size={11} className="text-slate-400" /> {exam.subjects.length} subjects</span>
                          <span className="flex items-center gap-1"><Users size={11} className="text-slate-400" /> {exam.classIds.length} classes</span>
                          {exam.status === "Upcoming" && daysAway >= 0 && (
                            <span className="flex items-center gap-1 font-semibold text-sky-600"><Clock3 size={11} /> in {daysAway} day{daysAway === 1 ? "" : "s"}</span>
                          )}
                          {average !== null && <span className="flex items-center gap-1 font-semibold text-emerald-600"><TrendingUp size={11} /> {average}% avg</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 px-5">
                      {exam.classIds.slice(0, 5).map((classId) => (
                        <span key={classId} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-medium text-slate-500">
                          {classLabel(data.classes, classId)}
                        </span>
                      ))}
                      {exam.classIds.length > 5 && <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-medium text-slate-400">+{exam.classIds.length - 5}</span>}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-2.5">
                      <p className="text-[9px] text-slate-400">
                        {results.length > 0 ? `${results.length} results recorded` : exam.status === "Completed" ? "Awaiting marks entry" : "Marks entry opens during the exam"}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {canEnterMarks && (
                          <Button size="sm" variant="secondary" leftIcon={<PencilLine size={12} />} onClick={() => openMarks(exam)}>Enter marks</Button>
                        )}
                        {isManager && results.length > 0 && !exam.published && (
                          <Button size="sm" leftIcon={<CheckCircle2 size={12} />} onClick={() => publishExam(exam.id)}>Publish</Button>
                        )}
                        {(isLearner || exam.published) && (
                          <button
                            type="button"
                            onClick={() => {
                              setResultExamId(exam.id);
                              setTab("results");
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:text-sky-600"
                            aria-label="View results"
                          >
                            <ChevronRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {upcoming.length > 0 && (
            <Card className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Sparkles size={14} /></span>
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">Preparation checklist</p>
                    <p className="text-[9.5px] text-slate-400">Upcoming exams: {upcoming.map((exam) => exam.name).join(" · ")}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["Seating plan", "Invigilators", "Mark sheets", "Result review"].map((item, index) => (
                    <span key={item} className={cn("flex items-center gap-1 rounded-full px-2 py-1 text-[8.5px] font-semibold", index < 2 ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500")}>
                      {index < 2 ? <CheckCircle2 size={9} /> : <Clock3 size={9} />} {item}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "results" && (
        isLearner ? (
          <div className="space-y-4">
            {myReportCards.length === 0 ? (
              <Card><EmptyState icon={FileText} title="No report cards yet" description="Published results will appear here as soon as your teachers release them." /></Card>
            ) : (
              <>
                <Card className="relative overflow-hidden bg-[#0B1B3A] p-5 text-white">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.18),transparent_45%)]" />
                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={`${linkedStudent?.firstName} ${linkedStudent?.lastName}`} size="lg" className="ring-2 ring-white/20" />
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-sky-300">Academic record</p>
                        <h2 className="mt-0.5 font-display text-lg font-extrabold">{linkedStudent?.firstName} {linkedStudent?.lastName}</h2>
                        <p className="text-[10px] text-slate-400">{linkedStudent && classLabel(data.classes, linkedStudent.classId)} · {linkedStudent?.admissionNo}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="dark" className="border border-white/10">{data.settings.currentSession}</Badge>
                      <Badge tone="dark" className="border border-white/10 text-emerald-300">{myReportCards.length} report cards</Badge>
                    </div>
                  </div>
                </Card>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {myReportCards.map(({ exam, result }) => {
                    const summary = getResultPercentage(exam, result);
                    const rank = linkedStudent ? getClassRank(data, linkedStudent.id, exam.id) : { rank: 0, total: 0 };
                    return (
                      <Card key={exam.id} className="overflow-hidden">
                        <div className="flex items-start justify-between gap-3 p-5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Award size={19} /></span>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{exam.name}</p>
                              <p className="mt-0.5 text-[9.5px] text-slate-400">{exam.term} · Published {formatDate(exam.endDate, "short")}</p>
                            </div>
                          </div>
                          <span className={cn("rounded-lg px-2 py-1 text-[11px] font-extrabold", summary.percentage >= 80 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>
                            {summary.percentage}%
                          </span>
                        </div>
                        <div className="grid gap-2.5 px-5 pb-4 sm:grid-cols-2">
                          {exam.subjects.slice(0, 6).map((subject) => {
                            const marks = result.marks[subject.name] ?? 0;
                            const pct = percentage(marks, subject.maxMarks);
                            return (
                              <div key={subject.name}>
                                <div className="mb-1 flex items-center justify-between text-[9px]">
                                  <span className="text-slate-500">{subject.name}</span>
                                  <span className="font-bold text-slate-600">{marks}/{subject.maxMarks}</span>
                                </div>
                                <Progress value={pct} size="sm" barClassName={scoreTone(pct)} />
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-2.5">
                          <p className="text-[9.5px] text-slate-400">Grade <span className="font-bold text-slate-600">{summary.grade.grade}</span> · Rank <span className="font-bold text-slate-600">{rank.rank} of {rank.total}</span></p>
                          <Button size="sm" variant="secondary" leftIcon={<Printer size={12} />} onClick={() => linkedStudent && setReportTarget({ exam, student: linkedStudent, result })}>Report card</Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <Card>
              <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={selectedExam?.id ?? ""} onChange={(event) => setResultExamId(event.target.value)} className="h-9 w-auto min-w-[230px] text-[11px]">
                    {publishedExams.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
                    {publishedExams.length === 0 && <option value="">No published exams</option>}
                  </Select>
                  <Select value={resultClassId} onChange={(event) => setResultClassId(event.target.value)} className="h-9 w-auto min-w-[150px] text-[11px]">
                    <option value="all">All classes</option>
                    {data.classes
                      .filter((schoolClass) => selectedExam?.classIds.includes(schoolClass.id))
                      .filter((schoolClass) => scopedClassIds.includes(schoolClass.id))
                      .map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  {selectedExam && !selectedExam.published && isManager && (
                    <Button size="sm" leftIcon={<CheckCircle2 size={13} />} onClick={() => publishExam(selectedExam.id)}>Publish results</Button>
                  )}
                  {selectedExam && isManager && (
                    <Button size="sm" variant="secondary" leftIcon={<PencilLine size={13} />} onClick={() => openMarks(selectedExam)}>Enter marks</Button>
                  )}
                </div>
              </div>
              {!selectedExam || visibleResults.length === 0 ? (
                <EmptyState icon={BarChart3} title="No results to show" description="Choose a published exam, or enter marks to build the result set." />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:grid-cols-4">
                    <div className="rounded-xl bg-white p-3 shadow-sm">
                      <p className="text-[9px] font-medium text-slate-400">Class average</p>
                      <p className="mt-1 font-display text-lg font-extrabold text-ink">{classAverages}%</p>
                    </div>
                    <div className="rounded-xl bg-white p-3 shadow-sm">
                      <p className="text-[9px] font-medium text-slate-400">Pass rate</p>
                      <p className="mt-1 font-display text-lg font-extrabold text-emerald-600">{passRate}%</p>
                    </div>
                    <div className="rounded-xl bg-white p-3 shadow-sm">
                      <p className="text-[9px] font-medium text-slate-400">Students assessed</p>
                      <p className="mt-1 font-display text-lg font-extrabold text-ink">{selectedResults.length}</p>
                    </div>
                    <div className="rounded-xl bg-white p-3 shadow-sm">
                      <p className="text-[9px] font-medium text-slate-400">Top performer</p>
                      <p className="mt-1 truncate text-[11px] font-extrabold text-violet-700">{topPerformer ? `${topPerformer.student.firstName} ${topPerformer.student.lastName}` : "—"}</p>
                      <p className="text-[8px] text-slate-400">{topPerformer ? `${topPerformer.summary.percentage}% · Grade ${topPerformer.summary.grade.grade}` : ""}</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                      <thead>
                        <tr className="border-b border-slate-100 bg-white">
                          {["Student", "Class", "Subjects", "Total", "Percentage", "Grade", "Rank", ""].map((header) => (
                            <th key={header} className={cn("px-5 py-3 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400", header === "Student" && "text-left")}>{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleResults
                          .slice()
                          .sort((a, b) => b.summary.percentage - a.summary.percentage)
                          .map(({ student, result, summary }) => {
                            const rank = getClassRank(data, student.id, selectedExam.id);
                            return (
                              <tr key={student.id} className="group transition hover:bg-sky-50/30">
                                <td className="px-5 py-3">
                                  <div className="flex items-center gap-2.5">
                                    <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                                    <div>
                                      <p className="text-[11px] font-bold text-slate-700">{student.firstName} {student.lastName}</p>
                                      <p className="text-[9px] text-slate-400">{student.admissionNo}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3 text-[10.5px] text-slate-500">{classLabel(data.classes, student.classId)}</td>
                                <td className="px-5 py-3 text-[10.5px] text-slate-500">{Object.keys(result.marks).length}/{selectedExam.subjects.length}</td>
                                <td className="px-5 py-3 text-[10.5px] font-semibold text-slate-600">{summary.obtained}/{summary.maximum}</td>
                                <td className="px-5 py-3">
                                  <div className="flex w-24 items-center gap-2">
                                    <Progress value={summary.percentage} size="sm" barClassName={scoreTone(summary.percentage)} />
                                    <span className="text-[10px] font-bold text-slate-600">{summary.percentage}%</span>
                                  </div>
                                </td>
                                <td className="px-5 py-3"><Badge tone={summary.percentage >= 60 ? "success" : summary.percentage >= 40 ? "warning" : "danger"}>{summary.grade.grade}</Badge></td>
                                <td className="px-5 py-3 text-[10.5px] font-semibold text-slate-600">#{rank.rank} <span className="font-normal text-slate-400">/ {rank.total}</span></td>
                                <td className="px-5 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setReportTarget({ exam: selectedExam, student, result })}
                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                                    aria-label={`Print report card for ${student.firstName}`}
                                  >
                                    <Printer size={14} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </Card>
          </div>
        )
      )}

      {/* Marks entry */}
      <Modal
        open={!!marksExam}
        onClose={() => setMarksExam(null)}
        size="2xl"
        title={`Enter marks — ${marksExam?.name ?? ""}`}
        description="Marks save instantly to the demo gradebook. Leave no fields blank."
        footer={
          <>
            <Button variant="secondary" onClick={() => setMarksExam(null)}>Cancel</Button>
            <Button leftIcon={<ClipboardCheck size={15} />} onClick={submitMarks}>Save marks</Button>
          </>
        }
      >
        {marksExam && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Select value={marksClassId} onChange={(event) => setMarksClassId(event.target.value)} className="h-9 w-auto min-w-[160px] text-[11px]">
                {marksExam.classIds
                  .filter((id) => scopedClassIds.includes(id))
                  .map((classId) => <option key={classId} value={classId}>{classLabel(data.classes, classId)}</option>)}
              </Select>
              <Badge tone="sky">{marksExam.subjects.length} subjects · max 100</Badge>
              {marksError && <span className="text-[10px] font-semibold text-rose-600">{marksError}</span>}
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="sticky left-0 bg-slate-50 px-3 py-2 text-[9px] font-bold uppercase tracking-wide text-slate-400">Student</th>
                    {marksExam.subjects.map((subject) => (
                      <th key={subject.name} className="px-2 py-2 text-center text-[8.5px] font-bold uppercase tracking-wide text-slate-400">{subject.name}<span className="block font-normal normal-case text-slate-300">/ {subject.maxMarks}</span></th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.students
                    .filter((student) => student.classId === marksClassId)
                    .map((student) => (
                      <tr key={student.id}>
                        <td className="sticky left-0 bg-white px-3 py-2">
                          <p className="text-[10.5px] font-semibold text-slate-700">{student.firstName} {student.lastName}</p>
                          <p className="text-[8px] text-slate-400">Roll {student.rollNo}</p>
                        </td>
                        {marksExam.subjects.map((subject) => (
                          <td key={subject.name} className="px-1.5 py-1.5">
                            <input
                              type="number"
                              min={0}
                              max={subject.maxMarks}
                              value={marksDraft[student.id]?.[subject.name] ?? ""}
                              onChange={(event) => setMarksDraft((current) => ({
                                ...current,
                                [student.id]: { ...current[student.id], [subject.name]: event.target.value },
                              }))}
                              className="h-8 w-full min-w-[56px] rounded-lg border border-slate-200 bg-white px-1.5 text-center text-[10.5px] font-medium text-slate-700 transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                              aria-label={`${student.firstName} ${student.lastName} ${subject.name} marks`}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="flex items-center gap-1.5 text-[9.5px] text-slate-400"><Filter size={11} /> Only students in {classLabel(data.classes, marksClassId)} are shown. Marks cannot exceed each subject's maximum.</p>
          </div>
        )}
      </Modal>

      {/* Report card modal */}
      <Modal
        open={!!reportTarget}
        onClose={() => setReportTarget(null)}
        size="2xl"
        title="Report card preview"
        description="Ready to print or save as a PDF."
        footer={
          <>
            <Button variant="secondary" onClick={() => setReportTarget(null)}>Close</Button>
            <Button leftIcon={<Printer size={15} />} onClick={() => window.print()}>Print report card</Button>
          </>
        }
      >
        {reportTarget && (
          <ReportCard
            student={reportTarget.student}
            exam={reportTarget.exam}
            result={reportTarget.result}
            schoolName={data.settings.name}
            principal={data.settings.principal}
            session={data.settings.currentSession}
            attendance={getStudentAttendance(data.attendance, reportTarget.student.id).percentage}
            rank={getClassRank(data, reportTarget.student.id, reportTarget.exam.id)}
            classNameLabel={classLabel(data.classes, reportTarget.student.classId)}
          />
        )}
      </Modal>

      {/* Create exam */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        size="xl"
        title="Schedule an examination"
        description="Set the dates, classes and papers. You can enter marks once the exam begins."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" form="exam-form" leftIcon={<Plus size={15} />}>Create exam</Button>
          </>
        }
      >
        <form id="exam-form" onSubmit={submitCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Examination name" required error={createErrors.name} className="sm:col-span-2">
              <Input value={createValues.name} onChange={(event) => setCreateValues((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Winter Examinations" invalid={!!createErrors.name} />
            </Field>
            <Field label="Exam type">
              <Select value={createValues.type} onChange={(event) => setCreateValues((current) => ({ ...current, type: event.target.value as Exam["type"] }))}>
                {EXAM_TYPES.map((type) => <option key={type}>{type}</option>)}
              </Select>
            </Field>
            <Field label="Term">
              <Select value={createValues.term} onChange={(event) => setCreateValues((current) => ({ ...current, term: event.target.value }))}>
                {["Term 1", "Term 2", "Term 3"].map((term) => <option key={term}>{term}</option>)}
              </Select>
            </Field>
            <Field label="Start date" required>
              <Input type="date" value={createValues.startDate} onChange={(event) => setCreateValues((current) => ({ ...current, startDate: event.target.value }))} />
            </Field>
            <Field label="End date" required error={createErrors.dates}>
              <Input type="date" value={createValues.endDate} onChange={(event) => setCreateValues((current) => ({ ...current, endDate: event.target.value }))} invalid={!!createErrors.dates} />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Classes <span className="text-rose-500">*</span></p>
            {createErrors.classIds && <p className="mb-1 text-[10px] font-medium text-rose-600">{createErrors.classIds}</p>}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
              {data.classes.map((schoolClass) => {
                const active = createValues.classIds.includes(schoolClass.id);
                return (
                  <button
                    key={schoolClass.id}
                    type="button"
                    onClick={() => setCreateValues((current) => ({ ...current, classIds: active ? current.classIds.filter((id) => id !== schoolClass.id) : [...current.classIds, schoolClass.id] }))}
                    className={cn("rounded-lg border px-2 py-1 text-[9px] font-medium transition", active ? "border-sky-200 bg-sky-100 text-sky-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}
                  >
                    {schoolClass.name} {schoolClass.section}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Subjects <span className="text-rose-500">*</span> <span className="font-normal text-slate-400">· max 100, pass 40</span></p>
            {createErrors.subjects && <p className="mb-1 text-[10px] font-medium text-rose-600">{createErrors.subjects}</p>}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
              {SUBJECT_CATALOGUE.map((subject) => {
                const active = createValues.subjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => setCreateValues((current) => ({ ...current, subjects: active ? current.subjects.filter((entry) => entry !== subject) : [...current.subjects, subject] }))}
                    className={cn("rounded-lg border px-2 py-1 text-[9px] font-medium transition", active ? "border-violet-200 bg-violet-100 text-violet-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
