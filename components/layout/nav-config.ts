import type { LucideIcon } from "lucide-react";
import {
  BadgeDollarSign,
  BookOpenCheck,
  Bus,
  CalendarCheck2,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Library,
  Megaphone,
  MessageSquareText,
  School,
  Settings2,
  Users,
  WalletCards,
} from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
  badgeKey?: "messages";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const ALL_ROLES: Role[] = ["super-admin", "admin", "teacher", "student", "parent"];
const STAFF_ROLES: Role[] = ["super-admin", "admin"];
const COMMUNITY_ROLES: Role[] = ["super-admin", "admin", "teacher", "parent"];

export const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ALL_ROLES },
    ],
  },
  {
    label: "Academic operations",
    items: [
      { label: "Students", href: "/students", icon: GraduationCap, roles: ["super-admin", "admin", "teacher"] },
      { label: "Teachers & Staff", href: "/teachers", icon: Users, roles: STAFF_ROLES },
      { label: "Classes & Subjects", href: "/classes", icon: School, roles: STAFF_ROLES },
      { label: "Attendance", href: "/attendance", icon: CalendarCheck2, roles: ALL_ROLES },
      { label: "Timetable", href: "/timetable", icon: CalendarDays, roles: ALL_ROLES },
      { label: "Exams & Results", href: "/exams", icon: ClipboardList, roles: ALL_ROLES },
      { label: "Homework & Resources", href: "/homework", icon: BookOpenCheck, roles: ALL_ROLES },
    ],
  },
  {
    label: "Finance & operations",
    items: [
      { label: "Fees & Finance", href: "/fees", icon: WalletCards, roles: ["super-admin", "admin", "parent"] },
      { label: "Transport", href: "/transport", icon: Bus, roles: STAFF_ROLES },
      { label: "Library", href: "/library", icon: Library, roles: STAFF_ROLES },
    ],
  },
  {
    label: "School community",
    items: [
      { label: "Announcements", href: "/announcements", icon: Megaphone, roles: ALL_ROLES },
      { label: "Messages", href: "/messages", icon: MessageSquareText, roles: COMMUNITY_ROLES, badgeKey: "messages" },
    ],
  },
  {
    label: "Insights & setup",
    items: [
      { label: "Reports", href: "/reports", icon: ChartNoAxesCombined, roles: STAFF_ROLES },
      { label: "Settings", href: "/settings", icon: Settings2, roles: STAFF_ROLES },
    ],
  },
];

export function getNavGroups(role: Role) {
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
}

export function canAccessPath(pathname: string, role: Role) {
  if (pathname.startsWith("/students/") && pathname !== "/students") {
    return true;
  }
  if (pathname === "/profile") return true;
  const matching = navGroups
    .flatMap((group) => group.items)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (!matching) return true;
  return matching.roles.includes(role);
}

export const roleLabels: Record<Role, string> = {
  "super-admin": "Super Admin",
  admin: "School Admin",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
};

export const roleBadgeClass: Record<Role, string> = {
  "super-admin": "bg-violet-50 text-violet-700 ring-violet-200/70",
  admin: "bg-sky-50 text-sky-700 ring-sky-200/70",
  teacher: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  student: "bg-amber-50 text-amber-700 ring-amber-200/70",
  parent: "bg-rose-50 text-rose-700 ring-rose-200/70",
};

export const unusedNavIcons = { BadgeDollarSign };
