"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Building2,
  DoorOpen,
  GraduationCap,
  Layers3,
  Pencil,
  Plus,
  School,
  SearchX,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { SchoolClass, Subject } from "@/lib/types";
import { classLabel, cn, percentage } from "@/lib/utils";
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
import { Field, Input, SearchInput, Select } from "@/components/ui/form";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";

const STAGES: Array<SchoolClass["stage"]> = ["Early Years", "Primary", "Middle School", "Senior School"];
const COLORS = ["#38bdf8", "#818cf8", "#34d399", "#f59e0b", "#f472b6", "#2dd4bf", "#60a5fa", "#c084fc"];
const DEPARTMENTS = ["English", "Mathematics", "Science", "Humanities", "Languages", "Technology", "Creative Arts", "Sports", "Early Years", "Commerce", "Student Support"];

interface ClassFormValues {
  name: string;
  section: string;
  stage: SchoolClass["stage"];
  room: string;
  classTeacherId: string;
  capacity: string;
  color: string;
}

function emptyClassForm(teachers: { id: string; firstName: string; lastName: string }[]): ClassFormValues {
  return {
    name: "Grade 5",
    section: "A",
    stage: "Middle School",
    room: "M-306",
    classTeacherId: teachers[0]?.id ?? "",
    capacity: "30",
    color: COLORS[0],
  };
}

export default function ClassesPage() {
  const { data, user, addClass, updateClass, addSubject, showToast } = useDemo();
  const [tab, setTab] = useState("classes");
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("all");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [classOpen, setClassOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [classValues, setClassValues] = useState<ClassFormValues>(emptyClassForm([]));
  const [classErrors, setClassErrors] = useState<Record<string, string>>({});
  const [detailClass, setDetailClass] = useState<SchoolClass | null>(null);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [subjectValues, setSubjectValues] = useState({
    name: "",
    code: "",
    department: "English",
    teacherId: "",
    classIds: [] as string[],
    periodsPerWeek: "3",
  });
  const [subjectErrors, setSubjectErrors] = useState<Record<string, string>>({});

  const classes = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.classes.filter((schoolClass) => {
      const teacher = data.teachers.find((entry) => entry.id === schoolClass.classTeacherId);
      const matchSearch =
        !query ||
        `${schoolClass.name} ${schoolClass.section}`.toLowerCase().includes(query) ||
        schoolClass.room.toLowerCase().includes(query) ||
        `${teacher?.firstName} ${teacher?.lastName}`.toLowerCase().includes(query);
      return matchSearch && (stage === "all" || schoolClass.stage === stage);
    });
  }, [data, search, stage]);

  const subjects = useMemo(() => {
    if (!data) return [];
    const query = subjectSearch.toLowerCase().trim();
    return data.subjects.filter((subject) => {
      const teacher = data.teachers.find((entry) => entry.id === subject.teacherId);
      const matchSearch =
        !query ||
        subject.name.toLowerCase().includes(query) ||
        subject.code.toLowerCase().includes(query) ||
        `${teacher?.firstName} ${teacher?.lastName}`.toLowerCase().includes(query);
      return matchSearch && (department === "all" || subject.department === department);
    });
  }, [data, department, subjectSearch]);

  if (!data || !user) return null;
  if (user.role !== "admin" && user.role !== "super-admin") return null;

  const teachingStaff = data.teachers.filter((teacher) => teacher.isTeaching && teacher.status !== "Inactive");
  const totalStudents = data.students.length;
  const averageSize = Math.round(totalStudents / Math.max(1, data.classes.length));
  const stageCounts = STAGES.map((entry) => ({
    stage: entry,
    classes: data.classes.filter((schoolClass) => schoolClass.stage === entry).length,
    students: data.students.filter((student) => {
      const schoolClass = data.classes.find((item) => item.id === student.classId);
      return schoolClass?.stage === entry;
    }).length,
  }));

  function openCreate() {
    setEditingClass(null);
    setClassValues(emptyClassForm(teachingStaff));
    setClassErrors({});
    setClassOpen(true);
  }

  function openEdit(schoolClass: SchoolClass) {
    setEditingClass(schoolClass);
    setClassValues({
      name: schoolClass.name,
      section: schoolClass.section,
      stage: schoolClass.stage,
      room: schoolClass.room,
      classTeacherId: schoolClass.classTeacherId,
      capacity: String(schoolClass.capacity),
      color: schoolClass.color,
    });
    setClassErrors({});
    setClassOpen(true);
  }

  function submitClass(event: React.FormEvent) {
    event.preventDefault();
    if (!data) return;
    const errors: Record<string, string> = {};
    if (!classValues.name.trim()) errors.name = "Class name is required.";
    if (!classValues.section.trim()) errors.section = "Section is required.";
    if (!classValues.room.trim()) errors.room = "Room is required.";
    if (!classValues.capacity || Number(classValues.capacity) < 1) errors.capacity = "Enter a valid capacity.";
    if (!classValues.classTeacherId) errors.classTeacherId = "Select a class teacher.";
    setClassErrors(errors);
    if (Object.keys(errors).length) return;
    if (editingClass) {
      updateClass(editingClass.id, {
        name: classValues.name,
        section: classValues.section,
        stage: classValues.stage,
        room: classValues.room,
        classTeacherId: classValues.classTeacherId,
        capacity: Number(classValues.capacity),
        color: classValues.color,
      });
    } else {
      addClass({
        id: `c-${Date.now()}`,
        name: classValues.name,
        section: classValues.section,
        stage: classValues.stage,
        room: classValues.room,
        classTeacherId: classValues.classTeacherId,
        capacity: Number(classValues.capacity),
        academicYear: data.settings.currentSession,
        color: classValues.color,
      });
    }
    setClassOpen(false);
    setEditingClass(null);
  }

  function submitSubject(event: React.FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!subjectValues.name.trim()) errors.name = "Subject name is required.";
    if (!subjectValues.code.trim()) errors.code = "Subject code is required.";
    if (!subjectValues.teacherId) errors.teacherId = "Choose a subject teacher.";
    if (!subjectValues.classIds.length) errors.classIds = "Select at least one class.";
    if (!subjectValues.periodsPerWeek || Number(subjectValues.periodsPerWeek) < 1) errors.periodsPerWeek = "Enter periods per week.";
    setSubjectErrors(errors);
    if (Object.keys(errors).length) return;
    addSubject({
      id: `sub-${Date.now()}`,
      name: subjectValues.name,
      code: subjectValues.code.toUpperCase(),
      department: subjectValues.department,
      teacherId: subjectValues.teacherId,
      classIds: subjectValues.classIds,
      periodsPerWeek: Number(subjectValues.periodsPerWeek),
    });
    setSubjectOpen(false);
    setSubjectValues({ name: "", code: "", department: "English", teacherId: "", classIds: [], periodsPerWeek: "3" });
  }

  const subjectColumns: Column<Subject>[] = [
    {
      key: "subject",
      header: "Subject",
      cell: (subject) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><BookOpen size={14} /></span>
          <div>
            <p className="text-[11px] font-bold text-slate-700">{subject.name}</p>
            <p className="text-[9px] text-slate-400">{subject.code} · {subject.department}</p>
          </div>
        </div>
      ),
    },
    {
      key: "teacher",
      header: "Subject teacher",
      cell: (subject) => {
        const teacher = data.teachers.find((entry) => entry.id === subject.teacherId);
        return teacher ? (
          <div className="flex items-center gap-2">
            <Avatar name={`${teacher.firstName} ${teacher.lastName}`} size="xs" />
            <div>
              <p className="text-[10.5px] font-medium text-slate-600">{teacher.firstName} {teacher.lastName}</p>
              <p className="text-[8.5px] text-slate-400">{teacher.designation}</p>
            </div>
          </div>
        ) : <span className="text-[10px] text-slate-400">Unassigned</span>;
      },
    },
    {
      key: "classes",
      header: "Classes",
      cell: (subject) => (
        <div className="flex max-w-[220px] flex-wrap gap-1">
          {subject.classIds.slice(0, 3).map((classId) => <Badge key={classId} tone="neutral" className="px-1.5 py-0.5 text-[8px]">{classLabel(data.classes, classId)}</Badge>)}
          {subject.classIds.length > 3 && <Badge tone="sky" className="px-1.5 py-0.5 text-[8px]">+{subject.classIds.length - 3}</Badge>}
        </div>
      ),
    },
    {
      key: "periods",
      header: "Periods / week",
      cell: (subject) => <span className="text-[11px] font-semibold text-slate-600">{subject.periodsPerWeek}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academic setup"
        title="Classes & subjects"
        description="The academic backbone of the school — sections, subject allocations and teaching assignments."
        actions={
          <>
            <Button variant="secondary" leftIcon={<BookOpen size={15} />} onClick={() => setSubjectOpen(true)}>Add subject</Button>
            <Button leftIcon={<Plus size={15} />} onClick={openCreate}>Add class</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><School size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{data.classes.length}</p><p className="mt-1 text-[10px] text-slate-400">Class sections</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><GraduationCap size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{totalStudents}</p><p className="mt-1 text-[10px] text-slate-400">Enrolled students</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><BookOpen size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{data.subjects.length}</p><p className="mt-1 text-[10px] text-slate-400">Subject offerings</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Users size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{averageSize}</p><p className="mt-1 text-[10px] text-slate-400">Average class size</p></div>
        </Card>
      </div>

      <Tabs
        items={[
          { id: "classes", label: "Classes & sections", icon: <School size={14} />, count: data.classes.length },
          { id: "subjects", label: "Subject catalogue", icon: <BookOpen size={14} />, count: data.subjects.length },
          { id: "stages", label: "Stage overview", icon: <Layers3 size={14} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "classes" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search class, room or class teacher…" className="w-full sm:max-w-[320px]" />
            <Select value={stage} onChange={(event) => setStage(event.target.value)} className="h-10 w-auto min-w-[150px] text-[11px]">
              <option value="all">All stages</option>
              {STAGES.map((entry) => <option key={entry}>{entry}</option>)}
            </Select>
            <p className="text-[10px] text-slate-400 sm:ml-auto">{classes.length} class sections</p>
          </div>

          {classes.length === 0 ? (
            <Card><EmptyState icon={School} title="No classes match your search" description="Try another stage or search term." /></Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {classes.map((schoolClass) => {
                const teacher = data.teachers.find((entry) => entry.id === schoolClass.classTeacherId);
                const students = data.students.filter((student) => student.classId === schoolClass.id);
                const subjectCount = data.subjects.filter((subject) => subject.classIds.includes(schoolClass.id)).length;
                const occupancy = percentage(students.length, schoolClass.capacity);
                return (
                  <Card key={schoolClass.id} interactive className="overflow-hidden">
                    <div className="relative h-16 overflow-hidden" style={{ backgroundColor: schoolClass.color }}>
                      <div className="absolute inset-0 pattern-dots opacity-30" />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent" />
                      <div className="relative flex h-full items-center justify-between px-4">
                        <div>
                          <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/70">{schoolClass.stage}</p>
                          <p className="font-display text-base font-extrabold text-white">{schoolClass.name} <span className="text-white/80">· {schoolClass.section}</span></p>
                        </div>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white backdrop-blur"><DoorOpen size={15} /></span>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {teacher && <Avatar name={`${teacher.firstName} ${teacher.lastName}`} size="sm" />}
                          <div>
                            <p className="text-[10px] text-slate-400">Class teacher</p>
                            <p className="text-[11px] font-bold text-slate-700">{teacher ? `${teacher.firstName} ${teacher.lastName}` : "Not assigned"}</p>
                          </div>
                        </div>
                        <button type="button" onClick={() => openEdit(schoolClass)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label={`Edit ${schoolClass.name}`}>
                          <Pencil size={13} />
                        </button>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50/80 p-2.5 text-center">
                        <div><p className="text-[13px] font-extrabold text-ink">{students.length}</p><p className="text-[8px] text-slate-400">Students</p></div>
                        <div><p className="text-[13px] font-extrabold text-ink">{subjectCount}</p><p className="text-[8px] text-slate-400">Subjects</p></div>
                        <div><p className="text-[13px] font-extrabold text-ink">{schoolClass.room}</p><p className="text-[8px] text-slate-400">Room</p></div>
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-[9px]">
                          <span className="text-slate-400">Capacity used</span>
                          <span className={cn("font-bold", occupancy >= 90 ? "text-amber-600" : "text-emerald-600")}>{occupancy}%</span>
                        </div>
                        <Progress value={occupancy} size="sm" barClassName={occupancy >= 90 ? "bg-amber-400" : "bg-emerald-500"} />
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => setDetailClass(schoolClass)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[9.5px] font-semibold text-slate-600 transition hover:bg-slate-50">
                          View class <ArrowRight size={10} />
                        </button>
                        <Link href={`/attendance?classId=${schoolClass.id}`} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[9.5px] font-semibold text-slate-600 transition hover:bg-slate-50">
                          Attendance
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "subjects" && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput value={subjectSearch} onChange={setSubjectSearch} placeholder="Search subject, code or teacher…" className="w-full sm:max-w-[300px]" />
              <Select value={department} onChange={(event) => setDepartment(event.target.value)} className="h-9 w-auto min-w-[150px] text-[11px]">
                <option value="all">All departments</option>
                {DEPARTMENTS.map((entry) => <option key={entry}>{entry}</option>)}
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] text-slate-400">{subjects.length} subjects</p>
              <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setSubjectOpen(true)}>Add subject</Button>
            </div>
          </div>
          <DataTable
            columns={subjectColumns}
            rows={subjects}
            rowKey={(subject) => subject.id}
            emptyTitle="No subjects found"
            emptyDescription="Try another department or search term."
          />
        </Card>
      )}

      {tab === "stages" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {stageCounts.map((stageEntry) => {
            const stageClasses = data.classes.filter((schoolClass) => schoolClass.stage === stageEntry.stage);
            return (
              <Card key={stageEntry.stage} className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-sky-600">{stageEntry.stage}</p>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-ink">{stageEntry.classes} classes · {stageEntry.students} students</h3>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Layers3 size={18} /></span>
                </div>
                <div className="mt-4 space-y-2">
                  {stageClasses.map((schoolClass) => {
                    const count = data.students.filter((student) => student.classId === schoolClass.id).length;
                    return (
                      <div key={schoolClass.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: schoolClass.color }} />
                        <p className="flex-1 text-[11px] font-semibold text-slate-600">{schoolClass.name} – {schoolClass.section}</p>
                        <p className="text-[9px] text-slate-400">{count} students</p>
                        <button type="button" onClick={() => setDetailClass(schoolClass)} className="text-[9px] font-bold text-sky-600">Open</button>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Class detail modal */}
      <Modal
        open={!!detailClass}
        onClose={() => setDetailClass(null)}
        size="lg"
        title={detailClass ? `${detailClass.name} – ${detailClass.section}` : ""}
        description={detailClass ? `${detailClass.stage} · Room ${detailClass.room} · Capacity ${detailClass.capacity}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetailClass(null)}>Close</Button>
            {detailClass && <Button leftIcon={<Pencil size={14} />} onClick={() => { openEdit(detailClass); setDetailClass(null); }}>Edit class</Button>}
          </>
        }
      >
        {detailClass && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-sky-50 p-3"><p className="text-[9px] text-sky-700/70">Students</p><p className="mt-1 font-display text-lg font-extrabold text-sky-800">{data.students.filter((student) => student.classId === detailClass.id).length}</p></div>
              <div className="rounded-xl bg-violet-50 p-3"><p className="text-[9px] text-violet-700/70">Subjects</p><p className="mt-1 font-display text-lg font-extrabold text-violet-800">{data.subjects.filter((subject) => subject.classIds.includes(detailClass.id)).length}</p></div>
              <div className="rounded-xl bg-emerald-50 p-3"><p className="text-[9px] text-emerald-700/70">Available seats</p><p className="mt-1 font-display text-lg font-extrabold text-emerald-800">{Math.max(0, detailClass.capacity - data.students.filter((student) => student.classId === detailClass.id).length)}</p></div>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">Class roster</p>
              <div className="max-h-[260px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                {data.students
                  .filter((student) => student.classId === detailClass.id)
                  .slice(0, 12)
                  .map((student) => (
                    <Link key={student.id} href={`/students/view?id=${student.id}`} className="flex items-center gap-2.5 px-3 py-2 transition hover:bg-sky-50/40">
                      <Avatar name={`${student.firstName} ${student.lastName}`} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10.5px] font-semibold text-slate-700">{student.firstName} {student.lastName}</p>
                        <p className="text-[8.5px] text-slate-400">Roll {student.rollNo} · {student.admissionNo}</p>
                      </div>
                      <ArrowRight size={11} className="text-slate-300" />
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Class form */}
      <Modal
        open={classOpen}
        onClose={() => setClassOpen(false)}
        size="lg"
        title={editingClass ? "Edit class" : "Create a class"}
        description="Sections, capacity and the class teacher assigned to this group."
        footer={
          <>
            <Button variant="secondary" onClick={() => setClassOpen(false)}>Cancel</Button>
            <Button type="submit" form="class-form" leftIcon={<School size={15} />}>{editingClass ? "Save changes" : "Create class"}</Button>
          </>
        }
      >
        <form id="class-form" onSubmit={submitClass} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Class name" required error={classErrors.name}>
              <Input value={classValues.name} onChange={(event) => setClassValues((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Grade 5" invalid={!!classErrors.name} />
            </Field>
            <Field label="Section" required error={classErrors.section}>
              <Input value={classValues.section} onChange={(event) => setClassValues((current) => ({ ...current, section: event.target.value }))} placeholder="A" invalid={!!classErrors.section} />
            </Field>
            <Field label="Stage">
              <Select value={classValues.stage} onChange={(event) => setClassValues((current) => ({ ...current, stage: event.target.value as SchoolClass["stage"] }))}>
                {STAGES.map((entry) => <option key={entry}>{entry}</option>)}
              </Select>
            </Field>
            <Field label="Room" required error={classErrors.room}>
              <Input value={classValues.room} onChange={(event) => setClassValues((current) => ({ ...current, room: event.target.value }))} placeholder="e.g. M-306" invalid={!!classErrors.room} />
            </Field>
            <Field label="Class teacher" required error={classErrors.classTeacherId}>
              <Select value={classValues.classTeacherId} onChange={(event) => setClassValues((current) => ({ ...current, classTeacherId: event.target.value }))} invalid={!!classErrors.classTeacherId}>
                <option value="">Select a teacher</option>
                {teachingStaff.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName} · {teacher.department}</option>)}
              </Select>
            </Field>
            <Field label="Capacity" required error={classErrors.capacity}>
              <Input type="number" min={1} max={60} value={classValues.capacity} onChange={(event) => setClassValues((current) => ({ ...current, capacity: event.target.value }))} invalid={!!classErrors.capacity} />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Class colour</p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setClassValues((current) => ({ ...current, color }))}
                  className={cn("h-8 w-8 rounded-lg transition", classValues.color === color ? "ring-2 ring-ink ring-offset-2" : "hover:scale-105")}
                  style={{ backgroundColor: color }}
                  aria-label={`Choose colour ${color}`}
                />
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* Subject form */}
      <Modal
        open={subjectOpen}
        onClose={() => setSubjectOpen(false)}
        size="lg"
        title="Add a subject"
        description="Create a subject offering and assign it to classes and a teacher."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSubjectOpen(false)}>Cancel</Button>
            <Button type="submit" form="subject-form" leftIcon={<BookOpen size={15} />}>Add subject</Button>
          </>
        }
      >
        <form id="subject-form" onSubmit={submitSubject} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Subject name" required error={subjectErrors.name}>
              <Input value={subjectValues.name} onChange={(event) => setSubjectValues((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Environmental Science" invalid={!!subjectErrors.name} />
            </Field>
            <Field label="Subject code" required error={subjectErrors.code}>
              <Input value={subjectValues.code} onChange={(event) => setSubjectValues((current) => ({ ...current, code: event.target.value }))} placeholder="e.g. ENV" invalid={!!subjectErrors.code} />
            </Field>
            <Field label="Department">
              <Select value={subjectValues.department} onChange={(event) => setSubjectValues((current) => ({ ...current, department: event.target.value }))}>
                {DEPARTMENTS.map((entry) => <option key={entry}>{entry}</option>)}
              </Select>
            </Field>
            <Field label="Periods per week" required error={subjectErrors.periodsPerWeek}>
              <Input type="number" min={1} max={10} value={subjectValues.periodsPerWeek} onChange={(event) => setSubjectValues((current) => ({ ...current, periodsPerWeek: event.target.value }))} invalid={!!subjectErrors.periodsPerWeek} />
            </Field>
            <Field label="Subject teacher" required error={subjectErrors.teacherId} className="sm:col-span-2">
              <Select value={subjectValues.teacherId} onChange={(event) => setSubjectValues((current) => ({ ...current, teacherId: event.target.value }))} invalid={!!subjectErrors.teacherId}>
                <option value="">Select a teacher</option>
                {teachingStaff.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.firstName} {teacher.lastName} · {teacher.department}</option>)}
              </Select>
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Classes <span className="text-rose-500">*</span></p>
            {subjectErrors.classIds && <p className="mb-1 text-[10px] font-medium text-rose-600">{subjectErrors.classIds}</p>}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
              {data.classes.map((schoolClass) => {
                const active = subjectValues.classIds.includes(schoolClass.id);
                return (
                  <button
                    key={schoolClass.id}
                    type="button"
                    onClick={() => setSubjectValues((current) => ({ ...current, classIds: active ? current.classIds.filter((id) => id !== schoolClass.id) : [...current.classIds, schoolClass.id] }))}
                    className={cn("rounded-lg border px-2 py-1 text-[9px] font-medium transition", active ? "border-sky-200 bg-sky-100 text-sky-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}
                  >
                    {schoolClass.name} {schoolClass.section}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <Sparkles size={14} className="mt-0.5 shrink-0 text-sky-600" />
            <p className="text-[9.5px] leading-relaxed text-sky-800/70">New subjects become available in the timetable and homework modules immediately.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
