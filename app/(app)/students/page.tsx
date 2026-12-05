"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Download,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  MoveUpRight,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Guardian, Student } from "@/lib/types";
import {
  classLabel,
  cn,
  formatCurrency,
  formatDate,
  getGreeting,
  initials,
  percentage,
  toISODate,
} from "@/lib/utils";
import { getStudentAttendance } from "@/lib/analytics";
import { downloadCsv } from "@/lib/analytics";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Progress,
  buttonStyles,
} from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/data-table";
import { SearchInput, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";

type SortKey = "name-asc" | "name-desc" | "class" | "newest" | "attendance";

interface StudentFormValues {
  firstName: string;
  lastName: string;
  dob: string;
  gender: Student["gender"];
  classId: string;
  rollNo: string;
  admissionDate: string;
  address: string;
  phone: string;
  email: string;
  bloodGroup: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail: string;
  guardianOccupation: string;
  previousSchool: string;
  status: Student["status"];
  house: string;
  medicalNotes: string;
}

const HOUSES = ["Aravalli", "Nilgiri", "Everest", "Vindhya"];

function emptyForm(classId: string, admissionDate: string): StudentFormValues {
  return {
    firstName: "",
    lastName: "",
    dob: "",
    gender: "Male",
    classId,
    rollNo: "",
    admissionDate,
    address: "",
    phone: "",
    email: "",
    bloodGroup: "O+",
    guardianName: "",
    guardianRelation: "Mother",
    guardianPhone: "",
    guardianEmail: "",
    guardianOccupation: "",
    previousSchool: "",
    status: "Active",
    house: "Everest",
    medicalNotes: "",
  };
}

function studentToForm(student: Student): StudentFormValues {
  return {
    firstName: student.firstName,
    lastName: student.lastName,
    dob: student.dob,
    gender: student.gender,
    classId: student.classId,
    rollNo: String(student.rollNo),
    admissionDate: student.admissionDate,
    address: student.address,
    phone: student.phone,
    email: student.email,
    bloodGroup: student.bloodGroup,
    guardianName: student.guardian.name,
    guardianRelation: student.guardian.relation,
    guardianPhone: student.guardian.phone,
    guardianEmail: student.guardian.email,
    guardianOccupation: student.guardian.occupation,
    previousSchool: student.previousSchool,
    status: student.status,
    house: student.house,
    medicalNotes: student.medicalNotes ?? "",
  };
}

function nextAcademicYear(session: string) {
  const match = session.match(/(\d{4})/);
  if (!match) return session;
  const start = Number(match[1]) + 1;
  return `${start}–${String(start + 1).slice(-2)}`;
}

function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-slate-100 pb-5 last:border-0 last:pb-0">
      <h3 className="text-xs font-bold text-slate-700">{title}</h3>
      {description && <p className="mt-0.5 text-[10px] text-slate-400">{description}</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function StudentFormModal({
  open,
  onClose,
  student,
  nextAdmissionNo,
  defaultClassId,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  student: Student | null;
  nextAdmissionNo: string;
  defaultClassId: string;
  onSave: (values: StudentFormValues, student: Student | null) => void;
}) {
  const { data } = useDemo();
  const [values, setValues] = useState<StudentFormValues>(emptyForm(defaultClassId, toISODate(new Date())));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (student) setValues(studentToForm(student));
    else setValues(emptyForm(defaultClassId, toISODate(new Date())));
    setErrors({});
  }, [open, student, defaultClassId]);

  if (!data) return null;

  function set<K extends keyof StudentFormValues>(key: K, value: StudentFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!values.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!values.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!values.dob) nextErrors.dob = "Date of birth is required.";
    if (!values.classId) nextErrors.classId = "Select a class.";
    if (!values.rollNo || Number(values.rollNo) <= 0) nextErrors.rollNo = "Enter a valid roll number.";
    if (!values.guardianName.trim()) nextErrors.guardianName = "Guardian name is required.";
    if (!values.guardianPhone.trim()) nextErrors.guardianPhone = "Guardian phone is required.";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = "Enter a valid email.";
    if (values.guardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.guardianEmail)) nextErrors.guardianEmail = "Enter a valid email.";
    if (!values.address.trim()) nextErrors.address = "Address is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSave(values, student);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={student ? "Edit student profile" : "Add a new student"}
      description={student ? `Update ${student.firstName}'s personal, academic and guardian details.` : "Create a complete student record for the current academic session."}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="student-form" leftIcon={<UserPlus size={15} />}>
            {student ? "Save changes" : "Add student"}
          </Button>
        </>
      }
    >
      <form id="student-form" onSubmit={submit} className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/50 p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
            <GraduationCap size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Admission ID</p>
            <p className="mt-0.5 text-sm font-bold tracking-wide text-ink">{student?.admissionNo ?? nextAdmissionNo}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-medium text-slate-400">Academic year</p>
            <p className="text-[11px] font-semibold text-slate-600">{student?.academicYear ?? data.settings.currentSession}</p>
          </div>
        </div>

        <FormSection title="Student information" description="Core identity and personal details.">
          <Field label="First name" required error={errors.firstName} htmlFor="firstName">
            <Input id="firstName" value={values.firstName} onChange={(event) => set("firstName", event.target.value)} invalid={!!errors.firstName} placeholder="e.g. Aarav" />
          </Field>
          <Field label="Last name" required error={errors.lastName} htmlFor="lastName">
            <Input id="lastName" value={values.lastName} onChange={(event) => set("lastName", event.target.value)} invalid={!!errors.lastName} placeholder="e.g. Mehta" />
          </Field>
          <Field label="Date of birth" required error={errors.dob} htmlFor="dob">
            <Input id="dob" type="date" value={values.dob} onChange={(event) => set("dob", event.target.value)} invalid={!!errors.dob} max={toISODate(new Date())} />
          </Field>
          <Field label="Gender" required htmlFor="gender">
            <Select id="gender" value={values.gender} onChange={(event) => set("gender", event.target.value as Student["gender"])}>
              <option>Male</option>
              <option>Female</option>
            </Select>
          </Field>
          <Field label="Blood group" htmlFor="bloodGroup">
            <Select id="bloodGroup" value={values.bloodGroup} onChange={(event) => set("bloodGroup", event.target.value)}>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <option key={group}>{group}</option>)}
            </Select>
          </Field>
          <Field label="House" htmlFor="house">
            <Select id="house" value={values.house} onChange={(event) => set("house", event.target.value)}>
              {HOUSES.map((house) => <option key={house}>{house}</option>)}
            </Select>
          </Field>
        </FormSection>

        <FormSection title="Academic details" description="Class allocation and enrollment information.">
          <Field label="Class & section" required error={errors.classId} htmlFor="classId">
            <Select id="classId" value={values.classId} onChange={(event) => set("classId", event.target.value)} invalid={!!errors.classId}>
              <option value="">Select class</option>
              {data.classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>
              ))}
            </Select>
          </Field>
          <Field label="Roll number" required error={errors.rollNo} htmlFor="rollNo">
            <Input id="rollNo" type="number" min={1} value={values.rollNo} onChange={(event) => set("rollNo", event.target.value)} invalid={!!errors.rollNo} placeholder="e.g. 12" />
          </Field>
          <Field label="Admission date" required htmlFor="admissionDate">
            <Input id="admissionDate" type="date" value={values.admissionDate} onChange={(event) => set("admissionDate", event.target.value)} />
          </Field>
          <Field label="Previous school" htmlFor="previousSchool">
            <Input id="previousSchool" value={values.previousSchool} onChange={(event) => set("previousSchool", event.target.value)} placeholder="Optional" />
          </Field>
          <Field label="Enrollment status" htmlFor="status">
            <Select id="status" value={values.status} onChange={(event) => set("status", event.target.value as Student["status"])}>
              <option>Active</option>
              <option>Inactive</option>
            </Select>
          </Field>
          <Field label="Medical / learning notes" hint="Optional" className="sm:col-span-2 lg:col-span-1" htmlFor="medicalNotes">
            <Input id="medicalNotes" value={values.medicalNotes} onChange={(event) => set("medicalNotes", event.target.value)} placeholder="No known allergies" />
          </Field>
        </FormSection>

        <FormSection title="Contact details" description="How the school reaches the student and family.">
          <Field label="Student email" error={errors.email} htmlFor="studentEmail" className="lg:col-span-1">
            <Input id="studentEmail" type="email" value={values.email} onChange={(event) => set("email", event.target.value)} invalid={!!errors.email} placeholder="student@email.com" />
          </Field>
          <Field label="Phone" htmlFor="studentPhone">
            <Input id="studentPhone" value={values.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+1 (415) 555-0100" />
          </Field>
          <Field label="Residential address" required error={errors.address} htmlFor="address" className="lg:col-span-1">
            <Input id="address" value={values.address} onChange={(event) => set("address", event.target.value)} invalid={!!errors.address} placeholder="House, street, city" />
          </Field>
        </FormSection>

        <FormSection title="Parent / guardian" description="Primary point of contact for the student.">
          <Field label="Guardian name" required error={errors.guardianName} htmlFor="guardianName">
            <Input id="guardianName" value={values.guardianName} onChange={(event) => set("guardianName", event.target.value)} invalid={!!errors.guardianName} placeholder="e.g. Priya Mehta" />
          </Field>
          <Field label="Relationship" htmlFor="guardianRelation">
            <Select id="guardianRelation" value={values.guardianRelation} onChange={(event) => set("guardianRelation", event.target.value)}>
              <option>Mother</option>
              <option>Father</option>
              <option>Guardian</option>
              <option>Grandparent</option>
            </Select>
          </Field>
          <Field label="Guardian phone" required error={errors.guardianPhone} htmlFor="guardianPhone">
            <Input id="guardianPhone" value={values.guardianPhone} onChange={(event) => set("guardianPhone", event.target.value)} invalid={!!errors.guardianPhone} placeholder="+1 (415) 555-0100" />
          </Field>
          <Field label="Guardian email" error={errors.guardianEmail} htmlFor="guardianEmail">
            <Input id="guardianEmail" type="email" value={values.guardianEmail} onChange={(event) => set("guardianEmail", event.target.value)} invalid={!!errors.guardianEmail} placeholder="parent@email.com" />
          </Field>
          <Field label="Occupation" htmlFor="guardianOccupation">
            <Input id="guardianOccupation" value={values.guardianOccupation} onChange={(event) => set("guardianOccupation", event.target.value)} placeholder="e.g. Product Designer" />
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}

export default function StudentsPage() {
  const router = useRouter();
  const { data, user, addStudent, updateStudent, deleteStudent, promoteStudents, showToast } = useDemo();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("name-asc");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [promotionOpen, setPromotionOpen] = useState(false);
  const [promotionFrom, setPromotionFrom] = useState("c10");
  const [promotionTo, setPromotionTo] = useState("c12");
  const pageSize = 10;

  const isManager = user?.role === "super-admin" || user?.role === "admin";
  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const teacherClassIds = teacher?.classIds ?? [];

  useEffect(() => {
    if (!isManager) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      setEditing(null);
      setFormOpen(true);
      window.history.replaceState({}, "", "/students");
    }
  }, [isManager]);

  const scopedStudents = useMemo(() => {
    if (!data) return [];
    if (user?.role === "teacher") {
      return data.students.filter((student) => teacherClassIds.includes(student.classId));
    }
    return data.students;
  }, [data, teacherClassIds, user?.role]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    const result = scopedStudents.filter((student) => {
      const classMatch = classFilter === "all" || student.classId === classFilter;
      const statusMatch = statusFilter === "all" || student.status === statusFilter;
      const searchMatch =
        !query ||
        `${student.firstName} ${student.lastName}`.toLowerCase().includes(query) ||
        student.admissionNo.toLowerCase().includes(query) ||
        student.guardian.name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query);
      return classMatch && statusMatch && searchMatch;
    });
    return result.sort((a, b) => {
      if (sortBy === "name-asc") return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
      if (sortBy === "name-desc") return `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`);
      if (sortBy === "class") return a.classId.localeCompare(b.classId) || a.rollNo - b.rollNo;
      if (sortBy === "newest") return b.admissionDate.localeCompare(a.admissionDate);
      return getStudentAttendance(data.attendance, b.id).percentage - getStudentAttendance(data.attendance, a.id).percentage;
    });
  }, [classFilter, data, scopedStudents, search, sortBy, statusFilter]);

  useEffect(() => setPage(1), [search, classFilter, statusFilter, sortBy]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (!data || !user) return null;

  const nextAdmissionNo = `BFIS/${new Date().getFullYear()}/${String(data.students.length + 1).padStart(4, "0")}`;
  const nextRoll = (classId: string) => String(data.students.filter((student) => student.classId === classId).length + 1);
  const activeStudents = scopedStudents.filter((student) => student.status === "Active").length;
  const newStudents = scopedStudents.filter((student) => new Date(`${student.admissionDate}T00:00:00`).getFullYear() === new Date().getFullYear()).length;
  const avgAttendance = scopedStudents.length
    ? Math.round(scopedStudents.reduce((sum, student) => sum + getStudentAttendance(data.attendance, student.id).percentage, 0) / scopedStudents.length * 10) / 10
    : 0;
  const femaleCount = scopedStudents.filter((student) => student.gender === "Female").length;

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setFormOpen(true);
  }

  function saveStudent(values: StudentFormValues, student: Student | null) {
    if (!data) return;
    const guardian: Guardian = {
      name: values.guardianName,
      relation: values.guardianRelation,
      phone: values.guardianPhone,
      email: values.guardianEmail,
      occupation: values.guardianOccupation || "—",
    };
    if (student) {
      updateStudent(student.id, {
        firstName: values.firstName,
        lastName: values.lastName,
        dob: values.dob,
        gender: values.gender,
        classId: values.classId,
        rollNo: Number(values.rollNo),
        admissionDate: values.admissionDate,
        address: values.address,
        phone: values.phone,
        email: values.email,
        bloodGroup: values.bloodGroup,
        guardian,
        previousSchool: values.previousSchool || "—",
        status: values.status,
        house: values.house,
        medicalNotes: values.medicalNotes,
      });
    } else {
      addStudent({
        admissionNo: nextAdmissionNo,
        firstName: values.firstName,
        lastName: values.lastName,
        dob: values.dob,
        gender: values.gender,
        classId: values.classId,
        rollNo: Number(values.rollNo),
        academicYear: data.settings.currentSession,
        admissionDate: values.admissionDate,
        address: values.address,
        phone: values.phone,
        email: values.email,
        bloodGroup: values.bloodGroup,
        guardian,
        previousSchool: values.previousSchool || "—",
        status: values.status,
        transportRouteId: undefined,
        house: values.house,
        medicalNotes: values.medicalNotes,
      });
    }
    setFormOpen(false);
    setEditing(null);
  }

  function exportStudents() {
    if (!data) return;
    downloadCsv("bright-future-students.csv", filtered.map((student) => ({
      "Admission ID": student.admissionNo,
      Name: `${student.firstName} ${student.lastName}`,
      Class: classLabel(data.classes, student.classId),
      Roll: student.rollNo,
      Gender: student.gender,
      "Date of birth": student.dob,
      Guardian: student.guardian.name,
      "Guardian phone": student.guardian.phone,
      Email: student.email,
      Status: student.status,
      "Academic year": student.academicYear,
    })));
    showToast(`${filtered.length} student records exported to CSV.`);
  }

  function confirmPromotion() {
    if (!data) return;
    if (promotionFrom === promotionTo) {
      showToast("Choose a different target class for promotion.", "error");
      return;
    }
    promoteStudents(promotionFrom, promotionTo, nextAcademicYear(data.settings.currentSession));
    setPromotionOpen(false);
  }

  const columns: Column<Student>[] = [
    {
      key: "student",
      header: "Student",
      cell: (student) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-700">{student.firstName} {student.lastName}</p>
            <p className="mt-0.5 text-[9px] font-medium text-slate-400">{student.admissionNo}</p>
          </div>
        </div>
      ),
    },
    {
      key: "class",
      header: "Class",
      cell: (student) => (
        <div>
          <p className="text-xs font-semibold text-slate-600">{classLabel(data.classes, student.classId)}</p>
          <p className="mt-0.5 text-[9px] text-slate-400">Roll {student.rollNo} · {student.house} House</p>
        </div>
      ),
    },
    {
      key: "guardian",
      header: "Guardian",
      cell: (student) => (
        <div>
          <p className="text-xs font-medium text-slate-600">{student.guardian.name}</p>
          <p className="mt-0.5 text-[9px] text-slate-400">{student.guardian.relation} · {student.guardian.phone}</p>
        </div>
      ),
    },
    {
      key: "attendance",
      header: "Attendance",
      cell: (student) => {
        const attendance = getStudentAttendance(data.attendance, student.id);
        return (
          <div className="w-24">
            <div className="mb-1 flex items-center justify-between">
              <span className={cn("text-[10px] font-bold", attendance.percentage >= 90 ? "text-emerald-600" : "text-amber-600")}>{attendance.percentage}%</span>
            </div>
            <Progress value={attendance.percentage} size="sm" barClassName={attendance.percentage >= 90 ? "bg-emerald-500" : "bg-amber-500"} />
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (student) => (
        <Badge tone={student.status === "Active" ? "success" : "danger"} dot>{student.status}</Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      className: "text-right",
      cell: (student) => (
        <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
          <button type="button" onClick={() => router.push(`/students/view?id=${student.id}`)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600" aria-label={`View ${student.firstName}'s profile`}>
            <Eye size={14} />
          </button>
          {isManager && (
            <>
              <button type="button" onClick={() => openEdit(student)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label={`Edit ${student.firstName}`}>
                <Pencil size={14} />
              </button>
              <button type="button" onClick={() => setDeleteTarget(student)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${student.firstName}`}>
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student management"
        title={isManager ? "Students" : "My students"}
        description={isManager ? "Every learner, from admission to graduation — organised in one place." : "View the students enrolled in your assigned classes."}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Download size={15} />} onClick={exportStudents}>
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </Button>
            {isManager && (
              <>
                <Button variant="secondary" leftIcon={<MoveUpRight size={15} />} onClick={() => setPromotionOpen(true)}>
                  <span className="hidden sm:inline">Promote class</span>
                  <span className="sm:hidden">Promote</span>
                </Button>
                <Button leftIcon={<Plus size={15} />} onClick={openCreate}>Add student</Button>
              </>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Users size={19} /></span>
          <div>
            <p className="font-display text-xl font-extrabold leading-none text-ink">{scopedStudents.length}</p>
            <p className="mt-1 text-[10px] text-slate-400">Total students</p>
          </div>
          <span className="ml-auto hidden rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 sm:block">+{newStudents}</span>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><UserCheck size={19} /></span>
          <div>
            <p className="font-display text-xl font-extrabold leading-none text-ink">{activeStudents}</p>
            <p className="mt-1 text-[10px] text-slate-400">Active enrollments</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><GraduationCap size={19} /></span>
          <div>
            <p className="font-display text-xl font-extrabold leading-none text-ink">{avgAttendance}%</p>
            <p className="mt-1 text-[10px] text-slate-400">Average attendance</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><UserX size={19} /></span>
          <div>
            <p className="font-display text-xl font-extrabold leading-none text-ink">{percentage(femaleCount, scopedStudents.length)}%</p>
            <p className="mt-1 text-[10px] text-slate-400">Female students</p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search by name, admission ID or guardian…" className="w-full sm:max-w-[300px]" />
            <div className="flex flex-wrap items-center gap-2">
              <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-9 w-auto min-w-[130px] text-[11px]">
                <option value="all">All classes</option>
                {data.classes
                  .filter((schoolClass) => !teacher || teacherClassIds.includes(schoolClass.id))
                  .map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
              </Select>
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 w-auto min-w-[110px] text-[11px]">
                <option value="all">All statuses</option>
                <option>Active</option>
                <option>Inactive</option>
              </Select>
              <Select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortKey)} className="h-9 w-auto min-w-[130px] text-[11px]">
                <option value="name-asc">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
                <option value="class">Class & roll</option>
                <option value="newest">Newest admission</option>
                <option value="attendance">Attendance</option>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <FileSpreadsheet size={13} />
            {filtered.length} matching records
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={paged}
          rowKey={(student) => student.id}
          onRowClick={(student) => router.push(`/students/view?id=${student.id}`)}
          emptyTitle="No students match your filters"
          emptyDescription="Try a different search term, class or status."
          footer={
            <Pagination page={page} totalPages={totalPages} onChange={setPage} total={filtered.length} pageSize={pageSize} />
          }
        />
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <LinkCard
          icon={UserPlus}
          title="Admissions ready"
          value={`${data.students.filter((student) => student.admissionDate >= `${new Date().getFullYear()}-01-01`).length} new records`}
          detail="Applications converted this year"
          href="/reports"
        />
        <LinkCard
          icon={ArrowUpRight}
          title="Promote with confidence"
          value="Session rollover"
          detail="Move a class into the next academic year"
          onClick={() => setPromotionOpen(true)}
        />
        <LinkCard
          icon={FileSpreadsheet}
          title="Export for your records"
          value="CSV reports"
          detail="Download filtered student data"
          onClick={exportStudents}
        />
      </div>

      <StudentFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        student={editing}
        nextAdmissionNo={nextAdmissionNo}
        defaultClassId={editing?.classId ?? "c10"}
        onSave={saveStudent}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteStudent(deleteTarget.id)}
        title="Delete this student record?"
        description={`This will permanently remove ${deleteTarget?.firstName ?? "the student"}'s profile, attendance, results and fee records from the demo database.`}
        confirmLabel="Delete student"
      />

      <Modal
        open={promotionOpen}
        onClose={() => setPromotionOpen(false)}
        title="Promote students"
        description="Move an entire class into the next academic session."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPromotionOpen(false)}>Cancel</Button>
            <Button onClick={confirmPromotion} leftIcon={<MoveUpRight size={15} />}>Promote students</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
            <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><MoveUpRight size={14} /></span>
            <div>
              <p className="text-[11px] font-bold text-amber-900">Session rollover</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-amber-800/70">
                All active students in the source class will move to the target class and be renumbered. This action can be undone with “Reset demo data”.
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Promote from" required>
              <Select value={promotionFrom} onChange={(event) => setPromotionFrom(event.target.value)}>
                {data.classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section} ({data.students.filter((student) => student.classId === schoolClass.id).length})</option>)}
              </Select>
            </Field>
            <Field label="Promote to" required>
              <Select value={promotionTo} onChange={(event) => setPromotionTo(event.target.value)}>
                {data.classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
              </Select>
            </Field>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Students to promote</span>
              <span className="font-bold text-slate-800">{data.students.filter((student) => student.classId === promotionFrom).length}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">New academic year</span>
              <span className="font-bold text-slate-800">{nextAcademicYear(data.settings.currentSession)}</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function LinkCard({
  icon: Icon,
  title,
  value,
  detail,
  href,
  onClick,
}: {
  icon: typeof Users;
  title: string;
  value: string;
  detail: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon size={15} /></span>
      <div className="mt-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">{title}</p>
        <p className="mt-1 text-xs font-bold text-slate-700">{value}</p>
        <p className="mt-0.5 text-[9px] text-slate-400">{detail}</p>
      </div>
    </>
  );
  if (href) {
    return <a href={href} className="group rounded-xl border border-slate-200/70 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">{content}</a>;
  }
  return <button type="button" onClick={onClick} className="rounded-xl border border-slate-200/70 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">{content}</button>;
}
