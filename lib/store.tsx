"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { createSeedData, DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_STUDENT_ID, DEMO_TEACHER_ID } from "./seed";
import type {
  AttendanceRecord,
  AttendanceStatus,
  DemoData,
  DemoAccount,
  Exam,
  ExamResult,
  FeeInvoice,
  PaymentRecord,
  Role,
  SessionUser,
  TimetableSlot,
  UserAccount,
} from "./types";
import { classLabel } from "./utils";

const DATA_KEY = "bfis_demo_data_v1";
const SESSION_KEY = "bfis_demo_session_v1";

type ToastType = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface AddStudentInput extends Omit<import("./types").Student, "id"> {
  id?: string;
}
interface AddTeacherInput extends Omit<import("./types").Teacher, "id"> {
  id?: string;
}

interface DemoContextValue {
  data: DemoData | null;
  user: SessionUser | null;
  ready: boolean;
  accounts: DemoAccount[];
  login: (role: Role, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  showToast: (message: string, type?: ToastType) => void;
  resetDemo: () => void;
  addStudent: (student: AddStudentInput) => string;
  updateStudent: (id: string, updates: Partial<import("./types").Student>) => void;
  deleteStudent: (id: string) => void;
  promoteStudents: (fromClassId: string, toClassId: string, academicYear: string) => void;
  addTeacher: (teacher: AddTeacherInput) => string;
  updateTeacher: (id: string, updates: Partial<import("./types").Teacher>) => void;
  deleteTeacher: (id: string) => void;
  addClass: (input: import("./types").SchoolClass) => void;
  addSubject: (input: import("./types").Subject) => void;
  updateClass: (id: string, updates: Partial<import("./types").SchoolClass>) => void;
  saveAttendance: (date: string, entityType: "student" | "teacher", entries: { entityId: string; status: AttendanceStatus; note?: string }[]) => void;
  recordPayment: (invoiceId: string, amount: number, method: PaymentRecord["method"]) => { ok: boolean; error?: string };
  addInvoice: (invoice: FeeInvoice) => void;
  addExam: (exam: Exam) => void;
  saveExamResults: (examId: string, entries: { studentId: string; marks: Record<string, number> }[]) => void;
  publishExam: (examId: string) => void;
  addHomework: (input: import("./types").Homework) => void;
  addMaterial: (input: import("./types").StudyMaterial) => void;
  addAnnouncement: (input: import("./types").Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  addTimetableSlot: (input: TimetableSlot) => { ok: boolean; error?: string };
  deleteTimetableSlot: (id: string) => void;
  assignTransport: (studentId: string, routeId: string | undefined) => void;
  addVehicle: (input: import("./types").Vehicle) => void;
  addRoute: (input: import("./types").TransportRoute) => void;
  issueBook: (bookId: string, studentId: string, dueDate: string) => { ok: boolean; error?: string };
  returnBook: (issueId: string) => void;
  addUser: (user: UserAccount) => void;
  updateUser: (id: string, updates: Partial<UserAccount>) => void;
  updateSettings: (updates: Partial<DemoData["settings"]>) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function buildSession(role: Role, data: DemoData): SessionUser {
  const student = data.students.find((entry) => entry.id === DEMO_STUDENT_ID);
  const teacher = data.teachers.find((entry) => entry.id === DEMO_TEACHER_ID);
  if (role === "super-admin") {
    return { role, name: "Alex Morgan", email: "superadmin@brightfuture.edu", title: "Platform Owner" };
  }
  if (role === "admin") {
    return { role, name: "Olivia Bennett", email: "admin@brightfuture.edu", title: "School Administrator" };
  }
  if (role === "teacher") {
    return {
      role,
      name: teacher ? `${teacher.firstName} ${teacher.lastName}` : "Sarah Mitchell",
      email: "teacher@brightfuture.edu",
      title: teacher ? `${teacher.designation} · ${classLabel(data.classes, "c10")}` : "Senior English Teacher",
      teacherId: teacher?.id ?? DEMO_TEACHER_ID,
    };
  }
  if (role === "student") {
    return {
      role,
      name: student ? `${student.firstName} ${student.lastName}` : "Aarav Mehta",
      email: "student@brightfuture.edu",
      title: student ? `${classLabel(data.classes, student.classId)} · Roll ${student.rollNo}` : "Grade 8A · Roll 1",
      studentId: student?.id,
    };
  }
  return {
    role,
    name: student?.guardian.name ?? "Priya Mehta",
    email: "parent@brightfuture.edu",
    title: student ? `Parent of ${student.firstName} ${student.lastName} · ${classLabel(data.classes, student.classId)}` : "Parent",
    childId: student?.id,
  };
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
}

function makeActivity(title: string, detail: string, type: import("./types").Activity["type"] = "system" as never) {
  return {
    id: newId("act"),
    type,
    title,
    detail,
    time: "Just now",
    actor: "You",
  };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;
    let nextData: DemoData;
    try {
      const raw = window.localStorage.getItem(DATA_KEY);
      nextData = raw ? (JSON.parse(raw) as DemoData) : createSeedData();
    } catch {
      nextData = createSeedData();
    }
    setData(nextData);
    try {
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const parsed = JSON.parse(rawSession) as { role?: Role };
        if (parsed.role) {
          setUser(buildSession(parsed.role, nextData));
        }
      }
    } catch {
      // Ignore malformed demo sessions and show the login screen.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!data || !ready) return;
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch {
      console.warn("Demo data could not be persisted to local storage.");
    }
  }, [data, ready]);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const updateData = useCallback((updater: (current: DemoData) => DemoData) => {
    setData((current) => (current ? updater(current) : current));
  }, []);

  const pushActivity = useCallback(
    (title: string, detail: string, type: import("./types").Activity["type"]) => {
      updateData((current) => ({
        ...current,
        activities: [makeActivity(title, detail, type), ...current.activities].slice(0, 20),
      }));
    },
    [updateData],
  );

  const login = useCallback(
    (role: Role, password: string) => {
      if (!data) return { ok: false, error: "Demo data is still loading. Please try again." };
      if (password !== DEMO_PASSWORD) return { ok: false, error: "Incorrect password. Use the demo password shown below." };
      const nextUser = buildSession(role, data);
      setUser(nextUser);
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ role }));
      return { ok: true };
    },
    [data],
  );

  const logout = useCallback(() => {
    setUser(null);
    window.localStorage.removeItem(SESSION_KEY);
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = createSeedData();
    setData(fresh);
    if (user) {
      const session = buildSession(user.role, fresh);
      setUser(session);
    }
    showToast("Demo data has been reset to its original state.", "success");
  }, [showToast, user]);

  const addStudent = useCallback(
    (student: AddStudentInput) => {
      const id = student.id ?? newId("stu");
      updateData((current) => {
        const admissionNo = student.admissionNo || `BFIS/${new Date().getFullYear()}/${String(current.students.length + 1).padStart(4, "0")}`;
        const added = { ...student, id, admissionNo } as import("./types").Student;
        return {
          ...current,
          students: [added, ...current.students],
          activities: [makeActivity("New student admitted", `${added.firstName} ${added.lastName} added to ${classLabel(current.classes, added.classId)}`, "student"), ...current.activities].slice(0, 20),
        };
      });
      showToast("Student added successfully.");
      return id;
    },
    [showToast, updateData],
  );

  const updateStudent = useCallback(
    (id: string, updates: Partial<import("./types").Student>) => {
      updateData((current) => ({
        ...current,
        students: current.students.map((student) => (student.id === id ? { ...student, ...updates } : student)),
      }));
      showToast("Student profile updated.");
    },
    [showToast, updateData],
  );

  const deleteStudent = useCallback(
    (id: string) => {
      updateData((current) => ({
        ...current,
        students: current.students.filter((student) => student.id !== id),
        invoices: current.invoices.filter((invoice) => invoice.studentId !== id),
        attendance: current.attendance.filter((record) => !(record.entityType === "student" && record.entityId === id)),
        results: current.results.filter((result) => result.studentId !== id),
        issues: current.issues.filter((issue) => issue.studentId !== id),
      }));
      showToast("Student record removed.", "info");
    },
    [showToast, updateData],
  );

  const promoteStudents = useCallback(
    (fromClassId: string, toClassId: string, academicYear: string) => {
      const studentsToPromote = data?.students.filter((student) => student.classId === fromClassId) ?? [];
      if (!studentsToPromote.length) {
        showToast("No students are enrolled in the selected class.", "error");
        return;
      }
      updateData((current) => {
        const promotedIds = new Set(studentsToPromote.map((student) => student.id));
        const targetStudents = current.students.filter(
          (student) => student.classId === toClassId && !promotedIds.has(student.id),
        );
        const ordered = [
          ...targetStudents,
          ...current.students.filter((student) => promotedIds.has(student.id)),
        ];
        const newRolls = new Map(ordered.map((student, index) => [student.id, index + 1]));
        return {
          ...current,
          students: current.students.map((student) =>
            promotedIds.has(student.id)
              ? {
                  ...student,
                  classId: toClassId,
                  academicYear,
                  rollNo: newRolls.get(student.id) ?? student.rollNo,
                }
              : student,
          ),
          activities: [
            makeActivity(
              "Students promoted",
              `${studentsToPromote.length} students promoted from ${classLabel(current.classes, fromClassId)} to ${classLabel(current.classes, toClassId)}`,
              "student",
            ),
            ...current.activities,
          ].slice(0, 20),
        };
      });
      showToast(`${studentsToPromote.length} students promoted to ${classLabel(data?.classes ?? [], toClassId)}.`);
    },
    [data?.classes, data?.students, showToast, updateData],
  );

  const addTeacher = useCallback(
    (teacher: AddTeacherInput) => {
      const id = teacher.id ?? newId("emp");
      updateData((current) => {
        const added = { ...teacher, id } as import("./types").Teacher;
        return {
          ...current,
          teachers: [added, ...current.teachers],
          activities: [makeActivity("New staff member added", `${added.firstName} ${added.lastName} joined as ${added.designation}`, "teacher"), ...current.activities].slice(0, 20),
        };
      });
      showToast("Staff member added successfully.");
      return id;
    },
    [showToast, updateData],
  );

  const updateTeacher = useCallback(
    (id: string, updates: Partial<import("./types").Teacher>) => {
      updateData((current) => ({
        ...current,
        teachers: current.teachers.map((teacher) => (teacher.id === id ? { ...teacher, ...updates } : teacher)),
      }));
      showToast("Staff profile updated.");
    },
    [showToast, updateData],
  );

  const deleteTeacher = useCallback(
    (id: string) => {
      updateData((current) => ({
        ...current,
        teachers: current.teachers.filter((teacher) => teacher.id !== id),
      }));
      showToast("Staff record removed.", "info");
    },
    [showToast, updateData],
  );

  const addClass = useCallback(
    (input: import("./types").SchoolClass) => {
      updateData((current) => ({ ...current, classes: [...current.classes, input] }));
      showToast("Class created successfully.");
    },
    [showToast, updateData],
  );

  const updateClass = useCallback(
    (id: string, updates: Partial<import("./types").SchoolClass>) => {
      updateData((current) => ({
        ...current,
        classes: current.classes.map((schoolClass) => (schoolClass.id === id ? { ...schoolClass, ...updates } : schoolClass)),
      }));
      showToast("Class updated.");
    },
    [showToast, updateData],
  );

  const addSubject = useCallback(
    (input: import("./types").Subject) => {
      updateData((current) => ({ ...current, subjects: [...current.subjects, input] }));
      showToast("Subject allocation created.");
    },
    [showToast, updateData],
  );

  const saveAttendance = useCallback(
    (date: string, entityType: "student" | "teacher", entries: { entityId: string; status: AttendanceStatus; note?: string }[]) => {
      updateData((current) => {
        const remaining = current.attendance.filter(
          (record) => !(record.date === date && record.entityType === entityType && entries.some((entry) => entry.entityId === record.entityId)),
        );
        const next: AttendanceRecord[] = entries.map((entry) => ({
          id: `att-${date}-${entityType}-${entry.entityId}`,
          date,
          entityId: entry.entityId,
          entityType,
          status: entry.status,
          note: entry.note,
        }));
        return { ...current, attendance: [...remaining, ...next] };
      });
      showToast(`${entityType === "student" ? "Student" : "Staff"} attendance saved for ${date}.`);
    },
    [showToast, updateData],
  );

  const recordPayment = useCallback(
    (invoiceId: string, amount: number, method: PaymentRecord["method"]) => {
      const invoice = data?.invoices.find((entry) => entry.id === invoiceId);
      let error: string | undefined;
      if (!invoice) error = "Invoice could not be found.";
      else if (amount <= 0) error = "Payment amount must be greater than zero.";
      else if (amount > invoice.amount - invoice.paidAmount) error = "Payment cannot exceed the outstanding balance.";
      if (error || !invoice) {
        showToast(error ?? "Invoice could not be found.", "error");
        return { ok: false, error };
      }
      const payment: PaymentRecord = {
        id: newId("pay"),
        amount,
        date: new Date().toISOString().slice(0, 10),
        method,
        reference: `TXN-${Math.floor(100000 + Math.random() * 899999)}`,
      };
      updateData((current) => ({
        ...current,
        invoices: current.invoices.map((entry) =>
          entry.id === invoiceId
            ? { ...entry, paidAmount: entry.paidAmount + amount, payments: [payment, ...entry.payments] }
            : entry,
        ),
        activities: [makeActivity("Fee payment received", `${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)} received for ${invoice.id}`, "fee"), ...current.activities].slice(0, 20),
      }));
      showToast("Payment recorded and receipt generated.");
      return { ok: true };
    },
    [data?.invoices, showToast, updateData],
  );

  const addInvoice = useCallback(
    (invoice: FeeInvoice) => {
      updateData((current) => ({ ...current, invoices: [invoice, ...current.invoices] }));
      showToast("Fee invoice generated.");
    },
    [showToast, updateData],
  );

  const addExam = useCallback(
    (exam: Exam) => {
      updateData((current) => ({ ...current, exams: [exam, ...current.exams] }));
      showToast("Examination created.");
    },
    [showToast, updateData],
  );

  const saveExamResults = useCallback(
    (examId: string, entries: { studentId: string; marks: Record<string, number> }[]) => {
      updateData((current) => {
        const others = current.results.filter(
          (result) => !(result.examId === examId && entries.some((entry) => entry.studentId === result.studentId)),
        );
        const next: ExamResult[] = entries.map((entry) => ({
          id: `res-${examId}-${entry.studentId}`,
          examId,
          studentId: entry.studentId,
          marks: entry.marks,
        }));
        return { ...current, results: [...others, ...next] };
      });
      showToast("Marks saved successfully.");
    },
    [showToast, updateData],
  );

  const publishExam = useCallback(
    (examId: string) => {
      updateData((current) => ({
        ...current,
        exams: current.exams.map((exam) => (exam.id === examId ? { ...exam, published: true, status: "Completed" } : exam)),
      }));
      showToast("Exam results published to student and parent portals.");
    },
    [showToast, updateData],
  );

  const addHomework = useCallback(
    (input: import("./types").Homework) => {
      updateData((current) => ({ ...current, homework: [input, ...current.homework] }));
      showToast("Homework assigned.");
    },
    [showToast, updateData],
  );

  const addMaterial = useCallback(
    (input: import("./types").StudyMaterial) => {
      updateData((current) => ({ ...current, materials: [input, ...current.materials] }));
      showToast("Study material uploaded.");
    },
    [showToast, updateData],
  );

  const addAnnouncement = useCallback(
    (input: import("./types").Announcement) => {
      updateData((current) => ({
        ...current,
        announcements: [input, ...current.announcements],
        activities: [makeActivity("Announcement posted", input.title, "announcement"), ...current.activities].slice(0, 20),
      }));
      showToast("Announcement published.");
    },
    [showToast, updateData],
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      updateData((current) => ({
        ...current,
        announcements: current.announcements.filter((announcement) => announcement.id !== id),
      }));
      showToast("Announcement removed.", "info");
    },
    [showToast, updateData],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      updateData((current) => ({
        ...current,
        notifications: current.notifications.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
      }));
    },
    [updateData],
  );

  const markAllNotificationsRead = useCallback(() => {
    updateData((current) => ({
      ...current,
      notifications: current.notifications.map((notification) => ({ ...notification, read: true })),
    }));
  }, [updateData]);

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      if (!text.trim()) return;
      updateData((current) => ({
        ...current,
        conversations: current.conversations.map((conversation) => {
          if (conversation.id !== conversationId) return conversation;
          return {
            ...conversation,
            unread: 0,
            messages: [
              ...conversation.messages,
              {
                id: newId("msg"),
                senderId: user?.role ?? "user",
                senderName: user?.name ?? "You",
                text: text.trim(),
                timestamp: `Today, ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`,
              },
            ],
          };
        }),
      }));
      showToast("Message sent.");
    },
    [showToast, updateData, user],
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      updateData((current) => ({
        ...current,
        conversations: current.conversations.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation,
        ),
      }));
    },
    [updateData],
  );

  const addTimetableSlot = useCallback(
    (input: TimetableSlot) => {
      if (!data) return { ok: false, error: "Demo data is still loading." };
      const teacher = data.teachers.find((entry) => entry.id === input.teacherId);
      const conflict = data.timetable.find(
        (slot) =>
          slot.day === input.day &&
          slot.period === input.period &&
          slot.classId !== input.classId &&
          (slot.teacherId === input.teacherId || slot.room === input.room),
      );
      if (conflict) {
        const conflictType = conflict.teacherId === input.teacherId ? `${teacher?.firstName ?? "This teacher"} is already teaching ${classLabel(data.classes, conflict.classId)} at that time.` : `Room ${input.room} is already in use.`;
        showToast(conflictType, "error");
        return { ok: false, error: conflictType };
      }
      const sameClassSlot = data.timetable.find(
        (slot) => slot.classId === input.classId && slot.day === input.day && slot.period === input.period,
      );
      updateData((current) => ({
        ...current,
        timetable: [
          ...current.timetable.filter(
            (slot) => !(slot.classId === input.classId && slot.day === input.day && slot.period === input.period),
          ),
          { ...input, id: sameClassSlot ? sameClassSlot.id : input.id },
        ],
      }));
      showToast("Timetable updated. No conflicts found.");
      return { ok: true };
    },
    [data, showToast, updateData],
  );

  const deleteTimetableSlot = useCallback(
    (id: string) => {
      updateData((current) => ({ ...current, timetable: current.timetable.filter((slot) => slot.id !== id) }));
      showToast("Class removed from timetable.", "info");
    },
    [showToast, updateData],
  );

  const assignTransport = useCallback(
    (studentId: string, routeId: string | undefined) => {
      updateData((current) => ({
        ...current,
        students: current.students.map((student) => (student.id === studentId ? { ...student, transportRouteId: routeId } : student)),
      }));
      showToast(routeId ? "Transport route assigned." : "Transport assignment removed.");
    },
    [showToast, updateData],
  );

  const addVehicle = useCallback(
    (input: import("./types").Vehicle) => {
      updateData((current) => ({ ...current, vehicles: [...current.vehicles, input] }));
      showToast("Vehicle added to the fleet.");
    },
    [showToast, updateData],
  );

  const addRoute = useCallback(
    (input: import("./types").TransportRoute) => {
      updateData((current) => ({ ...current, routes: [...current.routes, input] }));
      showToast("Transport route created.");
    },
    [showToast, updateData],
  );

  const issueBook = useCallback(
    (bookId: string, studentId: string, dueDate: string) => {
      const book = data?.books.find((entry) => entry.id === bookId);
      if (!book || book.copiesAvailable <= 0) {
        const error = "No copies of this book are currently available.";
        showToast(error, "error");
        return { ok: false, error };
      }
      const issue = {
        id: newId("iss"),
        bookId,
        studentId,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate,
      };
      updateData((current) => ({
        ...current,
        issues: [issue, ...current.issues],
        books: current.books.map((entry) => (entry.id === bookId ? { ...entry, copiesAvailable: Math.max(0, entry.copiesAvailable - 1) } : entry)),
      }));
      showToast("Book issued successfully.");
      return { ok: true };
    },
    [data?.books, showToast, updateData],
  );

  const returnBook = useCallback(
    (issueId: string) => {
      updateData((current) => {
        const issue = current.issues.find((entry) => entry.id === issueId);
        if (!issue || issue.returnDate) return current;
        return {
          ...current,
          issues: current.issues.map((entry) =>
            entry.id === issueId ? { ...entry, returnDate: new Date().toISOString().slice(0, 10) } : entry,
          ),
          books: current.books.map((book) => (book.id === issue.bookId ? { ...book, copiesAvailable: Math.min(book.copiesTotal, book.copiesAvailable + 1) } : book)),
        };
      });
      showToast("Book returned. Inventory updated.");
    },
    [showToast, updateData],
  );

  const addUser = useCallback(
    (userAccount: UserAccount) => {
      updateData((current) => ({ ...current, users: [...current.users, userAccount] }));
      showToast("User account created.");
    },
    [showToast, updateData],
  );

  const updateUser = useCallback(
    (id: string, updates: Partial<UserAccount>) => {
      updateData((current) => ({
        ...current,
        users: current.users.map((entry) => (entry.id === id ? { ...entry, ...updates } : entry)),
      }));
      showToast("User account updated.");
    },
    [showToast, updateData],
  );

  const updateSettings = useCallback(
    (updates: Partial<DemoData["settings"]>) => {
      updateData((current) => ({ ...current, settings: { ...current.settings, ...updates } }));
      showToast("School settings saved.");
    },
    [showToast, updateData],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      data,
      user,
      ready,
      accounts: DEMO_ACCOUNTS,
      login,
      logout,
      showToast,
      resetDemo,
      addStudent,
      updateStudent,
      deleteStudent,
      promoteStudents,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      addClass,
      addSubject,
      updateClass,
      saveAttendance,
      recordPayment,
      addInvoice,
      addExam,
      saveExamResults,
      publishExam,
      addHomework,
      addMaterial,
      addAnnouncement,
      deleteAnnouncement,
      markNotificationRead,
      markAllNotificationsRead,
      sendMessage,
      markConversationRead,
      addTimetableSlot,
      deleteTimetableSlot,
      assignTransport,
      addVehicle,
      addRoute,
      issueBook,
      returnBook,
      addUser,
      updateUser,
      updateSettings,
    }),
    [
      data, user, ready, login, logout, showToast, resetDemo, addStudent, updateStudent, deleteStudent, promoteStudents,
      addTeacher, updateTeacher, deleteTeacher, addClass, addSubject, updateClass, saveAttendance,
      recordPayment, addInvoice, addExam, saveExamResults, publishExam, addHomework, addMaterial,
      addAnnouncement, deleteAnnouncement, markNotificationRead, markAllNotificationsRead, sendMessage,
      markConversationRead, addTimetableSlot, deleteTimetableSlot, assignTransport, addVehicle, addRoute,
      issueBook, returnBook, addUser, updateUser, updateSettings,
    ],
  );

  return (
    <DemoContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2 print:hidden">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/60 bg-white p-3.5 shadow-lift animate-slide-in"
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.type === "success" ? "bg-emerald-50 text-emerald-600" : toast.type === "error" ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-sky-600"
              }`}
            >
              {toast.type === "success" ? <CheckCircle2 size={17} /> : toast.type === "error" ? <AlertCircle size={17} /> : <Info size={17} />}
            </span>
            <p className="flex-1 pt-1 text-sm font-medium text-slate-700">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}
