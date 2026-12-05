"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Filter,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  SearchX,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Announcement } from "@/lib/types";
import { classLabel, cn, formatDate, parseDate } from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  SectionHeading,
} from "@/components/ui/primitives";
import { Field, Input, SearchInput, Select, Textarea, Toggle } from "@/components/ui/form";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";

const CATEGORIES: Array<Announcement["category"]> = ["General", "Event", "Academic", "Fees", "Urgent"];
const TARGETS = ["Everyone", "Teachers", "Parents", "Students"];

const categoryTone: Record<Announcement["category"], "neutral" | "info" | "sky" | "warning" | "danger" | "success"> = {
  General: "neutral",
  Event: "info",
  Academic: "sky",
  Fees: "warning",
  Urgent: "danger",
};

function categoryIcon(category: Announcement["category"]) {
  if (category === "Urgent") return BellRing;
  if (category === "Event") return CalendarDays;
  if (category === "Fees") return Users;
  if (category === "Academic") return CheckCircle2;
  return Megaphone;
}

export default function AnnouncementsPage() {
  const { data, user, addAnnouncement, deleteAnnouncement, showToast } = useDemo();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [composeOpen, setComposeOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [values, setValues] = useState({
    title: "",
    body: "",
    audience: "Everyone",
    category: "General" as Announcement["category"],
    pinned: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isManager = user?.role === "admin" || user?.role === "super-admin";
  const isTeacher = user?.role === "teacher";
  const canPost = isManager || isTeacher;

  const teacher = data?.teachers.find((entry) => entry.id === user?.teacherId);
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );

  const allowedAudiences = useMemo(() => {
    if (!data) return [] as string[];
    if (isManager || isTeacher) return data.classes.map((schoolClass) => `${schoolClass.name} – ${schoolClass.section}`);
    if (linkedStudent) return [classLabel(data.classes, linkedStudent.classId)];
    return [];
  }, [data, isManager, isTeacher, linkedStudent]);

  const visible = useMemo(() => {
    if (!data) return [];
    return data.announcements
      .filter((announcement) => {
        if (isManager) return true;
        if (announcement.audience === "Everyone") return true;
        if (isTeacher) {
          if (announcement.audience === "Teachers") return true;
          return teacher ? teacher.classIds.some((classId) => classLabel(data.classes, classId) === announcement.audience) : false;
        }
        if (user?.role === "student") {
          if (announcement.audience === "Students") return true;
          return linkedStudent ? classLabel(data.classes, linkedStudent.classId) === announcement.audience : false;
        }
        if (user?.role === "parent") {
          if (announcement.audience === "Parents") return true;
          return linkedStudent ? classLabel(data.classes, linkedStudent.classId) === announcement.audience : false;
        }
        return false;
      })
      .filter((announcement) => category === "all" || announcement.category === category)
      .filter((announcement) => !search.trim() || `${announcement.title} ${announcement.body} ${announcement.author}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date);
      });
  }, [category, data, isManager, isTeacher, linkedStudent, search, teacher, user?.role]);

  if (!data || !user) return null;

  const shown = tab === "pinned" ? visible.filter((announcement) => announcement.pinned) : visible;
  const pinnedCount = visible.filter((announcement) => announcement.pinned).length;
  const urgentCount = visible.filter((announcement) => announcement.category === "Urgent").length;
  const classTargets = visible.filter((announcement) => !TARGETS.includes(announcement.audience)).length;

  function openCompose() {
    setValues({ title: "", body: "", audience: "Everyone", category: "General", pinned: false });
    setErrors({});
    setComposeOpen(true);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!values.title.trim()) nextErrors.title = "Add a headline for the announcement.";
    if (!values.body.trim()) nextErrors.body = "Write the announcement message.";
    if (values.body.trim().length < 12) nextErrors.body = "Add a little more detail so families know what to do.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    addAnnouncement({
      id: `ann-${Date.now()}`,
      title: values.title.trim(),
      body: values.body.trim(),
      audience: values.audience,
      category: values.category,
      date: new Date().toISOString().slice(0, 10),
      author: user?.name ?? "School Office",
      pinned: values.pinned,
    });
    setComposeOpen(false);
    setTab("all");
  }

  const composeAudiences = [...TARGETS, ...allowedAudiences];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="School communication"
        title="Announcements"
        description={
          isManager
            ? "Publish clear, targeted updates to staff, students and families — all from one noticeboard."
            : "The latest notices, events and updates from Bright Future International School."
        }
        actions={
          canPost ? (
            <Button leftIcon={<Plus size={15} />} onClick={openCompose}>New announcement</Button>
          ) : (
            <Badge tone="sky" className="h-9 px-3"><Bell size={13} /> {visible.length} notices</Badge>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Megaphone size={19} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{visible.length}</p><p className="mt-1 text-[10px] text-slate-400">Published notices</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Pin size={18} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{pinnedCount}</p><p className="mt-1 text-[10px] text-slate-400">Pinned to the top</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><BellRing size={18} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{urgentCount}</p><p className="mt-1 text-[10px] text-slate-400">Urgent updates</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Users size={18} /></span>
          <div><p className="font-display text-xl font-extrabold leading-none text-ink">{classTargets}</p><p className="mt-1 text-[10px] text-slate-400">Class-specific posts</p></div>
        </Card>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: "all", label: "All notices", icon: <Megaphone size={14} />, count: visible.length },
            { id: "pinned", label: "Pinned", icon: <Pin size={14} />, count: pinnedCount },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search notices or authors…" className="w-full sm:w-[240px]" />
          <Select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 w-auto min-w-[130px] text-[11px]">
            <option value="all">All categories</option>
            {CATEGORIES.map((entry) => <option key={entry}>{entry}</option>)}
          </Select>
        </div>
      </div>

      {shown.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title={tab === "pinned" ? "No pinned announcements" : "No announcements found"}
            description={search ? "Try a different search term or clear the category filter." : "New school notices will appear here as soon as they are published."}
            action={canPost ? <Button onClick={openCompose} leftIcon={<Plus size={14} />}>Publish an announcement</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map((announcement) => {
            const Icon = categoryIcon(announcement.category);
            const isOpen = expanded === announcement.id;
            const canDelete = isManager || (isTeacher && announcement.author === user.name);
            return (
              <Card key={announcement.id} className={cn("overflow-hidden transition", announcement.pinned && "border-sky-200/80")}>
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5">
                  <span className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    announcement.category === "Urgent" ? "bg-rose-50 text-rose-600"
                      : announcement.category === "Event" ? "bg-violet-50 text-violet-600"
                      : announcement.category === "Fees" ? "bg-amber-50 text-amber-600"
                      : announcement.category === "Academic" ? "bg-emerald-50 text-emerald-600"
                      : "bg-sky-50 text-sky-600",
                  )}>
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[13px] font-bold text-slate-800">{announcement.title}</h3>
                      <Badge tone={categoryTone[announcement.category]}>{announcement.category}</Badge>
                      {announcement.pinned && <Badge tone="sky"><Pin size={9} /> Pinned</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-slate-400">
                      <span className="flex items-center gap-1"><Users size={10} /> {announcement.audience}</span>
                      <span>{formatDate(announcement.date, "medium")}</span>
                      <span className="flex items-center gap-1"><Avatar name={announcement.author} size="xs" className="h-4 w-4 text-[7px]" /> {announcement.author}</span>
                    </div>
                    <p className={cn("mt-2 text-[11px] leading-relaxed text-slate-500", !isOpen && "line-clamp-2")}>{announcement.body}</p>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : announcement.id)}
                      className="mt-1.5 text-[9.5px] font-bold text-sky-600 transition hover:text-sky-700"
                    >
                      {isOpen ? "Show less" : "Read full notice"}
                    </button>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(announcement)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                      aria-label={`Delete ${announcement.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                {announcement.pinned && <div className="h-0.5 bg-gradient-to-r from-sky-400 via-sky-300 to-transparent" />}
              </Card>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionHeading title="Communication guidelines" description="A few reminders to keep school updates clear and useful" />
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {[
              { title: "Keep it actionable", text: "Lead with what families need to do and the deadline." },
              { title: "Target the right audience", text: "Use class audiences for reminders that only affect one group." },
              { title: "Pin what matters", text: "Pin time-sensitive notices so they stay at the top of the list." },
              { title: "Use Urgent sparingly", text: "Reserve the urgent flag for safety and same-day changes." },
            ].map((tip) => (
              <div key={tip.title} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700"><CheckCircle2 size={11} className="text-emerald-500" /> {tip.title}</p>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-400">{tip.text}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionHeading title="This week" description="Noticeboard activity" />
          <div className="mt-3 space-y-2.5">
            {visible.slice(0, 4).map((announcement) => {
              const days = Math.round((parseDate(new Date().toISOString().slice(0, 10)).getTime() - parseDate(announcement.date).getTime()) / 86400000);
              return (
                <div key={announcement.id} className="flex items-center gap-2.5">
                  <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", announcement.category === "Urgent" ? "bg-rose-500" : announcement.category === "Event" ? "bg-violet-500" : "bg-sky-500")} />
                  <p className="min-w-0 flex-1 truncate text-[10px] font-medium text-slate-600">{announcement.title}</p>
                  <span className="text-[9px] text-slate-400">{days <= 0 ? "Today" : `${days}d ago`}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50/70 p-3">
            <Sparkles size={13} className="mt-0.5 shrink-0 text-sky-600" />
            <p className="text-[9px] leading-relaxed text-sky-800/70">Notices are delivered to the matching portals instantly in this demo.</p>
          </div>
        </Card>
      </div>

      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        size="lg"
        title="Publish an announcement"
        description="Share a notice with the right audience. It appears in their portal immediately."
        footer={
          <>
            <Button variant="secondary" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button type="submit" form="announcement-form" leftIcon={<Megaphone size={15} />}>Publish announcement</Button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={submit} className="space-y-4">
          <Field label="Headline" required error={errors.title}>
            <Input value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Winter concert tickets now available" invalid={!!errors.title} />
          </Field>
          <Field label="Message" required error={errors.body}>
            <Textarea rows={5} value={values.body} onChange={(event) => setValues((current) => ({ ...current, body: event.target.value }))} placeholder="Write the full notice. Include dates, times and any action required…" invalid={!!errors.body} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Audience" required>
              <Select value={values.audience} onChange={(event) => setValues((current) => ({ ...current, audience: event.target.value }))}>
                {composeAudiences.map((audience) => <option key={audience}>{audience}</option>)}
              </Select>
            </Field>
            <Field label="Category">
              <Select value={values.category} onChange={(event) => setValues((current) => ({ ...current, category: event.target.value as Announcement["category"] }))}>
                {CATEGORIES.map((entry) => <option key={entry}>{entry}</option>)}
              </Select>
            </Field>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold text-slate-700">Pin this announcement</p>
              <p className="text-[9px] text-slate-400">Pinned notices stay at the top of the noticeboard.</p>
            </div>
            <Toggle checked={values.pinned} onChange={(checked) => setValues((current) => ({ ...current, pinned: checked }))} />
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <Filter size={13} className="mt-0.5 shrink-0 text-sky-600" />
            <p className="text-[9px] leading-relaxed text-sky-800/70">Everyone in the selected audience will see this notice. Class-specific posts are visible only to that class, its teachers and guardians.</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAnnouncement(deleteTarget.id);
            showToast("Announcement removed.");
          }
        }}
        title="Delete this announcement?"
        description={`"${deleteTarget?.title ?? "This notice"}" will be permanently removed from every portal.`}
        confirmLabel="Delete announcement"
      />
    </div>
  );
}
