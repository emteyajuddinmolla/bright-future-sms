import type {
  AttendanceRecord,
  AttendanceStatus,
  DemoData,
  Exam,
  ExamResult,
  FeeInvoice,
  SchoolClass,
  Student,
} from "./types";
import { feeTotals, getGrade, parseDate, percentage, toISODate } from "./utils";

export function getAttendanceSummary(
  attendance: AttendanceRecord[],
  date: string,
  entityType: "student" | "teacher",
) {
  const records = attendance.filter((record) => record.date === date && record.entityType === entityType);
  const counts: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, leave: 0 };
  records.forEach((record) => {
    counts[record.status] += 1;
  });
  const total = records.length;
  const presentEquivalent = counts.present + counts.late;
  return {
    ...counts,
    total,
    percentage: percentage(presentEquivalent, total),
  };
}

export function getStudentAttendance(
  attendance: AttendanceRecord[],
  studentId: string,
  fromDate?: string,
) {
  const records = attendance
    .filter((record) => record.entityId === studentId && record.entityType === "student" && (!fromDate || record.date >= fromDate))
    .sort((a, b) => b.date.localeCompare(a.date));
  const counts: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, leave: 0 };
  records.forEach((record) => {
    counts[record.status] += 1;
  });
  return {
    records,
    ...counts,
    total: records.length,
    percentage: percentage(counts.present + counts.late, records.length),
  };
}

export function getTeacherAttendance(
  attendance: AttendanceRecord[],
  teacherId: string,
  fromDate?: string,
) {
  const records = attendance
    .filter((record) => record.entityId === teacherId && record.entityType === "teacher" && (!fromDate || record.date >= fromDate))
    .sort((a, b) => b.date.localeCompare(a.date));
  const counts: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, leave: 0 };
  records.forEach((record) => {
    counts[record.status] += 1;
  });
  return {
    records,
    ...counts,
    total: records.length,
    percentage: percentage(counts.present + counts.late, records.length),
  };
}

export function getFinanceSummary(invoices: FeeInvoice[]) {
  const billed = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const collected = invoices.reduce((sum, invoice) => sum + invoice.paidAmount, 0);
  const pending = invoices.reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paidAmount), 0);
  const today = toISODate(new Date());
  const overdue = invoices.reduce(
    (sum, invoice) =>
      sum + (invoice.dueDate < today ? Math.max(0, invoice.amount - invoice.paidAmount) : 0),
    0,
  );
  const paidInvoices = invoices.filter((invoice) => feeTotals(invoice).status === "Paid").length;
  const partialInvoices = invoices.filter((invoice) => feeTotals(invoice).status === "Partial").length;
  const unpaidInvoices = invoices.filter((invoice) => feeTotals(invoice).status === "Unpaid").length;
  return {
    billed,
    collected,
    pending,
    overdue,
    paidInvoices,
    partialInvoices,
    unpaidInvoices,
    collectionRate: percentage(collected, billed),
  };
}

export function getStudentBalance(invoices: FeeInvoice[], studentId: string) {
  const studentInvoices = invoices.filter((invoice) => invoice.studentId === studentId);
  return {
    invoices: studentInvoices,
    billed: studentInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
    paid: studentInvoices.reduce((sum, invoice) => sum + invoice.paidAmount, 0),
    balance: studentInvoices.reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paidAmount), 0),
  };
}

export function getClassDistribution(students: Student[], classes: SchoolClass[]) {
  return classes
    .map((schoolClass) => ({
      id: schoolClass.id,
      label: schoolClass.name === "Kindergarten" ? "KG" : schoolClass.name.replace("Grade ", "G"),
      name: `${schoolClass.name} – ${schoolClass.section}`,
      count: students.filter((student) => student.classId === schoolClass.id).length,
      color: schoolClass.color,
      stage: schoolClass.stage,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getMonthlyFeeData(invoices: FeeInvoice[]) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      label: date.toLocaleDateString("en-US", { month: "short" }),
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    };
  });
  const monthlyPayments = new Map<string, number>();
  invoices.forEach((invoice) => {
    invoice.payments.forEach((payment) => {
      const key = payment.date.slice(0, 7);
      monthlyPayments.set(key, (monthlyPayments.get(key) ?? 0) + payment.amount);
    });
  });
  const averageTarget = Math.max(
    30000,
    invoices.reduce((sum, invoice) => sum + invoice.amount, 0) / Math.max(1, months.length * 2.1),
  );
  return months.map((month) => {
    const collected = monthlyPayments.get(month.key) ?? 0;
    return {
      label: month.label,
      collected,
      target: Math.max(Math.round(averageTarget / 1000) * 1000, Math.round((collected * 1.12) / 1000) * 1000),
    };
  });
}

export function getResultPercentage(exam: Exam, result: ExamResult) {
  const total = exam.subjects.reduce((sum, subject) => sum + (result.marks[subject.name] ?? 0), 0);
  const max = exam.subjects.reduce((sum, subject) => sum + subject.maxMarks, 0);
  return {
    obtained: total,
    maximum: max,
    percentage: percentage(total, max),
    grade: getGrade(percentage(total, max)),
  };
}

export function getStudentResult(data: DemoData, studentId: string, examId?: string) {
  const exams = data.exams.filter(
    (exam) =>
      exam.status === "Completed" &&
      exam.published &&
      data.students.find((student) => student.id === studentId && exam.classIds.includes(student.classId)),
  );
  const exam = examId
    ? exams.find((entry) => entry.id === examId)
    : exams.sort((a, b) => b.endDate.localeCompare(a.endDate))[0];
  if (!exam) return null;
  const result = data.results.find((entry) => entry.examId === exam.id && entry.studentId === studentId);
  if (!result) return null;
  const summary = getResultPercentage(exam, result);
  return { exam, result, ...summary };
}

export function getClassRank(data: DemoData, studentId: string, examId: string) {
  const student = data.students.find((entry) => entry.id === studentId);
  if (!student) return { rank: 0, total: 0 };
  const exam = data.exams.find((entry) => entry.id === examId);
  if (!exam) return { rank: 0, total: 0 };
  const classStudents = data.students.filter((entry) => entry.classId === student.classId);
  const classResults = data.results
    .filter((result) => result.examId === examId && classStudents.some((entry) => entry.id === result.studentId))
    .map((result) => ({ studentId: result.studentId, summary: getResultPercentage(exam, result) }))
    .sort((a, b) => b.summary.percentage - a.summary.percentage);
  const index = classResults.findIndex((entry) => entry.studentId === studentId);
  return { rank: index >= 0 ? index + 1 : 0, total: classResults.length };
}

export function getUpcomingExams(data: DemoData, role: string, teacherId?: string, classId?: string) {
  return data.exams
    .filter((exam) => exam.status !== "Completed")
    .filter((exam) => {
      if (classId) return exam.classIds.includes(classId);
      if (role === "teacher" && teacherId) {
        const teacher = data.teachers.find((entry) => entry.id === teacherId);
        return teacher?.classIds.some((id) => exam.classIds.includes(id));
      }
      return true;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getEnrollmentSnapshot(students: Student[]) {
  const active = students.filter((student) => student.status === "Active").length;
  const newThisYear = students.filter((student) => parseDate(student.admissionDate).getFullYear() === new Date().getFullYear()).length;
  return { active, newThisYear, inactive: students.length - active };
}

export function getDateRangeForMonth() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return toISODate(start);
}

export function toCsv(rows: Record<string, string | number>[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: string | number) => {
    const stringValue = String(value ?? "");
    return `"${stringValue.replace(/"/g, '""')}"`;
  };
  return [headers.map(escape).join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n");
}

export function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  const csv = toCsv(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
