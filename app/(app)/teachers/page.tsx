"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BriefcaseBusiness,
  CalendarCheck2,
  Download,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Teacher } from "@/lib/types";
import { getTeacherAttendance } from "@/lib/analytics";
import { downloadCsv } from "@/lib/analytics";
import {
  classLabel,
  cn,
  formatCurrency,
  formatDate,
  percentage,
  toISODate,
} from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  PageHeader,
  Progress,
} from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Field, Input, SearchInput, Select, Textarea } from "@/components/ui/form";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";

interface StaffFormValues {
  firstName: string;
  lastName: string;
  designation: string;
  department: string;
  qualification: string;
  email: string;
  phone: string;
  address: string;
  joiningDate: string;
  salary: string;
  gender: Teacher["gender"];
  employmentType: Teacher["employmentType"];
  status: Teacher["status"];
  isTeaching: boolean;
  subjects: string[];
  classIds: string[];
}

const DEPARTMENTS = [
  "English",
  "Mathematics",
  "Science",
  "Humanities",
  "Languages",
  "Technology",
  "Creative Arts",
  "Sports",
  "Early Years",
  "Primary",
  "Commerce",
  "Student Support",
  "Finance & Operations",
  "Administration",
  "People & Culture",
  "Library",
  "Operations",
];
const DESIGNATIONS = [
  "Teacher",
  "Senior Teacher",
  "Department Head",
  "Coordinator",
  "Counsellor",
  "Administrator",
  "Finance Officer",
  "Librarian",
  "IT Administrator",
  "Transport Coordinator",
];
const SUBJECT_OPTIONS = [
  "English Language", "English Literature", "Mathematics", "Science", "Physics", "Chemistry",
  "Biology", "Computer Science", "Social Studies", "Geography", "History", "Hindi", "French",
  "Arabic", "Art & Design", "Music", "Physical Education", "Business Studies", "Economics",
  "Psychology", "Global Perspectives", "Early Literacy", "Early Numeracy", "Wellbeing",
];

function emptyForm(): StaffFormValues {
  return {
    firstName: "",
    lastName: "",
    designation: "Teacher",
    department: "English",
    qualification: "",
    email: "",
    phone: "",
    address: "",
    joiningDate: toISODate(new Date()),
    salary: "5000",
    gender: "Female",
    employmentType: "Full-time",
    status: "Active",
    isTeaching: true,
    subjects: [],
    classIds: [],
  };
}

function teacherToForm(teacher: Teacher): StaffFormValues {
  return {
    firstName: teacher.firstName,
    lastName: teacher.lastName,
    designation: teacher.designation,
    department: teacher.department,
    qualification: teacher.qualification,
    email: teacher.email,
    phone: teacher.phone,
    address: teacher.address,
    joiningDate: teacher.joiningDate,
    salary: String(teacher.salary),
    gender: teacher.gender,
    employmentType: teacher.employmentType,
    status: teacher.status,
    isTeaching: teacher.isTeaching,
    subjects: teacher.subjects,
    classIds: teacher.classIds,
  };
}

function StaffFormModal({
  open,
  onClose,
  employee,
  employeeNo,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  employee: Teacher | null;
  employeeNo: string;
  onSave: (values: StaffFormValues, employee: Teacher | null) => void;
}) {
  const { data } = useDemo();
  const [values, setValues] = useState<StaffFormValues>(emptyForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setValues(employee ? teacherToForm(employee) : emptyForm());
    setErrors({});
  }, [employee, open]);

  if (!data) return null;

  function set<K extends keyof StaffFormValues>(key: K, value: StaffFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!values.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!values.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!values.designation.trim()) nextErrors.designation = "Designation is required.";
    if (!values.department) nextErrors.department = "Department is required.";
    if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = "Enter a valid email.";
    if (!values.phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!values.address.trim()) nextErrors.address = "Address is required.";
    if (!values.joiningDate) nextErrors.joiningDate = "Joining date is required.";
    if (!values.salary || Number(values.salary) <= 0) nextErrors.salary = "Enter a valid salary.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave(values, employee);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={employee ? "Edit staff profile" : "Add a staff member"}
      description={employee ? `Update ${employee.firstName}'s employment and contact details.` : "Add a teacher or operations team member to the staff directory."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="staff-form" leftIcon={<UserPlus size={15} />}>{employee ? "Save changes" : "Add staff member"}</Button>
        </>
      }
    >
      <form id="staff-form" onSubmit={submit} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-100 bg-sky-50/50 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm"><BriefcaseBusiness size={18} /></span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Employee ID</p>
              <p className="mt-0.5 text-sm font-bold tracking-wide text-ink">{employee?.employeeNo ?? employeeNo}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => set("isTeaching", true)}
              className={cn("rounded-lg px-3 py-1.5 text-[10px] font-semibold transition", values.isTeaching ? "bg-ink text-white" : "bg-white text-slate-500")}
            >
              Teaching staff
            </button>
            <button
              type="button"
              onClick={() => { set("isTeaching", false); set("subjects", []); set("classIds", []); }}
              className={cn("rounded-lg px-3 py-1.5 text-[10px] font-semibold transition", !values.isTeaching ? "bg-ink text-white" : "bg-white text-slate-500")}
            >
              Operations staff
            </button>
          </div>
        </div>

        <section className="border-b border-slate-100 pb-5">
          <h3 className="text-xs font-bold text-slate-700">Personal information</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="First name" required error={errors.firstName}>
              <Input value={values.firstName} onChange={(event) => set("firstName", event.target.value)} invalid={!!errors.firstName} placeholder="e.g. Sarah" />
            </Field>
            <Field label="Last name" required error={errors.lastName}>
              <Input value={values.lastName} onChange={(event) => set("lastName", event.target.value)} invalid={!!errors.lastName} placeholder="e.g. Mitchell" />
            </Field>
            <Field label="Gender">
              <Select value={values.gender} onChange={(event) => set("gender", event.target.value as Teacher["gender"])}>
                <option>Female</option>
                <option>Male</option>
              </Select>
            </Field>
            <Field label="Email address" required error={errors.email}>
              <Input type="email" value={values.email} onChange={(event) => set("email", event.target.value)} invalid={!!errors.email} placeholder="name@brightfuture.edu" />
            </Field>
            <Field label="Phone number" required error={errors.phone}>
              <Input value={values.phone} onChange={(event) => set("phone", event.target.value)} invalid={!!errors.phone} placeholder="+1 (415) 555-0100" />
            </Field>
            <Field label="Residential address" required error={errors.address} className="sm:col-span-2 lg:col-span-1">
              <Input value={values.address} onChange={(event) => set("address", event.target.value)} invalid={!!errors.address} placeholder="Street, city" />
            </Field>
          </div>
        </section>

        <section className="border-b border-slate-100 pb-5">
          <h3 className="text-xs font-bold text-slate-700">Employment details</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Designation" required error={errors.designation}>
              <Input value={values.designation} onChange={(event) => set("designation", event.target.value)} invalid={!!errors.designation} placeholder="e.g. Senior English Teacher" list="designation-options" />
              <datalist id="designation-options">{DESIGNATIONS.map((designation) => <option key={designation} value={designation} />)}</datalist>
            </Field>
            <Field label="Department" required error={errors.department}>
              <Select value={values.department} onChange={(event) => set("department", event.target.value)} invalid={!!errors.department}>
                {DEPARTMENTS.map((department) => <option key={department}>{department}</option>)}
              </Select>
            </Field>
            <Field label="Qualification">
              <Input value={values.qualification} onChange={(event) => set("qualification", event.target.value)} placeholder="e.g. M.A. English, B.Ed." />
            </Field>
            <Field label="Joining date" required error={errors.joiningDate}>
              <Input type="date" value={values.joiningDate} onChange={(event) => set("joiningDate", event.target.value)} invalid={!!errors.joiningDate} />
            </Field>
            <Field label="Monthly salary (USD)" required error={errors.salary}>
              <Input type="number" min={1} value={values.salary} onChange={(event) => set("salary", event.target.value)} invalid={!!errors.salary} />
            </Field>
            <Field label="Employment type">
              <Select value={values.employmentType} onChange={(event) => set("employmentType", event.target.value as Teacher["employmentType"])}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
              </Select>
            </Field>
            <Field label="Employment status">
              <Select value={values.status} onChange={(event) => set("status", event.target.value as Teacher["status"])}>
                <option>Active</option>
                <option>On leave</option>
                <option>Inactive</option>
              </Select>
            </Field>
          </div>
        </section>

        {values.isTeaching && (
          <section>
            <h3 className="text-xs font-bold text-slate-700">Teaching allocation</h3>
            <p className="mt-0.5 text-[10px] text-slate-400">Assign subjects and class groups. Timetable conflicts are checked automatically.</p>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              <Field label="Subjects taught">
                <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SUBJECT_OPTIONS.map((subject) => {
                      const active = values.subjects.includes(subject);
                      return (
                        <button
                          type="button"
                          key={subject}
                          onClick={() => set("subjects", active ? values.subjects.filter((entry) => entry !== subject) : [...values.subjects, subject])}
                          className={cn("rounded-lg border px-2 py-1 text-[9px] font-medium transition", active ? "border-sky-200 bg-sky-100 text-sky-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}
                        >
                          {subject}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Field>
              <Field label="Assigned classes">
                <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-2">
                  <div className="flex flex-wrap gap-1.5">
                    {data.classes.map((schoolClass) => {
                      const active = values.classIds.includes(schoolClass.id);
                      return (
                        <button
                          type="button"
                          key={schoolClass.id}
                          onClick={() => set("classIds", active ? values.classIds.filter((entry) => entry !== schoolClass.id) : [...values.classIds, schoolClass.id])}
                          className={cn("rounded-lg border px-2 py-1 text-[9px] font-medium transition", active ? "border-emerald-200 bg-emerald-100 text-emerald-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}
                        >
                          {schoolClass.name} {schoolClass.section}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Field>
            </div>
          </section>
        )}
      </form>
    </Modal>
  );
}

function StaffDetailModal({
  employee,
  open,
  onClose,
  onEdit,
}: {
  employee: Teacher | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data } = useDemo();
  if (!data || !employee) return null;
  const attendance = getTeacherAttendance(data.attendance, employee.id);
  const classesTaught = data.classes.filter((schoolClass) => employee.classIds.includes(schoolClass.id) || schoolClass.classTeacherId === employee.id);
  const formTeacherFor = data.classes.find((schoolClass) => schoolClass.classTeacherId === employee.id);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      hideHeader
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button leftIcon={<Pencil size={14} />} onClick={onEdit}>Edit profile</Button>
        </>
      }
    >
      <div className="relative overflow-hidden rounded-xl bg-[#0B1B3A] p-5 text-white">
        <div className="absolute inset-0 pattern-dots opacity-20" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={`${employee.firstName} ${employee.lastName}`} size="2xl" className="ring-4 ring-white/10" />
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-sky-300">{employee.employeeNo}</p>
            <h2 className="mt-1 font-display text-xl font-extrabold">{employee.firstName} {employee.lastName}</h2>
            <p className="mt-0.5 text-xs text-slate-300">{employee.designation} · {employee.department}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={employee.status === "Active" ? "success" : "warning"}>{employee.status}</Badge>
              <Badge tone="dark" className="border border-white/10">{employee.employmentType}</Badge>
              {formTeacherFor && <Badge tone="dark" className="border border-white/10 text-sky-200">Class teacher · {formTeacherFor.name} {formTeacherFor.section}</Badge>}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-right">
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">Attendance</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold">{attendance.percentage}%</p>
            <p className="text-[9px] text-emerald-300">{attendance.present} present days</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Contact</p>
          <div className="mt-2 space-y-2 text-[11px] text-slate-600">
            <p className="flex items-center gap-2"><Mail size={13} className="text-slate-400" />{employee.email}</p>
            <p className="flex items-center gap-2"><Phone size={13} className="text-slate-400" />{employee.phone}</p>
            <p className="flex items-start gap-2"><MapPinIcon />{employee.address}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Employment</p>
          <div className="mt-2 space-y-2 text-[11px] text-slate-600">
            <p className="flex items-center gap-2"><Award size={13} className="text-slate-400" />{employee.qualification}</p>
            <p className="flex items-center gap-2"><CalendarCheck2 size={13} className="text-slate-400" />Joined {formatDate(employee.joiningDate)}</p>
            <p className="flex items-center gap-2"><WalletCards size={13} className="text-slate-400" />{formatCurrency(employee.salary)} / month</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Subjects & classes</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {employee.subjects.length ? employee.subjects.map((subject) => <Badge key={subject} tone="navy">{subject}</Badge>) : <span className="text-[10px] text-slate-400">Operations role</span>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {classesTaught.slice(0, 6).map((schoolClass) => <Badge key={schoolClass.id} tone="sky">{schoolClass.name} {schoolClass.section}</Badge>)}
            {classesTaught.length === 0 && <span className="text-[10px] text-slate-400">No classes assigned</span>}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Attendance summary</p>
            <span className="text-[10px] font-bold text-emerald-600">{attendance.percentage}%</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded-lg bg-emerald-50 p-2"><p className="text-emerald-700">Present</p><p className="mt-0.5 font-bold text-emerald-800">{attendance.present}</p></div>
            <div className="rounded-lg bg-amber-50 p-2"><p className="text-amber-700">Late</p><p className="mt-0.5 font-bold text-amber-800">{attendance.late}</p></div>
            <div className="rounded-lg bg-sky-50 p-2"><p className="text-sky-700">On leave</p><p className="mt-0.5 font-bold text-sky-800">{attendance.leave}</p></div>
            <div className="rounded-lg bg-rose-50 p-2"><p className="text-rose-700">Absent</p><p className="mt-0.5 font-bold text-rose-800">{attendance.absent}</p></div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function MapPinIcon() {
  return <span className="mt-0.5 h-3 w-3 shrink-0 rounded-full border border-slate-300 bg-white" />;
}

export default function TeachersPage() {
  const { data, user, addTeacher, updateTeacher, deleteTeacher, showToast } = useDemo();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [staffType, setStaffType] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [viewing, setViewing] = useState<Teacher | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);
  const pageSize = 10;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get("search");
    if (searchParam) setSearch(searchParam);
    if (params.get("new") === "1") setFormOpen(true);
    if (searchParam || params.get("new")) window.history.replaceState({}, "", "/teachers");
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.teachers
      .filter((teacher) => {
        const searchMatch =
          !query ||
          `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(query) ||
          teacher.employeeNo.toLowerCase().includes(query) ||
          teacher.designation.toLowerCase().includes(query) ||
          teacher.subjects.some((subject) => subject.toLowerCase().includes(query));
        return (
          searchMatch &&
          (department === "all" || teacher.department === department) &&
          (status === "all" || teacher.status === status) &&
          (staffType === "all" || (staffType === "teaching" ? teacher.isTeaching : !teacher.isTeaching))
        );
      })
      .sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [data, department, search, staffType, status]);

  useEffect(() => setPage(1), [search, department, staffType, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (!data || !user) return null;
  if (user.role !== "admin" && user.role !== "super-admin") return null;

  const departments = Array.from(new Set(data.teachers.map((teacher) => teacher.department))).sort();
  const teaching = data.teachers.filter((teacher) => teacher.isTeaching).length;
  const onLeave = data.teachers.filter((teacher) => teacher.status === "On leave").length;
  const avgAttendance = Math.round(data.teachers.reduce((sum, teacher) => sum + getTeacherAttendance(data.attendance, teacher.id).percentage, 0) / Math.max(1, data.teachers.length) * 10) / 10;
  const employeeNo = `EMP-${String(data.teachers.length + 1).padStart(3, "0")}`;

  function saveStaff(values: StaffFormValues, teacher: Teacher | null) {
    if (teacher) {
      updateTeacher(teacher.id, {
        firstName: values.firstName,
        lastName: values.lastName,
        designation: values.designation,
        department: values.department,
        qualification: values.qualification || "—",
        email: values.email,
        phone: values.phone,
        address: values.address,
        joiningDate: values.joiningDate,
        salary: Number(values.salary),
        gender: values.gender,
        employmentType: values.employmentType,
        status: values.status,
        isTeaching: values.isTeaching,
        subjects: values.isTeaching ? values.subjects : [],
        classIds: values.isTeaching ? values.classIds : [],
      });
    } else {
      addTeacher({
        employeeNo,
        firstName: values.firstName,
        lastName: values.lastName,
        designation: values.designation,
        department: values.department,
        qualification: values.qualification || "—",
        email: values.email,
        phone: values.phone,
        address: values.address,
        joiningDate: values.joiningDate,
        salary: Number(values.salary),
        gender: values.gender,
        employmentType: values.employmentType,
        status: values.status,
        isTeaching: values.isTeaching,
        subjects: values.isTeaching ? values.subjects : [],
        classIds: values.isTeaching ? values.classIds : [],
        bio: "New staff member in the demo directory.",
      });
    }
    setFormOpen(false);
    setEditing(null);
  }

  function exportStaff() {
    downloadCsv("bright-future-staff.csv", filtered.map((teacher) => ({
      "Employee ID": teacher.employeeNo,
      Name: `${teacher.firstName} ${teacher.lastName}`,
      Designation: teacher.designation,
      Department: teacher.department,
      Email: teacher.email,
      Phone: teacher.phone,
      Qualification: teacher.qualification,
      "Joining date": teacher.joiningDate,
      Status: teacher.status,
      "Monthly salary": teacher.salary,
    })));
    showToast(`${filtered.length} staff records exported.`);
  }

  const columns: Column<Teacher>[] = [
    {
      key: "staff",
      header: "Staff member",
      cell: (teacher) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={`${teacher.firstName} ${teacher.lastName}`} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-700">{teacher.firstName} {teacher.lastName}</p>
            <p className="mt-0.5 text-[9px] text-slate-400">{teacher.employeeNo} · {teacher.employmentType}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Designation",
      cell: (teacher) => (
        <div>
          <p className="text-xs font-semibold text-slate-600">{teacher.designation}</p>
          <p className="mt-0.5 text-[9px] text-slate-400">{teacher.department}</p>
        </div>
      ),
    },
    {
      key: "allocation",
      header: "Allocation",
      cell: (teacher) => (
        <div>
          <p className="text-[11px] font-medium text-slate-600">{teacher.isTeaching ? `${teacher.subjects.length} ${teacher.subjects.length === 1 ? "subject" : "subjects"} · ${teacher.classIds.length} ${teacher.classIds.length === 1 ? "class" : "classes"}` : "Operations"}</p>
          <p className="mt-0.5 line-clamp-1 text-[9px] text-slate-400">{teacher.isTeaching ? teacher.subjects.join(", ") || "No subjects assigned" : teacher.department}</p>
        </div>
      ),
    },
    {
      key: "attendance",
      header: "Attendance",
      cell: (teacher) => {
        const attendance = getTeacherAttendance(data.attendance, teacher.id);
        return (
          <div className="w-24">
            <div className="mb-1 flex items-center justify-between"><span className="text-[10px] font-bold text-emerald-600">{attendance.percentage}%</span></div>
            <Progress value={attendance.percentage} size="sm" barClassName="bg-emerald-500" />
          </div>
        );
      },
    },
    {
      key: "salary",
      header: "Salary",
      cell: (teacher) => <span className="text-[11px] font-semibold text-slate-600">{formatCurrency(teacher.salary)}<span className="text-[9px] font-normal text-slate-400">/mo</span></span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (teacher) => <Badge tone={teacher.status === "Active" ? "success" : teacher.status === "On leave" ? "warning" : "danger"} dot>{teacher.status}</Badge>,
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      headerClassName: "text-right",
      cell: (teacher) => (
        <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
          <button type="button" onClick={() => setViewing(teacher)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600" aria-label="View staff profile"><Eye size={14} /></button>
          <button type="button" onClick={() => { setEditing(teacher); setFormOpen(true); }} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Edit staff member"><Pencil size={14} /></button>
          <button type="button" onClick={() => setDeleteTarget(teacher)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label="Delete staff member"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="People & culture"
        title="Teachers & staff"
        description="A complete view of the people who make Bright Future exceptional."
        actions={
          <>
            <Button variant="secondary" leftIcon={<Download size={15} />} onClick={exportStaff}>Export</Button>
            <Button leftIcon={<Plus size={15} />} onClick={() => { setEditing(null); setFormOpen(true); }}>Add staff</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Users size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{data.teachers.length}</p><p className="mt-1 text-[10px] text-slate-400">Total employees</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><ShieldCheck size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{teaching}</p><p className="mt-1 text-[10px] text-slate-400">Teaching staff</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CalendarCheck2 size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{avgAttendance}%</p><p className="mt-1 text-[10px] text-slate-400">Average attendance</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Award size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{onLeave}</p><p className="mt-1 text-[10px] text-slate-400">On leave today</p></div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search name, ID, designation…" className="w-full sm:max-w-[280px]" />
            <div className="flex flex-wrap gap-2">
              <Select value={department} onChange={(event) => setDepartment(event.target.value)} className="h-9 w-auto min-w-[130px] text-[11px]">
                <option value="all">All departments</option>
                {departments.map((entry) => <option key={entry}>{entry}</option>)}
              </Select>
              <Select value={staffType} onChange={(event) => setStaffType(event.target.value)} className="h-9 w-auto min-w-[110px] text-[11px]">
                <option value="all">All staff</option>
                <option value="teaching">Teaching</option>
                <option value="operations">Operations</option>
              </Select>
              <Select value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 w-auto min-w-[110px] text-[11px]">
                <option value="all">All statuses</option>
                <option>Active</option>
                <option>On leave</option>
                <option>Inactive</option>
              </Select>
            </div>
          </div>
          <p className="text-[10px] text-slate-400">{filtered.length} staff records</p>
        </div>
        <DataTable
          columns={columns}
          rows={paged}
          rowKey={(teacher) => teacher.id}
          onRowClick={setViewing}
          emptyTitle="No staff members found"
          emptyDescription="Try adjusting your department, type or search."
          footer={<Pagination page={page} totalPages={totalPages} onChange={setPage} total={filtered.length} pageSize={pageSize} />}
        />
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><Users size={16} /></span>
          <div><p className="text-[10px] font-bold text-slate-700">{percentage(teaching, data.teachers.length)}% teaching staff</p><p className="mt-0.5 text-[9px] text-slate-400">{data.students.length / Math.max(1, teaching) < 10 ? "Small, focused class sizes" : "Balanced teacher allocation"}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><BriefcaseBusiness size={16} /></span>
          <div><p className="text-[10px] font-bold text-slate-700">{data.teachers.filter((teacher) => !teacher.isTeaching).length} operations team members</p><p className="mt-0.5 text-[9px] text-slate-400">Keeping the school running smoothly</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><WalletCards size={16} /></span>
          <div><p className="text-[10px] font-bold text-slate-700">{formatCurrency(data.teachers.reduce((sum, teacher) => sum + teacher.salary, 0), true)} monthly payroll</p><p className="mt-0.5 text-[9px] text-slate-400">Across all 40 employees</p></div>
        </Card>
      </div>

      <StaffFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        employee={editing}
        employeeNo={employeeNo}
        onSave={saveStaff}
      />

      <StaffDetailModal
        employee={viewing}
        open={!!viewing}
        onClose={() => setViewing(null)}
        onEdit={() => { if (viewing) { setEditing(viewing); setViewing(null); setFormOpen(true); } }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTeacher(deleteTarget.id)}
        title="Remove this staff member?"
        description={`This will remove ${deleteTarget?.firstName ?? "this person"}'s employee record from the demo directory. Their classes may need a new teacher.`}
        confirmLabel="Remove staff"
      />
    </div>
  );
}
