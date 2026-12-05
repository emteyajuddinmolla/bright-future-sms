"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  DoorOpen,
  Plus,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { TimetableSlot } from "@/lib/types";
import { DAYS, PERIODS } from "@/lib/types";
import { classLabel, cn, formatDate, toISODate } from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  SectionHeading,
} from "@/components/ui/primitives";
import { Field, Select } from "@/components/ui/form";
import { Modal, ConfirmDialog } from "@/components/ui/modal";

const PERIOD_TIMES = ["08:00 – 08:45", "08:50 – 09:35", "09:40 – 10:25", "10:45 – 11:30", "11:35 – 12:20", "12:25 – 13:10", "13:50 – 14:35", "14:40 – 15:25"];
const BREAKS: Record<number, string> = { 3: "Morning break · 10:25 – 10:45", 6: "Lunch · 13:10 – 13:50" };

function todayName() {
  const name = new Date().toLocaleDateString("en-US", { weekday: "long" });
  return DAYS.includes(name) ? name : "Monday";
}

function SlotCard({
  slot,
  onClick,
  compact = false,
}: {
  slot: TimetableSlot;
  onClick?: () => void;
  compact?: boolean;
}) {
  const { data } = useDemo();
  if (!data) return null;
  const teacher = data.teachers.find((entry) => entry.id === slot.teacherId);
  const schoolClass = data.classes.find((entry) => entry.id === slot.classId);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex h-full w-full flex-col items-start gap-0.5 rounded-lg border border-slate-100 bg-white p-1.5 text-left transition hover:border-sky-200 hover:bg-sky-50/50",
        compact ? "min-h-[58px]" : "min-h-[64px]",
      )}
    >
      <p className="w-full truncate text-[9.5px] font-bold leading-tight text-slate-700">{slot.subject}</p>
      <p className="text-[8px] text-slate-400">{schoolClass?.name} {schoolClass?.section}</p>
      <div className="mt-auto flex w-full items-center justify-between">
        <span className="text-[7.5px] font-medium text-slate-400">{teacher?.firstName} {teacher?.lastName?.charAt(0)}.</span>
        <span className="flex items-center gap-0.5 text-[7.5px] text-slate-400"><DoorOpen size={7} /> {slot.room}</span>
      </div>
    </button>
  );
}

export default function TimetablePage() {
  const { data, user, addTimetableSlot, deleteTimetableSlot, showToast } = useDemo();
  const [view, setView] = useState<"week" | "day">("week");
  const [classId, setClassId] = useState("c10");
  const [selectedDay, setSelectedDay] = useState(todayName());
  const [slotDetail, setSlotDetail] = useState<TimetableSlot | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimetableSlot | null>(null);
  const [form, setForm] = useState({ day: todayName(), period: "1", subject: "", room: "" });
  const [formError, setFormError] = useState("");

  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const isManager = user?.role === "admin" || user?.role === "super-admin";

  const scopedClassIds = useMemo(() => {
    if (!data) return [] as string[];
    if (isManager) return data.classes.map((entry) => entry.id);
    if (teacher) return teacher.classIds;
    if (linkedStudent) return [linkedStudent.classId];
    return [];
  }, [data, isManager, linkedStudent, teacher]);

  const slots = useMemo(() => {
    if (!data) return [];
    if (isManager) return data.timetable.filter((slot) => slot.classId === classId);
    if (teacher && user?.role === "teacher") return data.timetable.filter((slot) => slot.teacherId === teacher.id);
    return data.timetable.filter((slot) => linkedStudent?.classId === slot.classId);
  }, [classId, data, isManager, linkedStudent?.classId, teacher, user?.role]);

  if (!data || !user) return null;

  const effectiveClassId = isManager ? classId : teacher ? teacher.classIds[0] : linkedStudent?.classId ?? "";
  const schoolClass = data.classes.find((entry) => entry.id === effectiveClassId);
  const subjectsForClass = data.subjects.filter((subject) => subject.classIds.includes(effectiveClassId));
  const today = todayName();
  const todaySlots = slots.filter((slot) => slot.day === today).sort((a, b) => a.period - b.period);
  const subjectsCovered = new Set(slots.map((slot) => slot.subject)).size;
  const totalSlots = DAYS.length * 8;
  const filled = slots.length;
  const freePeriods = Math.max(0, totalSlots - filled);

  function openAdd(day = today, period = 1) {
    const firstSubject = subjectsForClass[0];
    setForm({ day, period: String(period), subject: firstSubject?.name ?? "", room: schoolClass?.room ?? "" });
    setFormError("");
    setAddOpen(true);
  }

  function submitSlot(event: React.FormEvent) {
    event.preventDefault();
    if (!form.subject) {
      setFormError("Choose a subject for this period.");
      return;
    }
    const subject = subjectsForClass.find((entry) => entry.name === form.subject);
    if (!subject) {
      setFormError("This subject is not offered in the selected class.");
      return;
    }
    const result = addTimetableSlot({
      id: `tt-${Date.now()}`,
      classId: effectiveClassId,
      day: form.day,
      period: Number(form.period),
      subject: form.subject,
      teacherId: subject.teacherId,
      room: form.room || schoolClass?.room || "—",
    });
    if (!result.ok) {
      setFormError(result.error ?? "This slot could not be scheduled.");
      return;
    }
    setAddOpen(false);
  }

  const dayList = view === "day" ? [selectedDay] : DAYS;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academic planning"
        title="Timetable"
        description={
          isManager
            ? "Build and maintain the weekly schedule for every class, with teacher conflict checks."
            : teacher
              ? "Your personal teaching week — every lesson, room and class in one view."
              : `Weekly lesson schedule for ${linkedStudent?.firstName ?? "your child"}.`
        }
        actions={
          <>
            <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5">
              <button type="button" onClick={() => setView("week")} className={cn("rounded-lg px-3 py-1.5 text-[10px] font-semibold transition", view === "week" ? "bg-ink text-white" : "text-slate-500 hover:text-slate-700")}>Week</button>
              <button type="button" onClick={() => setView("day")} className={cn("rounded-lg px-3 py-1.5 text-[10px] font-semibold transition", view === "day" ? "bg-ink text-white" : "text-slate-500 hover:text-slate-700")}>Day</button>
            </div>
            {isManager && <Button leftIcon={<Plus size={15} />} onClick={() => openAdd()}>Add lesson</Button>}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><CalendarDays size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{filled}</p><p className="mt-1 text-[10px] text-slate-400">Scheduled periods</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><BookOpen size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{subjectsCovered}</p><p className="mt-1 text-[10px] text-slate-400">Subjects across the week</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Clock3 size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{todaySlots.length}</p><p className="mt-1 text-[10px] text-slate-400">Lessons {isManager ? "today" : "on " + today}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Sparkles size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{isManager ? freePeriods : subjectsCovered * 4}</p><p className="mt-1 text-[10px] text-slate-400">{isManager ? "Open periods this week" : "Periods of teaching"}</p></div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {isManager ? (
              <Select value={classId} onChange={(event) => setClassId(event.target.value)} className="h-9 w-auto min-w-[170px] text-[11px]">
                {data.classes.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} – {entry.section}</option>)}
              </Select>
            ) : (
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: schoolClass?.color ?? "#0ea5e9" }}>
                  <Users size={14} />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-slate-700">{teacher ? `${teacher.firstName} ${teacher.lastName}` : linkedStudent ? `${linkedStudent.firstName} ${linkedStudent.lastName}` : "My timetable"}</p>
                  <p className="text-[9px] text-slate-400">{teacher ? `${teacher.designation} · ${teacher.subjects.slice(0, 2).join(", ")}` : linkedStudent ? classLabel(data.classes, linkedStudent.classId) : ""}</p>
                </div>
              </div>
            )}
            {view === "day" && (
              <div className="flex items-center gap-1 overflow-x-auto">
                <button type="button" onClick={() => setSelectedDay(DAYS[Math.max(0, DAYS.indexOf(selectedDay) - 1)] ?? DAYS[0])} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"><ChevronLeft size={14} /></button>
                {DAYS.map((day) => (
                  <button key={day} type="button" onClick={() => setSelectedDay(day)} className={cn("shrink-0 rounded-lg px-2.5 py-1.5 text-[9.5px] font-semibold transition", selectedDay === day ? "bg-ink text-white" : "text-slate-500 hover:bg-slate-100")}>
                    {day.slice(0, 3)}
                  </button>
                ))}
                <button type="button" onClick={() => setSelectedDay(DAYS[Math.min(DAYS.length - 1, DAYS.indexOf(selectedDay) + 1)] ?? DAYS[DAYS.length - 1])} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"><ChevronRight size={14} /></button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[9px] text-slate-400">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-sky-400" /> Lesson</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-slate-100" /> Free</span>
            {schoolClass && <span className="flex items-center gap-1"><DoorOpen size={10} /> {schoolClass.room} · {schoolClass.stage}</span>}
          </div>
        </div>

        {isManager && view === "week" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] border-collapse">
              <thead>
                <tr>
                  <th className="w-[110px] border-b border-r border-slate-100 bg-slate-50/70 px-3 py-2.5 text-left text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400">Period</th>
                  {DAYS.map((day) => (
                    <th key={day} className={cn("border-b border-slate-100 px-2 py-2.5 text-center", day === today ? "bg-sky-50/70" : "bg-slate-50/70")}>
                      <span className={cn("text-[9.5px] font-bold uppercase tracking-[0.06em]", day === today ? "text-sky-700" : "text-slate-500")}>{day}</span>
                      {day === today && <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-sky-500 align-middle" />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 8 }, (_, index) => index + 1).map((period) => (
                  <tr key={period} className="group">
                    <td className="border-b border-r border-slate-100 bg-slate-50/40 px-3 py-2 align-top">
                      <p className="text-[10px] font-bold text-slate-600">Period {period}</p>
                      <p className="mt-0.5 text-[8px] text-slate-400">{PERIOD_TIMES[period - 1]}</p>
                      {BREAKS[period - 1] && <p className="mt-1 rounded bg-amber-50 px-1 py-0.5 text-[7px] font-medium text-amber-600">{BREAKS[period - 1]}</p>}
                    </td>
                    {DAYS.map((day) => {
                      const slot = slots.find((entry) => entry.day === day && entry.period === period);
                      return (
                        <td key={`${day}-${period}`} className={cn("border-b border-slate-100 p-1 align-top", day === today && "bg-sky-50/20")}>
                          {slot ? (
                            <SlotCard slot={slot} onClick={() => setSlotDetail(slot)} />
                          ) : (
                            <button
                              type="button"
                              onClick={() => openAdd(day, period)}
                              className="flex h-full min-h-[58px] w-full items-center justify-center rounded-lg border border-dashed border-slate-100 text-slate-200 transition hover:border-sky-200 hover:bg-sky-50/40 hover:text-sky-400"
                              aria-label={`Add lesson on ${day} period ${period}`}
                            >
                              <Plus size={13} />
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            {dayList.map((day) => {
              const daySlots = slots.filter((slot) => slot.day === day).sort((a, b) => a.period - b.period);
              return (
                <div key={day} className={cn("mb-4 last:mb-0", view === "day" && "mb-0")}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg text-[9px] font-bold", day === today ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-500")}>{day.slice(0, 2)}</span>
                      <p className="text-[11px] font-bold text-slate-700">{day}</p>
                      {day === today && <Badge tone="sky">Today</Badge>}
                    </div>
                    <p className="text-[9px] text-slate-400">{daySlots.length} lessons{isManager ? ` · ${8 - daySlots.length} free` : ""}</p>
                  </div>
                  {daySlots.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                      <p className="text-[10px] font-medium text-slate-400">No lessons scheduled</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {daySlots.map((slot) => (
                        <div key={slot.id} className="flex items-start gap-2.5 rounded-xl border border-slate-100 p-2.5 transition hover:border-sky-200 hover:bg-sky-50/30">
                          <span className="flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                            <span className="text-[7px] font-bold uppercase text-slate-400">P</span>
                            <span className="text-[11px] font-extrabold leading-none">{slot.period}</span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[10.5px] font-bold text-slate-700">{slot.subject}</p>
                            <p className="mt-0.5 text-[8.5px] text-slate-400">{classLabel(data.classes, slot.classId)} · Room {slot.room}</p>
                            <p className="mt-1 flex items-center gap-1 text-[8px] text-slate-400"><UserRound size={8} /> {data.teachers.find((entry) => entry.id === slot.teacherId)?.firstName} {data.teachers.find((entry) => entry.id === slot.teacherId)?.lastName} · {PERIOD_TIMES[slot.period - 1]}</p>
                          </div>
                          {isManager && (
                            <button type="button" onClick={() => setSlotDetail(slot)} className="text-slate-300 transition hover:text-sky-500" aria-label="Manage lesson"><PencilIcon /></button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-[9.5px] text-slate-400"><Sparkles size={11} className="text-sky-500" /> Teacher conflicts are checked automatically when adding a lesson.</p>
          <p className="text-[9px] text-slate-300">{isManager ? `Session ${data.settings.currentSession}` : "Updated weekly"}</p>
        </div>
      </Card>

      {teacher && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title="My teaching load" description="Periods per subject this week" />
            </div>
            <div className="space-y-3 px-5 py-4">
              {Array.from(new Set(slots.map((slot) => slot.subject))).map((subject) => {
                const count = slots.filter((slot) => slot.subject === subject).length;
                return (
                  <div key={subject} className="flex items-center gap-2">
                    <p className="w-32 truncate text-[10px] text-slate-500">{subject}</p>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-sky-400" style={{ width: `${Math.min(100, (count / 8) * 100)}%` }} />
                    </div>
                    <span className="w-10 text-right text-[9px] font-bold text-slate-500">{count} per.</span>
                  </div>
                );
              })}
              {slots.length === 0 && <p className="text-[10px] text-slate-400">No lessons assigned.</p>}
            </div>
          </Card>
          <Card>
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title={`${today}'s lessons`} description={`${todaySlots.length} lessons scheduled today`} />
            </div>
            <div className="divide-y divide-slate-100 px-5">
              {todaySlots.map((slot) => (
                <div key={slot.id} className="flex items-center gap-3 py-3">
                  <span className="w-10 text-[9px] font-bold text-slate-400">{PERIOD_TIMES[slot.period - 1].slice(0, 5)}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><BookOpen size={13} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-bold text-slate-700">{slot.subject}</p>
                    <p className="text-[8.5px] text-slate-400">{classLabel(data.classes, slot.classId)} · Room {slot.room}</p>
                  </div>
                  <Badge tone="neutral">P{slot.period}</Badge>
                </div>
              ))}
              {todaySlots.length === 0 && <div className="py-8 text-center text-[10px] text-slate-400">A clear day for planning.</div>}
            </div>
          </Card>
        </div>
      )}

      {/* Add lesson */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        size="md"
        title="Add a lesson"
        description={`${classLabel(data.classes, effectiveClassId)} · Schedule a subject into the weekly timetable.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="slot-form" leftIcon={<Plus size={15} />}>Add lesson</Button>
          </>
        }
      >
        <form id="slot-form" onSubmit={submitSlot} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Day" required>
              <Select value={form.day} onChange={(event) => setForm((current) => ({ ...current, day: event.target.value }))}>
                {DAYS.map((day) => <option key={day}>{day}</option>)}
              </Select>
            </Field>
            <Field label="Period" required>
              <Select value={form.period} onChange={(event) => setForm((current) => ({ ...current, period: event.target.value }))}>
                {PERIOD_TIMES.map((time, index) => <option key={time} value={index + 1}>Period {index + 1} · {time}</option>)}
              </Select>
            </Field>
            <Field label="Subject" required className="sm:col-span-2" error={formError}>
              <Select value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))} invalid={!!formError}>
                <option value="">Choose a subject</option>
                {subjectsForClass.map((subject) => (
                  <option key={subject.id} value={subject.name}>{subject.name} · {data.teachers.find((entry) => entry.id === subject.teacherId)?.firstName} {data.teachers.find((entry) => entry.id === subject.teacherId)?.lastName}</option>
                ))}
              </Select>
            </Field>
            <Field label="Room" className="sm:col-span-2">
              <input value={form.room} onChange={(event) => setForm((current) => ({ ...current, room: event.target.value }))} placeholder={schoolClass?.room ?? "Room"} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-700 shadow-[0_1px_1px_rgba(15,23,42,0.02)] placeholder:text-slate-400 transition focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100" />
            </Field>
          </div>
          <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <p className="text-[9.5px] font-semibold text-sky-800">Scheduling check</p>
            <p className="mt-0.5 text-[9px] leading-relaxed text-sky-700/70">A teacher cannot be in two places at once. If the assigned teacher is already booked for that day and period, the timetable will ask you to choose another slot.</p>
          </div>
        </form>
      </Modal>

      {/* Slot detail */}
      <Modal
        open={!!slotDetail}
        onClose={() => setSlotDetail(null)}
        size="md"
        title={slotDetail?.subject ?? "Lesson details"}
        description={slotDetail ? `${slotDetail.day} · Period ${slotDetail.period} · ${PERIOD_TIMES[slotDetail.period - 1]}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSlotDetail(null)}>Close</Button>
            {isManager && slotDetail && (
              <Button variant="danger" leftIcon={<Trash2 size={14} />} onClick={() => { setDeleteTarget(slotDetail); setSlotDetail(null); }}>Remove lesson</Button>
            )}
          </>
        }
      >
        {slotDetail && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div><p className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Class</p><p className="mt-0.5 font-semibold text-slate-700">{classLabel(data.classes, slotDetail.classId)}</p></div>
                <div><p className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Room</p><p className="mt-0.5 font-semibold text-slate-700">{slotDetail.room}</p></div>
                <div><p className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Day</p><p className="mt-0.5 font-semibold text-slate-700">{slotDetail.day}</p></div>
                <div><p className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Period</p><p className="mt-0.5 font-semibold text-slate-700">{slotDetail.period} · {PERIOD_TIMES[slotDetail.period - 1]}</p></div>
              </div>
            </div>
            {(() => {
              const teacherEntry = data.teachers.find((entry) => entry.id === slotDetail.teacherId);
              return teacherEntry ? (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                  <Avatar name={`${teacherEntry.firstName} ${teacherEntry.lastName}`} size="sm" />
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">{teacherEntry.firstName} {teacherEntry.lastName}</p>
                    <p className="text-[9px] text-slate-400">{teacherEntry.designation} · {teacherEntry.department}</p>
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) deleteTimetableSlot(deleteTarget.id); }}
        title="Remove this lesson?"
        description={`${deleteTarget?.subject ?? "This lesson"} on ${deleteTarget?.day} period ${deleteTarget?.period} will be removed from the class timetable.`}
        confirmLabel="Remove lesson"
      />
    </div>
  );
}

function PencilIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
