"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Info,
  Save,
  ShieldAlert,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { AttendanceStatus, Student, Teacher } from "@/lib/types";
import {
  classLabel,
  cn,
  formatDate,
  percentage,
  toISODate,
} from "@/lib/utils";
import {
  getStudentAttendance,
  getTeacherAttendance,
} from "@/lib/analytics";
import {
  Avatar,
  Badge,
  Button,
  Card,
  PageHeader,
  Progress,
  SectionHeading,
} from "@/components/ui/primitives";
import { SearchInput, Select } from "@/components/ui/form";
import { AttendanceDonut } from "@/components/charts/attendance-donut";
import { Tabs } from "@/components/ui/tabs";

const STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string; short: string; className: string; dot: string }> = [
  { value: "present", label: "Present", short: "P", className: "bg-emerald-500 text-white shadow-sm", dot: "bg-emerald-500" },
  { value: "late", label: "Late", short: "L", className: "bg-amber-400 text-amber-950 shadow-sm", dot: "bg-amber-400" },
  { value: "leave", label: "On leave", short: "LV", className: "bg-sky-500 text-white shadow-sm", dot: "bg-sky-500" },
  { value: "absent", label: "Absent", short: "A", className: "bg-rose-500 text-white shadow-sm", dot: "bg-rose-500" },
];

function shiftDate(date: string, days: number) {
  const parsed = new Date(`${date}T00:00:00`);
  parsed.setDate(parsed.getDate() + days);
  return toISODate(parsed);
}

function weekday(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long" });
}

function StatusButton({
  status,
  active,
  onClick,
}: {
  status: (typeof STATUS_OPTIONS)[number];
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-7 min-w-[34px] rounded-md px-2 text-[10px] font-bold transition",
        active ? status.className : "bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600",
      )}
      aria-label={`Mark ${status.label}`}
      aria-pressed={active}
    >
      {status.short}
    </button>
  );
}

function RegisterView({ isTeacher }: { isTeacher: boolean }) {
  const { data, user, saveAttendance, showToast } = useDemo();
  const [entityType, setEntityType] = useState<"student" | "teacher">("student");
  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const scopedClasses = useMemo(() => {
    if (!data) return [];
    if (isTeacher && teacher) return data.classes.filter((entry) => teacher.classIds.includes(entry.id));
    return data.classes;
  }, [data, isTeacher, teacher]);

  const [date, setDate] = useState(toISODate(new Date()));
  const [classId, setClassId] = useState(scopedClasses[0]?.id ?? "c10");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  const roster = useMemo(() => {
    if (!data) return [] as Array<Student | Teacher>;
    if (entityType === "teacher") {
      return data.teachers.filter((entry) => entry.status !== "Inactive");
    }
    const students = data.students.filter(
      (student) => student.classId === classId && (!isTeacher || teacher?.classIds.includes(student.classId)),
    );
    const query = search.toLowerCase().trim();
    return students
      .filter(
        (student) =>
          !query ||
          `${student.firstName} ${student.lastName}`.toLowerCase().includes(query) ||
          student.admissionNo.toLowerCase().includes(query) ||
          String(student.rollNo) === query,
      )
      .sort((a, b) => a.rollNo - b.rollNo);
  }, [classId, data, entityType, isTeacher, search, teacher?.classIds]);

  useEffect(() => {
    if (!data) return;
    const next: Record<string, AttendanceStatus> = {};
    if (entityType === "teacher") {
      data.teachers.forEach((entry) => {
        const existing = data.attendance.find(
          (record) => record.date === date && record.entityType === "teacher" && record.entityId === entry.id,
        );
        next[entry.id] = existing?.status ?? "present";
      });
    } else {
      data.students
        .filter((student) => student.classId === classId)
        .forEach((student) => {
          const existing = data.attendance.find(
            (record) => record.date === date && record.entityType === "student" && record.entityId === student.id,
          );
          next[student.id] = existing?.status ?? "present";
        });
    }
    setDraft(next);
  }, [classId, data, date, entityType]);

  useEffect(() => {
    if (isTeacher && teacher?.classIds.length && !teacher.classIds.includes(classId)) {
      setClassId(teacher.classIds[0]);
    }
  }, [classId, isTeacher, teacher?.classIds]);

  const counts = { present: 0, late: 0, leave: 0, absent: 0 };
  roster.forEach((person) => {
    const status = draft[person.id];
    if (status) counts[status] += 1;
  });
  const total = roster.length;
  const presentEquivalent = counts.present + counts.late;
  const attendanceRate = percentage(presentEquivalent, total);
  const existingCount = data?.attendance.filter(
    (record) =>
      record.date === date &&
      record.entityType === entityType &&
      roster.some((person) => person.id === record.entityId),
  ).length ?? 0;
  const isFuture = date > toISODate(new Date());

  // Last ten school days trend for the current scope.
  const trend = useMemo(() => {
    if (!data) return [];
    const days: Array<{ date: string; value: number; total: number }> = [];
    let cursor = toISODate(new Date());
    for (let index = 0; index < 10; index += 1) {
      while (weekday(cursor) === "Sunday") cursor = shiftDate(cursor, -1);
      const records = data.attendance.filter(
        (record) =>
          record.date === cursor &&
          record.entityType === "student" &&
          (entityType === "teacher" ||
            data.students.some((student) => student.id === record.entityId && student.classId === classId)),
      );
      const present = records.filter((record) => record.status === "present" || record.status === "late").length;
      days.unshift({ date: cursor, total: records.length, value: percentage(present, records.length) });
      cursor = shiftDate(cursor, -1);
    }
    return days;
  }, [classId, data, entityType]);

  if (!data || !user) return null;

  function setStatus(entityId: string, status: AttendanceStatus) {
    setDraft((current) => ({ ...current, [entityId]: status }));
  }

  function markAll(status: AttendanceStatus) {
    const next: Record<string, AttendanceStatus> = {};
    roster.forEach((person) => {
      next[person.id] = status;
    });
    setDraft((current) => ({ ...current, ...next }));
  }

  function save() {
    if (!roster.length) {
      showToast("There are no people in this register to mark.", "error");
      return;
    }
    if (isFuture) {
      showToast("Attendance cannot be marked for a future date.", "error");
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      saveAttendance(
        date,
        entityType,
        roster.map((person) => ({ entityId: person.id, status: draft[person.id] ?? "present" })),
      );
      setSaving(false);
    }, 350);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Daily register"
        title="Attendance"
        description={
          isTeacher
            ? "Mark attendance for your assigned classes and keep every learner's record accurate."
            : "A live daily register for students and staff, with clear follow-up on absences."
        }
        actions={
          <>
            <Badge tone={attendanceRate >= 90 ? "success" : "warning"} className="h-9 px-3">
              {attendanceRate}% present
            </Badge>
            <Button leftIcon={<Save size={15} />} loading={saving} onClick={save}>
              Save register
            </Button>
          </>
        }
      />

      {!isTeacher && (
        <Tabs
          items={[
            { id: "student", label: "Student register", icon: <Users size={14} /> },
            { id: "teacher", label: "Staff register", icon: <UserRound size={14} /> },
          ]}
          active={entityType}
          onChange={(id) => {
            setEntityType(id as "student" | "teacher");
            setSearch("");
          }}
        />
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <Card className="flex items-center gap-2.5 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCheck size={17} /></span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">{counts.present + counts.late}</p>
            <p className="mt-1 text-[9px] text-slate-400">Present & late</p>
          </div>
        </Card>
        <Card className="flex items-center gap-2.5 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Clock3 size={17} /></span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">{counts.late}</p>
            <p className="mt-1 text-[9px] text-slate-400">Late arrivals</p>
          </div>
        </Card>
        <Card className="flex items-center gap-2.5 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><CalendarDays size={17} /></span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">{counts.leave}</p>
            <p className="mt-1 text-[9px] text-slate-400">Approved leave</p>
          </div>
        </Card>
        <Card className="flex items-center gap-2.5 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><X size={17} /></span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">{counts.absent}</p>
            <p className="mt-1 text-[9px] text-slate-400">Absent</p>
          </div>
        </Card>
        <Card className="col-span-2 flex items-center gap-3 p-4 xl:col-span-1">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(from -90deg, #10b981 0 ${attendanceRate}%, #e2e8f0 ${attendanceRate}% 100%)` }}>
            <span className="absolute inset-[4px] rounded-full bg-white" />
            <span className="relative text-[10px] font-extrabold text-slate-700">{attendanceRate}%</span>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-700">Attendance rate</p>
            <p className="text-[9px] text-slate-400">{total} in register · {existingCount} saved today</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setDate((current) => shiftDate(current, -1))}
                className="flex h-9 w-9 items-center justify-center text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
                aria-label="Previous day"
              >
                <ChevronLeft size={15} />
              </button>
              <input
                type="date"
                value={date}
                max={toISODate(new Date())}
                onChange={(event) => setDate(event.target.value || toISODate(new Date()))}
                className="h-9 w-[140px] border-x border-slate-100 bg-transparent px-2 text-xs font-medium text-slate-600 focus:outline-none"
              />
              <button
                type="button"
                disabled={date >= toISODate(new Date())}
                onClick={() => setDate((current) => shiftDate(current, 1))}
                className="flex h-9 w-9 items-center justify-center text-slate-400 transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Next day"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <CalendarCheck2 size={13} className="text-sky-500" />
              <span className="font-semibold">{weekday(date)}</span>
              <span className="text-slate-300">·</span>
              {formatDate(date, "medium")}
            </div>
            {date === toISODate(new Date()) && <Badge tone="sky">Today</Badge>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {entityType === "student" && (
              <Select value={classId} onChange={(event) => setClassId(event.target.value)} className="h-9 w-auto min-w-[140px] text-[11px]">
                {scopedClasses.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>
                ))}
              </Select>
            )}
            <SearchInput value={search} onChange={setSearch} placeholder="Find a name or ID…" className="w-full sm:w-[210px]" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Quick mark all</span>
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status.value}
                type="button"
                onClick={() => markAll(status.value)}
                className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} /> {status.label}
              </button>
            ))}
          </div>
          <p className="text-[9.5px] text-slate-400">
            {isTeacher ? "Only your assigned classes are available." : "Changes apply when you save the register."}
          </p>
        </div>

        {isFuture ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-500"><CalendarDays size={20} /></span>
            <p className="font-display text-sm font-bold text-slate-700">This date is in the future</p>
            <p className="mt-1 text-xs text-slate-400">Choose today or an earlier date to mark attendance.</p>
          </div>
        ) : roster.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Users size={20} /></span>
            <p className="font-display text-sm font-bold text-slate-700">No one matches this register</p>
            <p className="mt-1 text-xs text-slate-400">Try a different class or clear the search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-white">
                  <th className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400">Name</th>
                  {entityType === "student" && <th className="px-3 py-2.5 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400">Class</th>}
                  <th className="px-3 py-2.5 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400">Status</th>
                  <th className="px-4 py-2.5 text-right text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400">Quick actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roster.map((person) => {
                  const student = entityType === "student" ? (person as Student) : null;
                  const staff = entityType === "teacher" ? (person as Teacher) : null;
                  const active = draft[person.id];
                  return (
                    <tr key={person.id} className="group transition hover:bg-sky-50/20">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={`${person.firstName} ${person.lastName}`} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold text-slate-700">{person.firstName} {person.lastName}</p>
                            <p className="mt-0.5 text-[9px] text-slate-400">{student ? `${student.admissionNo} · Roll ${student.rollNo}` : staff ? `${staff.employeeNo} · ${staff.designation}` : ""}</p>
                          </div>
                        </div>
                      </td>
                      {entityType === "student" && (
                        <td className="px-3 py-2.5">
                          <p className="text-[10px] font-medium text-slate-500">{classLabel(data.classes, student!.classId)}</p>
                        </td>
                      )}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1">
                          {STATUS_OPTIONS.map((status) => (
                            <StatusButton key={status.value} status={status} active={active === status.value} onClick={() => setStatus(person.id, status.value)} />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wide",
                          active === "present" ? "bg-emerald-50 text-emerald-600" : active === "late" ? "bg-amber-50 text-amber-600" : active === "leave" ? "bg-sky-50 text-sky-600" : "bg-rose-50 text-rose-600",
                        )}>
                          <span className={cn("h-1 w-1 rounded-full", STATUS_OPTIONS.find((status) => status.value === active)?.dot)} />
                          {STATUS_OPTIONS.find((status) => status.value === active)?.label ?? "Not marked"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-[9.5px] text-slate-400">
            <Info size={11} /> {entityType === "student" ? "Students" : "Staff"} marked present by default. Adjust before saving.
          </p>
          <Button size="sm" leftIcon={<Save size={13} />} loading={saving} onClick={save}>Save attendance</Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Attendance trend" description="School-day attendance over the last two weeks" />
            <Badge tone="success" dot>Live</Badge>
          </div>
          <div className="flex items-end gap-2 px-5 pb-5 pt-7 sm:gap-3">
            {trend.map((day) => {
              const height = Math.max(10, Math.min(100, day.value));
              return (
                <div key={day.date} className="group flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[9px] font-bold text-slate-500 opacity-0 transition group-hover:opacity-100">{day.value}%</span>
                  <div className="flex h-[120px] w-full items-end overflow-hidden rounded-lg bg-slate-50">
                    <div className={cn("w-full rounded-lg transition-all duration-500", day.value >= 92 ? "bg-emerald-400" : day.value >= 85 ? "bg-sky-400" : "bg-amber-400")} style={{ height: `${height}%` }} />
                  </div>
                  <span className="text-[8px] font-medium text-slate-400">{formatDate(day.date, "short").split(" ")[1]}</span>
                </div>
              );
            })}
          </div>
          <div className="mx-5 mb-5 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[10px] text-slate-400">
            <span>Average <span className="font-bold text-slate-700">{Math.round(trend.reduce((sum, day) => sum + day.value, 0) / Math.max(1, trend.length))}%</span></span>
            <span>{trend.filter((day) => day.value >= 90).length} of {trend.length} days above 90%</span>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <SectionHeading title="Follow-up needed" description="Absences and late arrivals today" />
            <Badge tone={counts.absent > 0 ? "danger" : "success"}>{counts.absent + counts.late} flags</Badge>
          </div>
          <div className="px-5 py-4">
            {roster.filter((person) => draft[person.id] === "absent" || draft[person.id] === "late").length === 0 ? (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-center">
                <p className="text-[11px] font-bold text-emerald-800">Everyone is in — nicely done.</p>
                <p className="mt-1 text-[9px] text-emerald-700/70">No absences or late arrivals to follow up.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {roster
                  .filter((person) => draft[person.id] === "absent" || draft[person.id] === "late")
                  .slice(0, 6)
                  .map((person) => (
                    <div key={person.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-2.5 py-2">
                      <Avatar name={`${person.firstName} ${person.lastName}`} size="xs" />
                      <p className="min-w-0 flex-1 truncate text-[10px] font-semibold text-slate-600">{person.firstName} {person.lastName}</p>
                      <Badge tone={draft[person.id] === "late" ? "warning" : "danger"} className="text-[8px] capitalize">{draft[person.id]}</Badge>
                    </div>
                  ))}
              </div>
            )}
            <div className="mt-3 rounded-xl bg-sky-50/60 p-3">
              <p className="text-[9px] font-bold text-sky-800">Parent notifications</p>
              <p className="mt-0.5 text-[9px] leading-relaxed text-sky-700/70">Absence alerts are queued for the parent portal once the register is saved.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function PersonalAttendanceView({ isParent }: { isParent: boolean }) {
  const { data, user } = useDemo();
  const student = data?.students.find(
    (entry) => entry.id === (isParent ? user?.childId : user?.studentId),
  );
  const [range, setRange] = useState("term");

  if (!data || !user || !student) return null;
  const attendance = getStudentAttendance(data.attendance, student.id);
  const filtered = attendance.records.filter((record) => {
    if (range === "month") {
      const start = toISODate(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
      return record.date >= start;
    }
    if (range === "term") {
      const start = new Date();
      start.setDate(start.getDate() - 90);
      return record.date >= toISODate(start);
    }
    return true;
  });
  const counts = { present: 0, late: 0, leave: 0, absent: 0 };
  filtered.forEach((record) => {
    counts[record.status] += 1;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isParent ? "Parent portal" : "Student portal"}
        title={isParent ? `${student.firstName}'s attendance` : "My attendance"}
        description={`Daily attendance record for ${classLabel(data.classes, student.classId)} · ${student.academicYear} session.`}
        actions={
          <Select value={range} onChange={(event) => setRange(event.target.value)} className="h-9 w-auto text-[11px]">
            <option value="month">This month</option>
            <option value="term">Last 90 days</option>
            <option value="all">Full history</option>
          </Select>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card>
          <div className="border-b border-slate-100 px-5 py-4">
            <SectionHeading title="Attendance record" description={`${filtered.length} school days in view`} />
          </div>
          <div className="px-5 py-6">
            <AttendanceDonut present={counts.present} late={counts.late} leave={counts.leave} absent={counts.absent} />
          </div>
          <div className="mx-5 mb-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
            <p className="text-[10px] font-bold text-emerald-800">
              {attendance.percentage >= 95 ? "Excellent attendance" : attendance.percentage >= 90 ? "Good attendance" : "Attendance needs attention"}
            </p>
            <p className="mt-0.5 text-[9px] leading-relaxed text-emerald-700/70">
              {student.firstName} has attended {attendance.percentage}% of recorded school days this year.
            </p>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <SectionHeading title="Daily history" description="Newest records first" />
            <Badge tone="sky">{filtered.length} entries</Badge>
          </div>
          <div className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((record) => {
              const tone = record.status === "present" ? "success" : record.status === "late" ? "warning" : record.status === "leave" ? "info" : "danger";
              return (
                <div key={record.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-9 w-11 flex-col items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                    <span className="text-[7px] font-bold uppercase text-slate-400">{formatDate(record.date, "short").split(" ")[0]}</span>
                    <span className="font-display text-sm font-extrabold leading-none">{new Date(`${record.date}T00:00:00`).getDate()}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-700">{new Date(`${record.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long" })}</p>
                    <p className="text-[9px] text-slate-400">{record.note ?? "Morning register"}</p>
                  </div>
                  <Badge tone={tone} dot className="capitalize">{record.status}</Badge>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-5 py-14 text-center">
                <p className="text-sm font-semibold text-slate-600">No attendance in this period</p>
                <p className="mt-1 text-xs text-slate-400">Try expanding the date range.</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <p className="text-[9.5px] text-slate-400">Attendance is recorded by the class teacher each morning.</p>
            <LinkToReports />
          </div>
        </Card>
      </div>
    </div>
  );
}

function LinkToReports() {
  return (
    <span className="flex items-center gap-1 text-[9.5px] font-semibold text-slate-500">
      <ShieldAlert size={11} className="text-emerald-500" /> Verified record
    </span>
  );
}

export default function AttendancePage() {
  const { data, user } = useDemo();
  if (!data || !user) return null;

  if (user.role === "student") return <PersonalAttendanceView isParent={false} />;
  if (user.role === "parent") return <PersonalAttendanceView isParent />;
  return <RegisterView isTeacher={user.role === "teacher"} />;
}
