"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LibraryBig,
  Plus,
  RotateCcw,
  SearchX,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Book, BookIssue } from "@/lib/types";
import { cn, formatDate, percentage, toISODate } from "@/lib/utils";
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
import { Field, Input, SearchInput, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";

const CATEGORIES = ["All", "Fiction", "Science", "History", "Biography", "Textbook", "Technology"];

function dueMeta(issue: BookIssue) {
  const today = toISODate(new Date());
  const diff = Math.round((new Date(`${issue.dueDate}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86400000);
  if (issue.returnDate) return { label: "Returned", tone: "success" as const, diff };
  if (diff < 0) return { label: `${Math.abs(diff)} days overdue`, tone: "danger" as const, diff };
  if (diff === 0) return { label: "Due today", tone: "warning" as const, diff };
  return { label: `${diff} days left`, tone: diff <= 3 ? "warning" as const : "neutral" as const, diff };
}

export default function LibraryPage() {
  const { data, user, issueBook, returnBook, showToast } = useDemo();
  const [tab, setTab] = useState("catalogue");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("all");
  const [issueTarget, setIssueTarget] = useState<Book | null>(null);
  const [issueStudentId, setIssueStudentId] = useState("");
  const [issueDueDate, setIssueDueDate] = useState(toISODate(new Date(Date.now() + 14 * 86400000)));
  const [issueError, setIssueError] = useState("");
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [loanFilter, setLoanFilter] = useState("active");

  const isManager = user?.role === "admin" || user?.role === "super-admin";
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const isFamily = !!linkedStudent;

  const books = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.books
      .filter((book) => category === "All" || book.category === category)
      .filter((book) => availability === "all" || (availability === "available" ? book.copiesAvailable > 0 : book.copiesAvailable === 0))
      .filter((book) => !query || `${book.title} ${book.author} ${book.isbn} ${book.category}`.toLowerCase().includes(query))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [availability, category, data, search]);

  const scopedIssues = useMemo(() => {
    if (!data) return [];
    const source = isFamily && linkedStudent ? data.issues.filter((issue) => issue.studentId === linkedStudent.id) : data.issues;
    return source
      .filter((issue) => {
        if (loanFilter === "active") return !issue.returnDate;
        if (loanFilter === "overdue") return !issue.returnDate && issue.dueDate < toISODate(new Date());
        if (loanFilter === "returned") return !!issue.returnDate;
        return true;
      })
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }, [data, isFamily, linkedStudent, loanFilter]);

  if (!data || !user) return null;

  const activeLoans = data.issues.filter((issue) => !issue.returnDate);
  const overdueLoans = activeLoans.filter((issue) => issue.dueDate < toISODate(new Date()));
  const totalCopies = data.books.reduce((sum, book) => sum + book.copiesTotal, 0);
  const availableCopies = data.books.reduce((sum, book) => sum + book.copiesAvailable, 0);

  function openIssue(book: Book) {
    setIssueTarget(book);
    setIssueStudentId(isFamily && linkedStudent ? linkedStudent.id : data!.students[0]?.id ?? "");
    setIssueDueDate(toISODate(new Date(Date.now() + 14 * 86400000)));
    setIssueError("");
  }

  function submitIssue(event: React.FormEvent) {
    event.preventDefault();
    if (!issueTarget) return;
    if (!issueStudentId) {
      setIssueError("Select the student borrowing this book.");
      return;
    }
    if (!issueDueDate || issueDueDate <= toISODate(new Date())) {
      setIssueError("Choose a due date after today.");
      return;
    }
    const result = issueBook(issueTarget.id, issueStudentId, issueDueDate);
    if (!result.ok) {
      setIssueError(result.error ?? "This book could not be issued.");
      return;
    }
    setIssueTarget(null);
  }

  const loansColumns = (issues: BookIssue[]) => (
    <div className="divide-y divide-slate-100">
      {issues.map((issue) => {
        const book = data.books.find((entry) => entry.id === issue.bookId);
        const student = data.students.find((entry) => entry.id === issue.studentId);
        const meta = dueMeta(issue);
        return (
          <div key={issue.id} className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex h-9 w-7 shrink-0 items-center justify-center rounded-sm text-white shadow-sm" style={{ backgroundColor: book?.color ?? "#475569" }}>
                <BookOpen size={12} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-slate-700">{book?.title ?? "Unknown title"}</p>
                <p className="text-[8.5px] text-slate-400">{issue.id} · Issued {formatDate(issue.issueDate, "short")}</p>
              </div>
            </div>
            {!isFamily && (
              <div className="flex min-w-0 items-center gap-2 sm:w-[180px]">
                <Avatar name={`${student?.firstName ?? "?"} ${student?.lastName ?? ""}`} size="xs" />
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-medium text-slate-600">{student?.firstName} {student?.lastName}</p>
                  <p className="truncate text-[8px] text-slate-400">{student?.admissionNo}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 sm:w-[210px]">
              <Badge tone={meta.tone} dot>{meta.label}</Badge>
              <span className="text-[8.5px] text-slate-400">due {formatDate(issue.dueDate, "short")}</span>
            </div>
            <div className="sm:ml-auto">
              {!issue.returnDate && isManager ? (
                <Button size="sm" variant="secondary" leftIcon={<RotateCcw size={12} />} onClick={() => returnBook(issue.id)}>Return</Button>
              ) : issue.returnDate ? (
                <p className="flex items-center gap-1 text-[9px] text-slate-400"><CheckCircle2 size={10} className="text-emerald-500" /> {formatDate(issue.returnDate, "short")}</p>
              ) : (
                <p className="text-[9px] text-slate-400">Please return at the desk</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Learning hub"
        title={isFamily ? "My library" : "Library"}
        description={
          isFamily
            ? "Current loans, due dates and a catalogue of books to borrow next."
            : "A living catalogue of the school collection, with loans and returns at a glance."
        }
        actions={
          isManager ? (
            <Badge tone={overdueLoans.length ? "warning" : "success"} className="h-9 px-3"><Clock3 size={13} /> {overdueLoans.length} overdue</Badge>
          ) : (
            <Badge tone="sky" className="h-9 px-3"><LibraryBig size={13} /> {data.books.length} titles</Badge>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><LibraryBig size={17} /></span>
            <span className="text-[9px] font-bold text-sky-600">{CATEGORIES.length - 1} categories</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{data.books.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Titles in the catalogue</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><BookMarked size={17} /></span>
            <span className="text-[9px] font-bold text-violet-600">{percentage(activeLoans.length, totalCopies)}% in use</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{activeLoans.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Books currently on loan</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">Ready to borrow</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{availableCopies}</p>
          <p className="mt-1 text-[10px] text-slate-400">Copies on the shelf</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><AlertTriangle size={17} /></span>
            <span className="text-[9px] font-bold text-amber-600">Follow up</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{overdueLoans.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Overdue loans</p>
        </Card>
      </div>

      <Tabs
        items={[
          ...(isFamily ? [{ id: "loans", label: "My loans", icon: <BookMarked size={14} />, count: scopedIssues.filter((issue) => !issue.returnDate).length }] : []),
          { id: "catalogue", label: "Catalogue", icon: <LibraryBig size={14} />, count: data.books.length },
          ...(!isFamily ? [{ id: "loans", label: "Loans & returns", icon: <BookMarked size={14} />, count: activeLoans.length }] : []),
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "catalogue" && (
        <>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <SearchInput value={search} onChange={setSearch} placeholder="Search title, author or ISBN…" className="w-full lg:max-w-[320px]" />
            <div className="flex gap-2">
              <Select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 w-auto min-w-[130px] text-[11px]">
                {CATEGORIES.map((entry) => <option key={entry} value={entry}>{entry === "All" ? "All categories" : entry}</option>)}
              </Select>
              <Select value={availability} onChange={(event) => setAvailability(event.target.value)} className="h-10 w-auto min-w-[140px] text-[11px]">
                <option value="all">Any availability</option>
                <option value="available">Available now</option>
                <option value="out">All copies out</option>
              </Select>
            </div>
            <p className="text-[10px] text-slate-400 lg:ml-auto">{books.length} of {data.books.length} titles</p>
          </div>

          {books.length === 0 ? (
            <Card><EmptyState icon={SearchX} title="No books match your search" description="Try another category, author or title." /></Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {books.map((book) => {
                const active = data.issues.filter((issue) => issue.bookId === book.id && !issue.returnDate).length;
                const ready = book.copiesAvailable > 0;
                return (
                  <Card key={book.id} interactive className="flex gap-3 p-3.5">
                    <button type="button" onClick={() => setDetailBook(book)} className="relative flex h-[104px] w-[74px] shrink-0 flex-col justify-between overflow-hidden rounded-lg p-2.5 text-left text-white shadow-md" style={{ backgroundColor: book.color }}>
                      <span className="absolute inset-y-0 left-0 w-1 bg-black/15" />
                      <span className="text-[7px] font-bold uppercase tracking-[0.08em] text-white/60">{book.category}</span>
                      <span className="font-display text-[10px] font-extrabold leading-tight line-clamp-4">{book.title}</span>
                      <span className="text-[6.5px] text-white/60">{book.author.split(" ").slice(-1)[0]}</span>
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <h3 className="truncate text-[11px] font-bold text-slate-800">{book.title}</h3>
                          <p className="truncate text-[9px] text-slate-400">{book.author}</p>
                        </div>
                        <Badge tone={ready ? "success" : "danger"} dot className="shrink-0 text-[8px]">{ready ? "Available" : "Out"}</Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <Badge tone="neutral" className="text-[8px]">{book.shelf}</Badge>
                        <Badge tone="neutral" className="text-[8px]">{book.publishYear}</Badge>
                      </div>
                      <div className="mt-2">
                        <div className="mb-1 flex items-center justify-between text-[8px] text-slate-400">
                          <span>Copies</span><span className="font-bold text-slate-600">{book.copiesAvailable}/{book.copiesTotal}</span>
                        </div>
                        <Progress value={percentage(book.copiesAvailable, book.copiesTotal)} size="sm" barClassName={ready ? "bg-emerald-400" : "bg-rose-300"} />
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <button type="button" onClick={() => setDetailBook(book)} className="text-[8.5px] font-semibold text-slate-400 transition hover:text-sky-600">Details</button>
                        {isManager ? (
                          <Button size="sm" variant="secondary" disabled={!ready} onClick={() => openIssue(book)} leftIcon={<Plus size={11} />}>Issue</Button>
                        ) : (
                          <span className={cn("flex items-center gap-1 text-[8px] font-medium", ready ? "text-emerald-600" : "text-rose-500")}>
                            {ready ? <><CheckCircle2 size={9} /> Ask at the desk</> : <><Clock3 size={9} /> {active} on loan</>}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <SectionHeading title="Collection breakdown" description="Titles and copies by category" />
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {CATEGORIES.filter((entry) => entry !== "All").map((entry) => {
                  const entries = data.books.filter((book) => book.category === entry);
                  const copies = entries.reduce((sum, book) => sum + book.copiesTotal, 0);
                  const out = entries.reduce((sum, book) => sum + (book.copiesTotal - book.copiesAvailable), 0);
                  return (
                    <div key={entry} className="rounded-xl border border-slate-100 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold text-slate-700">{entry}</p>
                        <span className="text-[8.5px] text-slate-400">{entries.length} titles</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Progress value={percentage(copies - out, copies)} size="sm" barClassName="bg-sky-500" />
                        <span className="shrink-0 text-[8.5px] font-semibold text-slate-500">{copies - out}/{copies}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Library hours" description="This week" />
              <div className="mt-3 space-y-2 text-[10px]">
                {[
                  ["Monday – Thursday", "7:45 AM – 4:30 PM"],
                  ["Friday", "7:45 AM – 3:30 PM"],
                  ["Exam period", "Open until 5:30 PM"],
                  ["Saturday", "Closed"],
                ].map(([day, hours]) => (
                  <div key={day} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0">
                    <span className="text-slate-500">{day}</span>
                    <span className="font-semibold text-slate-700">{hours}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50/70 p-3">
                <Sparkles size={12} className="mt-0.5 shrink-0 text-sky-600" />
                <p className="text-[8.5px] leading-relaxed text-sky-800/70">Students may borrow two books for up to 14 days. Renewals are available at the front desk.</p>
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === "loans" && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <SectionHeading title={isFamily ? "Borrowing history" : "Loans & returns"} description={isFamily ? "Books currently with your family" : "Every active and returned loan"} />
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "active", label: "Active" },
                { id: "overdue", label: "Overdue" },
                { id: "returned", label: "Returned" },
                { id: "all", label: "All" },
              ].map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setLoanFilter(entry.id)}
                  className={cn("rounded-lg border px-2.5 py-1 text-[9px] font-semibold transition", loanFilter === entry.id ? "border-ink bg-ink text-white" : "border-slate-200 text-slate-500 hover:border-slate-300")}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>
          {scopedIssues.length === 0 ? (
            <EmptyState icon={BookMarked} title={loanFilter === "overdue" ? "No overdue books" : "No loans in this view"} description={loanFilter === "overdue" ? "Every borrowed book is still within its due date." : "Try another filter to see loan history."} />
          ) : loansColumns(scopedIssues)}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-2.5">
            <p className="text-[9px] text-slate-400">{scopedIssues.length} records · {loanFilter === "all" ? "full history" : loanFilter}</p>
            <p className="flex items-center gap-1 text-[9px] text-slate-400"><Users size={10} /> {isFamily ? "Family account" : `${new Set(scopedIssues.map((issue) => issue.studentId)).size} borrowers`}</p>
          </div>
        </Card>
      )}

      {/* Issue modal */}
      <Modal
        open={!!issueTarget}
        onClose={() => setIssueTarget(null)}
        size="md"
        title="Issue a library book"
        description={issueTarget ? `${issueTarget.title} · ${issueTarget.copiesAvailable} copies available` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIssueTarget(null)}>Cancel</Button>
            <Button type="submit" form="issue-form" leftIcon={<BookMarked size={14} />}>Issue book</Button>
          </>
        }
      >
        {issueTarget && (
          <form id="issue-form" onSubmit={submitIssue} className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <span className="flex h-14 w-10 shrink-0 items-center justify-center rounded text-white" style={{ backgroundColor: issueTarget.color }}><BookOpen size={15} /></span>
              <div>
                <p className="text-[11px] font-bold text-slate-700">{issueTarget.title}</p>
                <p className="text-[9px] text-slate-400">{issueTarget.author} · Shelf {issueTarget.shelf} · {issueTarget.isbn}</p>
              </div>
            </div>
            <Field label="Borrowing student" required error={issueError && !issueStudentId ? issueError : undefined}>
              <Select value={issueStudentId} onChange={(event) => { setIssueStudentId(event.target.value); setIssueError(""); }} invalid={!!issueError && !issueStudentId}>
                <option value="">Select a student</option>
                {[...data.students]
                  .filter((student) => student.status === "Active")
                  .sort((a, b) => a.firstName.localeCompare(b.firstName))
                  .map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {data.classes.find((entry) => entry.id === student.classId)?.name} {data.classes.find((entry) => entry.id === student.classId)?.section}</option>)}
              </Select>
            </Field>
            <Field label="Due date" required error={issueError && issueStudentId ? issueError : undefined}>
              <Input type="date" min={toISODate(new Date(Date.now() + 86400000))} value={issueDueDate} onChange={(event) => { setIssueDueDate(event.target.value); setIssueError(""); }} invalid={!!issueError && !!issueStudentId} />
            </Field>
            <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
              <CalendarDays size={13} className="mt-0.5 shrink-0 text-sky-600" />
              <p className="text-[9px] leading-relaxed text-sky-800/70">Standard loans run for 14 days. The title's available copy count updates instantly across the catalogue.</p>
            </div>
          </form>
        )}
      </Modal>

      {/* Book detail */}
      <Modal
        open={!!detailBook}
        onClose={() => setDetailBook(null)}
        size="lg"
        title={detailBook?.title ?? "Book details"}
        description={detailBook ? `${detailBook.author} · ${detailBook.category}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetailBook(null)}>Close</Button>
            {isManager && detailBook && detailBook.copiesAvailable > 0 && (
              <Button leftIcon={<Plus size={14} />} onClick={() => { openIssue(detailBook); setDetailBook(null); }}>Issue this book</Button>
            )}
          </>
        }
      >
        {detailBook && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="relative flex h-[150px] w-[105px] shrink-0 flex-col justify-between overflow-hidden rounded-lg p-3 text-white shadow-lg" style={{ backgroundColor: detailBook.color }}>
                <span className="absolute inset-y-0 left-0 w-1.5 bg-black/15" />
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-white/60">{detailBook.category}</span>
                <span className="font-display text-[13px] font-extrabold leading-tight">{detailBook.title}</span>
                <span className="text-[7.5px] text-white/60">{detailBook.author}</span>
              </div>
              <div className="space-y-2 text-[10px]">
                <p className="flex items-center justify-between gap-4"><span className="text-slate-400">ISBN</span><span className="font-semibold text-slate-700">{detailBook.isbn}</span></p>
                <p className="flex items-center justify-between gap-4"><span className="text-slate-400">Published</span><span className="font-semibold text-slate-700">{detailBook.publishYear}</span></p>
                <p className="flex items-center justify-between gap-4"><span className="text-slate-400">Shelf</span><span className="font-semibold text-slate-700">{detailBook.shelf}</span></p>
                <p className="flex items-center justify-between gap-4"><span className="text-slate-400">Copies</span><span className="font-semibold text-slate-700">{detailBook.copiesAvailable} of {detailBook.copiesTotal} ready</span></p>
                <Badge tone={detailBook.copiesAvailable > 0 ? "success" : "danger"} dot>{detailBook.copiesAvailable > 0 ? "Available to borrow" : "All copies on loan"}</Badge>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="mb-1.5 flex items-center justify-between text-[9px]">
                <span className="text-slate-500">Shelf availability</span>
                <span className="font-bold text-slate-600">{percentage(detailBook.copiesAvailable, detailBook.copiesTotal)}%</span>
              </div>
              <Progress value={percentage(detailBook.copiesAvailable, detailBook.copiesTotal)} size="sm" barClassName="bg-emerald-500" />
            </div>
            {isManager && (
              <div>
                <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Current borrowers</p>
                <div className="space-y-1.5">
                  {data.issues.filter((issue) => issue.bookId === detailBook.id && !issue.returnDate).slice(0, 4).map((issue) => {
                    const student = data.students.find((entry) => entry.id === issue.studentId);
                    return (
                      <div key={issue.id} className="flex items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-1.5">
                        <Avatar name={`${student?.firstName ?? "?"} ${student?.lastName ?? ""}`} size="xs" />
                        <p className="min-w-0 flex-1 truncate text-[9.5px] text-slate-600">{student?.firstName} {student?.lastName}</p>
                        <span className="text-[8px] text-slate-400">due {formatDate(issue.dueDate, "short")}</span>
                      </div>
                    );
                  })}
                  {data.issues.filter((issue) => issue.bookId === detailBook.id && !issue.returnDate).length === 0 && <p className="text-[9px] text-slate-400">No active loans for this title.</p>}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
