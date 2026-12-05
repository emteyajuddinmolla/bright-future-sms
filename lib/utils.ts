import type { FeeInvoice, SchoolClass } from "./types";

import { twMerge } from "tailwind-merge";

export function cn(...classes: Array<string | false | null | undefined>) {
  return twMerge(classes.filter(Boolean).join(" "));
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const AVATAR_COLORS = [
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
];

export function avatarColor(name: string) {
  const hash = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function formatCurrency(value: number, compact = false) {
  if (compact) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function parseDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

export function formatDate(date: string, style: "short" | "medium" | "long" = "medium") {
  if (!date) return "—";
  const parsed = parseDate(date);
  if (Number.isNaN(parsed.getTime())) return date;
  if (style === "short") {
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (style === "long") {
    return parsed.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatRelativeDate(date: string) {
  const now = new Date();
  const target = parseDate(date);
  const diff = Math.round((now.getTime() - target.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff > 1 && diff < 7) return `${diff} days ago`;
  return formatDate(date, "short");
}

export function classLabel(classes: SchoolClass[], classId: string) {
  const schoolClass = classes.find((entry) => entry.id === classId);
  if (!schoolClass) return "Unassigned";
  return `${schoolClass.name} – ${schoolClass.section}`;
}

export function fullName(person: { firstName: string; lastName: string }) {
  return `${person.firstName} ${person.lastName}`;
}

export function percentage(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 1000) / 10;
}

export function getGrade(percent: number) {
  if (percent >= 90) return { grade: "A+", remark: "Outstanding" };
  if (percent >= 80) return { grade: "A", remark: "Excellent" };
  if (percent >= 70) return { grade: "B+", remark: "Very good" };
  if (percent >= 60) return { grade: "B", remark: "Good" };
  if (percent >= 50) return { grade: "C", remark: "Satisfactory" };
  if (percent >= 40) return { grade: "D", remark: "Needs improvement" };
  return { grade: "F", remark: "Below expectation" };
}

export function feeTotals(invoice: FeeInvoice) {
  const balance = Math.max(0, invoice.amount - invoice.paidAmount);
  const status: "Paid" | "Partial" | "Unpaid" =
    balance <= 0 ? "Paid" : invoice.paidAmount > 0 ? "Partial" : "Unpaid";
  return { balance, status };
}

export function statusTone(status: string) {
  const normalized = status.toLowerCase();
  if (["active", "paid", "present", "completed", "published", "returned"].includes(normalized)) {
    return "success";
  }
  if (["late", "partial", "pending", "ongoing", "upcoming", "maintenance"].includes(normalized)) {
    return "warning";
  }
  if (["absent", "unpaid", "overdue", "inactive", "suspended", "on leave", "paused"].includes(normalized)) {
    return "danger";
  }
  if (["leave", "excused"].includes(normalized)) return "info";
  return "neutral";
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function academicYearLabel() {
  const now = new Date();
  const start = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  return `${start}–${String(start + 1).slice(-2)}`;
}
