"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  FolderOpen,
  GraduationCap,
  NotebookPen,
  Paperclip,
  Plus,
  Presentation,
  SearchX,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Homework, StudyMaterial } from "@/lib/types";
import { classLabel, cn, formatDate, parseDate, percentage } from "@/lib/utils";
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
import { Field, Input, SearchInput, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";

const MATERIAL_TYPES: Array<StudyMaterial["type"]> = ["PDF", "Slides", "Video", "Worksheet"];
const SUBJECTS = [
  "English", "Mathematics", "Science", "Physics", "Chemistry", "Biology",
  "Social Studies", "History", "Geography", "Computer Science", "Hindi",
  "French", "Business Studies", "Economics", "Physical Education", "Art & Design",
];

const materialMeta: Record<StudyMaterial["type"], { icon: typeof FileText; tone: string; label: string }> = {
  PDF: { icon: FileText, tone: "bg-rose-50 text-rose-600", label: "PDF document" },
  Slides: { icon: Presentation, tone: "bg-amber-50 text-amber-600", label: "Slide deck" },
  Video: { icon: Video, tone: "bg-violet-50 text-violet-600", label: "Video lesson" },
  Worksheet: { icon: ClipboardList, tone: "bg-emerald-50 text-emerald-600", label: "Worksheet" },
};

function dueStatus(dueDate: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseDate(dueDate);
  const days = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`, tone: "danger" as const, days };
  if (days === 0) return { label: "Due today", tone: "warning" as const, days };
  if (days === 1) return { label: "Due tomorrow", tone: "warning" as const, days };
  return { label: `Due in ${days} days`, tone: "neutral" as const, days };
}

export default function HomeworkPage() {
  const { data, user, addHomework, addMaterial, showToast } = useDemo();
  const [tab, setTab] = useState("homework");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [homeworkOpen, setHomeworkOpen] = useState(false);
  const [materialOpen, setMaterialOpen] = useState(false);
  const [homeworkValues, setHomeworkValues] = useState({
    classId: "",
    subject: "English",
    title: "",
    description: "",
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
    attachment: "",
  });
  const [homeworkErrors, setHomeworkErrors] = useState<Record<string, string>>({});
  const [materialValues, setMaterialValues] = useState({
    classId: "",
    subject: "English",
    title: "",
    description: "",
    type: "PDF" as StudyMaterial["type"],
  });
  const [materialErrors, setMaterialErrors] = useState<Record<string, string>>({});
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(null);

  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const isManager = user?.role === "admin" || user?.role === "super-admin";
  const canCreate = isManager || user?.role === "teacher";

  const scopedClassIds = useMemo(() => {
    if (!data) return [] as string[];
    if (user?.role === "teacher" && teacher) return teacher.classIds;
    if (linkedStudent) return [linkedStudent.classId];
    return data.classes.map((entry) => entry.id);
  }, [data, linkedStudent, teacher, user?.role]);

  const scopedClasses = data?.classes.filter((schoolClass) => scopedClassIds.includes(schoolClass.id)) ?? [];
  const defaultClassId = scopedClasses[0]?.id ?? "";

  const homework = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.homework
      .filter((entry) => scopedClassIds.includes(entry.classId))
      .filter((entry) => classFilter === "all" || entry.classId === classFilter)
      .filter((entry) => subjectFilter === "all" || entry.subject === subjectFilter)
      .filter((entry) => !query || entry.title.toLowerCase().includes(query) || entry.description.toLowerCase().includes(query) || entry.subject.toLowerCase().includes(query))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [classFilter, data, scopedClassIds, search, subjectFilter]);

  const materials = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.materials
      .filter((entry) => scopedClassIds.includes(entry.classId))
      .filter((entry) => classFilter === "all" || entry.classId === classFilter)
      .filter((entry) => subjectFilter === "all" || entry.subject === subjectFilter)
      .filter((entry) => !query || entry.title.toLowerCase().includes(query) || entry.description.toLowerCase().includes(query) || entry.subject.toLowerCase().includes(query))
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }, [classFilter, data, scopedClassIds, search, subjectFilter]);

  if (!data || !user) return null;

  const today = new Date().toISOString().slice(0, 10);
  const activeHomework = homework.filter((entry) => entry.dueDate >= today);
  const overdue = homework.filter((entry) => entry.dueDate < today);
  const weekEnd = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const dueThisWeek = homework.filter((entry) => entry.dueDate >= today && entry.dueDate <= weekEnd);
  const subjectsCovered = new Set([...homework, ...materials].map((entry) => entry.subject)).size;
  const classesCovered = new Set([...homework, ...materials].map((entry) => entry.classId)).size;

  function openHomework() {
    setHomeworkValues({ classId: defaultClassId, subject: "English", title: "", description: "", dueDate: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10), attachment: "" });
    setHomeworkErrors({});
    setHomeworkOpen(true);
  }

  function openMaterial() {
    setMaterialValues({ classId: defaultClassId, subject: "English", title: "", description: "", type: "PDF" });
    setMaterialErrors({});
    setMaterialOpen(true);
  }

  function submitHomework(event: React.FormEvent) {
    event.preventDefault();
    if (!data || !user) return;
    const errors: Record<string, string> = {};
    if (!homeworkValues.classId) errors.classId = "Select a class.";
    if (!homeworkValues.title.trim()) errors.title = "Give the assignment a title.";
    if (!homeworkValues.description.trim()) errors.description = "Add instructions for students.";
    if (!homeworkValues.dueDate) errors.dueDate = "Choose a due date.";
    if (homeworkValues.dueDate < today) errors.dueDate = "Due date cannot be in the past.";
    setHomeworkErrors(errors);
    if (Object.keys(errors).length) return;
    const schoolClass = data.classes.find((entry) => entry.id === homeworkValues.classId);
    addHomework({
      id: `hw-${Date.now()}`,
      title: homeworkValues.title,
      description: homeworkValues.description,
      classId: homeworkValues.classId,
      subject: homeworkValues.subject,
      teacherId: user.role === "teacher" ? user.teacherId ?? "" : schoolClass?.classTeacherId ?? "",
      assignedDate: today,
      dueDate: homeworkValues.dueDate,
      attachment: homeworkValues.attachment || undefined,
    } as Homework);
    setHomeworkOpen(false);
  }

  function submitMaterial(event: React.FormEvent) {
    event.preventDefault();
    if (!data || !user) return;
    const errors: Record<string, string> = {};
    if (!materialValues.classId) errors.classId = "Select a class.";
    if (!materialValues.title.trim()) errors.title = "Give the resource a title.";
    if (!materialValues.description.trim()) errors.description = "Add a short description.";
    setMaterialErrors(errors);
    if (Object.keys(errors).length) return;
    const schoolClass = data.classes.find((entry) => entry.id === materialValues.classId);
    addMaterial({
      id: `mat-${Date.now()}`,
      title: materialValues.title,
      description: materialValues.description,
      subject: materialValues.subject,
      classId: materialValues.classId,
      type: materialValues.type,
      size: `${(1.2 + Math.random() * 8).toFixed(1)} MB`,
      uploadedAt: today,
      teacherId: user.role === "teacher" ? user.teacherId ?? "" : schoolClass?.classTeacherId ?? "",
    });
    setMaterialOpen(false);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Learning resources"
        title={canCreate ? "Homework & resources" : "My homework & resources"}
        description={
          canCreate
            ? "Set meaningful assignments and share the resources students need to succeed."
            : linkedStudent
              ? `Assignments and study materials for ${classLabel(data.classes, linkedStudent.classId)}.`
              : "Assignments and study materials for your classes."
        }
        actions={
          canCreate ? (
            <>
              <Button variant="secondary" leftIcon={<Upload size={15} />} onClick={openMaterial}>Upload material</Button>
              <Button leftIcon={<Plus size={15} />} onClick={openHomework}>Assign homework</Button>
            </>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><NotebookPen size={17} /></span>
            <span className="text-[9px] font-bold text-sky-600">{dueThisWeek.length} this week</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{activeHomework.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Active assignments</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><CalendarClock size={17} /></span>
            <span className="text-[9px] font-bold text-rose-500">{overdue.length} open</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{overdue.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Past due</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><BookOpenCheck size={17} /></span>
            <span className="text-[9px] font-bold text-violet-600">{subjectsCovered} subjects</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{materials.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Study resources</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><GraduationCap size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">{classesCovered} classes</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{new Set(materials.map((entry) => entry.subject)).size + new Set(homework.map((entry) => entry.subject)).size}</p>
          <p className="mt-1 text-[10px] text-slate-400">Subject touchpoints</p>
        </Card>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: "homework", label: "Homework", icon: <NotebookPen size={14} />, count: homework.length },
            { id: "materials", label: "Study materials", icon: <FolderOpen size={14} />, count: materials.length },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search homework or resources…" className="w-full sm:w-[230px]" />
          <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-10 w-auto min-w-[130px] text-[11px]">
            <option value="all">All classes</option>
            {scopedClasses.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
          </Select>
          <Select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="h-10 w-auto min-w-[120px] text-[11px]">
            <option value="all">All subjects</option>
            {Array.from(new Set([...homework.map((entry) => entry.subject), ...materials.map((entry) => entry.subject)])).sort().map((subject) => <option key={subject}>{subject}</option>)}
          </Select>
        </div>
      </div>

      {tab === "homework" && (
        homework.length === 0 ? (
          <Card><EmptyState icon={NotebookPen} title="No homework found" description="Try clearing filters or assign a new piece of homework." action={canCreate ? <Button onClick={openHomework} leftIcon={<Plus size={14} />}>Assign homework</Button> : undefined} /></Card>
        ) : (
          <div className="space-y-3">
            {homework.map((entry) => {
              const status = dueStatus(entry.dueDate);
              const schoolClass = data.classes.find((item) => item.id === entry.classId);
              const subjectTeacher = data.teachers.find((item) => item.id === entry.teacherId);
              return (
                <Card key={entry.id} className="group p-4 transition hover:border-slate-300 hover:shadow-lift sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><NotebookPen size={18} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[13px] font-bold text-slate-800">{entry.title}</h3>
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{entry.description}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9.5px] text-slate-400">
                        <span className="flex items-center gap-1"><BookOpenCheck size={11} /> {entry.subject}</span>
                        <span className="flex items-center gap-1"><GraduationCap size={11} /> {schoolClass?.name} {schoolClass?.section}</span>
                        <span className="flex items-center gap-1"><CalendarClock size={11} /> Assigned {formatDate(entry.assignedDate, "short")}</span>
                        <span className={cn("flex items-center gap-1 font-medium", status.days < 0 ? "text-rose-500" : "text-slate-500")}>Due {formatDate(entry.dueDate, "short")}</span>
                        {entry.attachment && <span className="flex items-center gap-1 font-medium text-sky-600"><Paperclip size={10} /> {entry.attachment}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end">
                      {subjectTeacher && (
                        <div className="flex items-center gap-1.5">
                          <Avatar name={`${subjectTeacher.firstName} ${subjectTeacher.lastName}`} size="xs" />
                          <span className="text-[9px] font-medium text-slate-400">{subjectTeacher.firstName} {subjectTeacher.lastName}</span>
                        </div>
                      )}
                      <div className="w-full sm:w-28">
                        <div className="mb-1 flex items-center justify-between text-[8px] text-slate-400"><span>Time left</span><span className="font-bold">{status.days < 0 ? "Past" : `${status.days}d`}</span></div>
                        <Progress value={status.days < 0 ? 100 : Math.max(6, Math.min(100, ((7 - status.days) / 7) * 100))} size="sm" barClassName={status.days < 0 ? "bg-rose-400" : "bg-sky-400"} />
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {tab === "materials" && (
        materials.length === 0 ? (
          <Card><EmptyState icon={FolderOpen} title="No study materials found" description="Try clearing filters or upload a resource." action={canCreate ? <Button onClick={openMaterial} leftIcon={<Upload size={14} />}>Upload material</Button> : undefined} /></Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {materials.map((entry) => {
              const meta = materialMeta[entry.type];
              const Icon = meta.icon;
              const teacherEntry = data.teachers.find((item) => item.id === entry.teacherId);
              return (
                <Card key={entry.id} interactive className="flex flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", meta.tone)}><Icon size={18} /></span>
                    <Badge tone="neutral">{entry.type}</Badge>
                  </div>
                  <h3 className="mt-3 text-[12px] font-bold text-slate-800">{entry.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-400">{entry.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8.5px] text-slate-400">
                    <span className="font-medium text-slate-500">{entry.subject}</span>
                    <span>{classLabel(data.classes, entry.classId)}</span>
                    <span>{entry.size}</span>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
                      {teacherEntry && <Avatar name={`${teacherEntry.firstName} ${teacherEntry.lastName}`} size="xs" />}
                      <span className="text-[8.5px] text-slate-400">{teacherEntry ? `${teacherEntry.firstName} ${teacherEntry.lastName}` : "School"} · {formatDate(entry.uploadedAt, "short")}</span>
                    </div>
                    <button type="button" onClick={() => setActiveMaterial(entry)} className="flex items-center gap-1 text-[9px] font-bold text-sky-600 transition hover:text-sky-700">
                      Open <ArrowRight size={10} />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {/* Homework form */}
      <Modal
        open={homeworkOpen}
        onClose={() => setHomeworkOpen(false)}
        size="lg"
        title="Assign homework"
        description="Share clear instructions and a due date with a class."
        footer={
          <>
            <Button variant="secondary" onClick={() => setHomeworkOpen(false)}>Cancel</Button>
            <Button type="submit" form="homework-form" leftIcon={<NotebookPen size={15} />}>Assign homework</Button>
          </>
        }
      >
        <form id="homework-form" onSubmit={submitHomework} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Class" required error={homeworkErrors.classId}>
              <Select value={homeworkValues.classId} onChange={(event) => setHomeworkValues((current) => ({ ...current, classId: event.target.value }))} invalid={!!homeworkErrors.classId}>
                <option value="">Select class</option>
                {scopedClasses.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
              </Select>
            </Field>
            <Field label="Subject" required>
              <Select value={homeworkValues.subject} onChange={(event) => setHomeworkValues((current) => ({ ...current, subject: event.target.value }))}>
                {SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Assignment title" required error={homeworkErrors.title}>
            <Input value={homeworkValues.title} onChange={(event) => setHomeworkValues((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Poetry analysis — 'The Road Not Taken'" invalid={!!homeworkErrors.title} />
          </Field>
          <Field label="Instructions" required error={homeworkErrors.description}>
            <Textarea value={homeworkValues.description} onChange={(event) => setHomeworkValues((current) => ({ ...current, description: event.target.value }))} placeholder="Explain what students need to do, how long it should take and how it will be assessed…" invalid={!!homeworkErrors.description} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Due date" required error={homeworkErrors.dueDate}>
              <Input type="date" min={today} value={homeworkValues.dueDate} onChange={(event) => setHomeworkValues((current) => ({ ...current, dueDate: event.target.value }))} invalid={!!homeworkErrors.dueDate} />
            </Field>
            <Field label="Attachment" hint="Optional filename or link">
              <Input value={homeworkValues.attachment} onChange={(event) => setHomeworkValues((current) => ({ ...current, attachment: event.target.value }))} placeholder="e.g. worksheet.pdf" />
            </Field>
          </div>
        </form>
      </Modal>

      {/* Material form */}
      <Modal
        open={materialOpen}
        onClose={() => setMaterialOpen(false)}
        size="lg"
        title="Upload study material"
        description="Share a resource with one class or your whole subject cohort."
        footer={
          <>
            <Button variant="secondary" onClick={() => setMaterialOpen(false)}>Cancel</Button>
            <Button type="submit" form="material-form" leftIcon={<Upload size={15} />}>Upload material</Button>
          </>
        }
      >
        <form id="material-form" onSubmit={submitMaterial} className="space-y-4">
          <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-5 py-7 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-sky-500 shadow-sm"><Upload size={19} /></span>
            <p className="mt-2 text-[11px] font-bold text-slate-600">Drop a file here or choose a type</p>
            <p className="mt-0.5 text-[9px] text-slate-400">PDF, slides, video links and worksheets are supported in this demo.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Class" required error={materialErrors.classId}>
              <Select value={materialValues.classId} onChange={(event) => setMaterialValues((current) => ({ ...current, classId: event.target.value }))} invalid={!!materialErrors.classId}>
                <option value="">Select class</option>
                {scopedClasses.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
              </Select>
            </Field>
            <Field label="Subject" required>
              <Select value={materialValues.subject} onChange={(event) => setMaterialValues((current) => ({ ...current, subject: event.target.value }))}>
                {SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
              </Select>
            </Field>
            <Field label="Resource type">
              <Select value={materialValues.type} onChange={(event) => setMaterialValues((current) => ({ ...current, type: event.target.value as StudyMaterial["type"] }))}>
                {MATERIAL_TYPES.map((type) => <option key={type}>{type}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Resource title" required error={materialErrors.title}>
            <Input value={materialValues.title} onChange={(event) => setMaterialValues((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Winter exam revision guide" invalid={!!materialErrors.title} />
          </Field>
          <Field label="Description" required error={materialErrors.description}>
            <Textarea value={materialValues.description} onChange={(event) => setMaterialValues((current) => ({ ...current, description: event.target.value }))} placeholder="What does this resource cover, and how should students use it?" invalid={!!materialErrors.description} />
          </Field>
        </form>
      </Modal>

      {/* Resource viewer */}
      <Modal
        open={!!activeMaterial}
        onClose={() => setActiveMaterial(null)}
        size="md"
        title={activeMaterial?.title ?? "Study material"}
        description={activeMaterial ? `${activeMaterial.subject} · ${classLabel(data.classes, activeMaterial.classId)}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveMaterial(null)}>Close</Button>
            <Button leftIcon={<Download size={15} />} onClick={() => { showToast("Resource download started (demo)."); setActiveMaterial(null); }}>Download</Button>
          </>
        }
      >
        {activeMaterial && (
          <div className="space-y-4">
            {(() => {
              const meta = materialMeta[activeMaterial.type];
              const Icon = meta.icon;
              return (
                <div className="flex flex-col items-center rounded-xl bg-slate-50 px-6 py-8 text-center">
                  <span className={cn("flex h-14 w-14 items-center justify-center rounded-2xl", meta.tone)}><Icon size={26} /></span>
                  <p className="mt-3 text-xs font-bold text-slate-700">{meta.label}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{activeMaterial.size} · Uploaded {formatDate(activeMaterial.uploadedAt, "medium")}</p>
                </div>
              );
            })()}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">About this resource</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{activeMaterial.description}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-[10px] text-slate-500">
              <CheckCircle2 size={13} className="text-emerald-500" /> Available to {classLabel(data.classes, activeMaterial.classId)} students and guardians.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
