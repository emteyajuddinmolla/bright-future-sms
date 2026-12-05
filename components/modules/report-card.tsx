"use client";

import type { Exam, ExamResult, Student } from "@/lib/types";
import { getGrade, parseDate, percentage } from "@/lib/utils";
import { BrandMark } from "@/components/ui/logo";

export function ReportCard({
  student,
  exam,
  result,
  className,
  schoolName,
  principal,
  session,
  attendance,
  rank,
  classNameLabel,
}: {
  student: Student;
  exam: Exam;
  result: ExamResult;
  className?: string;
  schoolName: string;
  principal: string;
  session: string;
  attendance?: number;
  rank?: { rank: number; total: number };
  classNameLabel: string;
}) {
  const totalObtained = exam.subjects.reduce((sum, subject) => sum + (result.marks[subject.name] ?? 0), 0);
  const totalMaximum = exam.subjects.reduce((sum, subject) => sum + subject.maxMarks, 0);
  const overall = percentage(totalObtained, totalMaximum);
  const grade = getGrade(overall);
  const passed = exam.subjects.every(
    (subject) => (result.marks[subject.name] ?? 0) >= subject.passMarks,
  );

  return (
    <div className={`print-target bg-white p-6 text-slate-800 ${className ?? ""}`}>
      <div className="flex items-start justify-between gap-4 border-b-2 border-[#0B1B3A] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1B3A]">
            <BrandMark className="h-9 w-9" />
          </span>
          <div>
            <h1 className="font-display text-lg font-extrabold tracking-tight text-[#0B1B3A]">{schoolName}</h1>
            <p className="text-[10px] text-slate-500">Excellence · Curiosity · Character</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sky-600">Academic report card</p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-600">{exam.name}</p>
          <p className="text-[10px] text-slate-400">{exam.term} · Session {session}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-[11px] sm:grid-cols-4">
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Student name</p>
          <p className="mt-0.5 font-bold text-slate-800">{student.firstName} {student.lastName}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Admission no.</p>
          <p className="mt-0.5 font-semibold text-slate-700">{student.admissionNo}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Class & section</p>
          <p className="mt-0.5 font-semibold text-slate-700">{classNameLabel}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Roll number</p>
          <p className="mt-0.5 font-semibold text-slate-700">{student.rollNo}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Date of birth</p>
          <p className="mt-0.5 font-semibold text-slate-700">{parseDate(student.dob).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Examination period</p>
          <p className="mt-0.5 font-semibold text-slate-700">
            {parseDate(exam.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {parseDate(exam.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Attendance</p>
          <p className="mt-0.5 font-semibold text-slate-700">{attendance !== undefined ? `${attendance}%` : "—"}</p>
        </div>
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Class rank</p>
          <p className="mt-0.5 font-semibold text-slate-700">{rank?.rank ? `${rank.rank} of ${rank.total}` : "—"}</p>
        </div>
      </div>

      <table className="mt-4 w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-[#0B1B3A] text-white">
            <th className="rounded-l-md px-3 py-2 text-left font-semibold">Subject</th>
            <th className="px-2 py-2 text-center font-semibold">Max marks</th>
            <th className="px-2 py-2 text-center font-semibold">Pass marks</th>
            <th className="px-2 py-2 text-center font-semibold">Obtained</th>
            <th className="px-2 py-2 text-center font-semibold">Percentage</th>
            <th className="rounded-r-md px-3 py-2 text-center font-semibold">Grade</th>
          </tr>
        </thead>
        <tbody>
          {exam.subjects.map((subject, index) => {
            const marks = result.marks[subject.name] ?? 0;
            const subjectPercentage = percentage(marks, subject.maxMarks);
            return (
              <tr key={subject.name} className={index % 2 ? "bg-slate-50/70" : "bg-white"}>
                <td className="border-b border-slate-100 px-3 py-2 font-semibold text-slate-700">{subject.name}</td>
                <td className="border-b border-slate-100 px-2 py-2 text-center text-slate-500">{subject.maxMarks}</td>
                <td className="border-b border-slate-100 px-2 py-2 text-center text-slate-500">{subject.passMarks}</td>
                <td className="border-b border-slate-100 px-2 py-2 text-center font-bold text-slate-800">{marks}</td>
                <td className="border-b border-slate-100 px-2 py-2 text-center text-slate-600">{subjectPercentage}%</td>
                <td className="border-b border-slate-100 px-3 py-2 text-center">
                  <span className={marks < subject.passMarks ? "font-bold text-rose-600" : "font-bold text-emerald-600"}>
                    {getGrade(subjectPercentage).grade}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-slate-100 font-bold text-slate-800">
            <td className="rounded-l-md px-3 py-2">Total</td>
            <td className="px-2 py-2 text-center">{totalMaximum}</td>
            <td className="px-2 py-2 text-center">—</td>
            <td className="px-2 py-2 text-center">{totalObtained}</td>
            <td className="px-2 py-2 text-center">{overall}%</td>
            <td className="rounded-r-md px-3 py-2 text-center">{grade.grade}</td>
          </tr>
        </tfoot>
      </table>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-slate-200 p-3">
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Class teacher's remark</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {passed
              ? `${student.firstName} has worked diligently this term and shows a strong understanding across subjects. ${grade.remark} — continue to build on this excellent foundation.`
              : `${student.firstName} has shown effort this term. Additional support is recommended in the subjects marked below the pass mark. We will work together on a focused improvement plan.`}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3">
          <div className="flex items-center justify-between">
            <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Overall result</p>
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${passed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              {passed ? "PASSED" : "NEEDS SUPPORT"}
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tracking-tight text-[#0B1B3A]">{overall}%</p>
              <p className="text-[10px] text-slate-500">Grade {grade.grade} · {grade.remark}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-slate-400">Class rank</p>
              <p className="text-sm font-bold text-slate-700">{rank?.rank ? `#${rank.rank}` : "—"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-slate-200 pt-4 text-[10px] text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">Class teacher: {classNameLabel ? "_______________" : ""}</p>
        </div>
        <div className="text-center">
          <p className="mb-1">_____________________</p>
          <p className="font-semibold text-slate-700">Principal · {principal}</p>
        </div>
        <div className="text-right">
          <p className="mb-1">_____________________</p>
          <p className="font-semibold text-slate-700">Parent / Guardian signature</p>
        </div>
      </div>
      <p className="mt-3 text-center text-[8px] text-slate-300">
        Computer-generated report card · {schoolName} · This document is valid without a physical stamp for demo purposes.
      </p>
    </div>
  );
}
