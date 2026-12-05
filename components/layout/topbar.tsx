"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BookOpenCheck,
  CalendarCheck2,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  GraduationCap,
  LogOut,
  Megaphone,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { cn, initials } from "@/lib/utils";
import { Avatar, Badge } from "@/components/ui/primitives";
import { canAccessPath, getNavGroups, navGroups, roleBadgeClass, roleLabels } from "./nav-config";
import type { Role } from "@/lib/types";

const notificationIcons = {
  fee: CircleDollarSign,
  exam: ClipboardList,
  announcement: Megaphone,
  attendance: CalendarCheck2,
  system: ShieldCheck,
};

const notificationTones = {
  fee: "bg-emerald-50 text-emerald-600",
  exam: "bg-violet-50 text-violet-600",
  announcement: "bg-sky-50 text-sky-600",
  attendance: "bg-amber-50 text-amber-600",
  system: "bg-slate-100 text-slate-500",
};

function notificationHref(type: keyof typeof notificationIcons, role: Role) {
  if (type === "fee") return canAccessPath("/fees", role) ? "/fees" : "/dashboard";
  if (type === "exam") return "/exams";
  if (type === "announcement") return "/announcements";
  if (type === "attendance") return "/attendance";
  return "/dashboard";
}

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, data, logout, resetDemo, markNotificationRead, markAllNotificationsRead } = useDemo();
  const [panel, setPanel] = useState<"notifications" | "profile" | null>(null);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const navItems = useMemo(() => (user ? getNavGroups(user.role).flatMap((group) => group.items) : []), [user]);
  const pageTitle = useMemo(() => {
    if (pathname === "/profile") return "My profile";
    if (pathname.startsWith("/students/")) return "Student profile";
    return navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label ?? "Workspace";
  }, [navItems, pathname]);

  const unreadCount = data?.notifications.filter((notification) => !notification.read).length ?? 0;

  const searchResults = useMemo(() => {
    if (!user || !data || !query.trim()) return { students: [], staff: [], pages: [] };
    const normalized = query.toLowerCase().trim();
    const studentScope =
      user.role === "teacher"
        ? data.students.filter((student) => {
            const teacher = data.teachers.find((entry) => entry.id === user.teacherId);
            return teacher?.classIds.includes(student.classId);
          })
        : user.role === "student"
          ? data.students.filter((student) => student.id === user.studentId)
          : user.role === "parent"
            ? data.students.filter((student) => student.id === user.childId)
            : data.students;
    return {
      students: studentScope
        .filter((student) =>
          `${student.firstName} ${student.lastName} ${student.admissionNo}`.toLowerCase().includes(normalized),
        )
        .slice(0, 4),
      staff: ["super-admin", "admin"].includes(user.role)
        ? data.teachers
            .filter((teacher) => `${teacher.firstName} ${teacher.lastName} ${teacher.employeeNo} ${teacher.department}`.toLowerCase().includes(normalized))
            .slice(0, 3)
        : [],
      pages: navItems.filter((item) => item.label.toLowerCase().includes(normalized)).slice(0, 3),
    };
  }, [data, navItems, query, user]);

  const hasResults =
    searchResults.students.length + searchResults.staff.length + searchResults.pages.length > 0;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  if (!user) return null;

  function go(href: string) {
    setQuery("");
    setSearchFocused(false);
    router.push(href);
  }

  function signOut() {
    logout();
    setPanel(null);
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobile}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <p className="truncate font-display text-sm font-bold text-ink">{pageTitle}</p>
        </div>

        <div className="relative hidden w-full max-w-[390px] md:block">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setQuery("");
                searchRef.current?.blur();
              }
            }}
            type="search"
            placeholder="Search students, staff, modules…"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-14 text-[12px] text-slate-700 placeholder:text-slate-400 transition focus:border-sky-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100/70"
            aria-label="Search school records"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[9px] font-semibold text-slate-400">
            ⌘ K
          </kbd>
          {searchFocused && query.trim() && (
            <div className="absolute left-0 top-[calc(100%+8px)] z-50 max-h-[430px] w-[430px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-lift animate-scale-in">
              {!hasResults ? (
                <div className="px-4 py-8 text-center">
                  <Search size={20} className="mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-700">No matches found</p>
                  <p className="mt-1 text-xs text-slate-400">Try a name, admission ID or module name.</p>
                </div>
              ) : (
                <>
                  {searchResults.students.length > 0 && (
                    <div>
                      <p className="px-2.5 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">Students</p>
                      {searchResults.students.map((student) => (
                        <button
                          key={student.id}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => go(`/students/view?id=${student.id}`)}
                          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-sky-50/70"
                        >
                          <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-slate-700">{student.firstName} {student.lastName}</span>
                            <span className="block truncate text-[10px] text-slate-400">{student.admissionNo} · {data?.classes.find((entry) => entry.id === student.classId)?.name} {data?.classes.find((entry) => entry.id === student.classId)?.section}</span>
                          </span>
                          <GraduationCap size={14} className="text-slate-300" />
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.staff.length > 0 && (
                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <p className="px-2.5 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">Staff</p>
                      {searchResults.staff.map((teacher) => (
                        <button
                          key={teacher.id}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => go(`/teachers?search=${encodeURIComponent(`${teacher.firstName} ${teacher.lastName}`)}`)}
                          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-sky-50/70"
                        >
                          <Avatar name={`${teacher.firstName} ${teacher.lastName}`} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-slate-700">{teacher.firstName} {teacher.lastName}</span>
                            <span className="block truncate text-[10px] text-slate-400">{teacher.designation} · {teacher.department}</span>
                          </span>
                          <Users size={14} className="text-slate-300" />
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.pages.length > 0 && (
                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <p className="px-2.5 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">Modules</p>
                      {searchResults.pages.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.href}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => go(item.href)}
                            className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-sky-50/70"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon size={15} /></span>
                            <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-2.5 py-1.5 xl:flex">
            <CalendarCheck2 size={13} className="text-slate-400" />
            <span className="text-[10.5px] font-medium text-slate-500">{today}</span>
          </div>

          <span
            className={cn(
              "hidden rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset sm:inline-flex",
              roleBadgeClass[user.role],
            )}
          >
            {roleLabels[user.role]}
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPanel(panel === "notifications" ? null : "notifications")}
              className={cn(
                "relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800",
                panel === "notifications" && "bg-slate-50 text-slate-800",
              )}
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-0.5 text-[8px] font-bold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {panel === "notifications" && (
              <>
                <button type="button" className="fixed inset-0 z-40 cursor-default" onClick={() => setPanel(null)} aria-label="Close notifications" />
                <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[355px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift animate-scale-in">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="font-display text-sm font-bold text-ink">Notifications</p>
                      <p className="text-[10px] text-slate-400">{unreadCount} unread updates</p>
                    </div>
                    <button type="button" onClick={markAllNotificationsRead} className="text-[10px] font-semibold text-sky-600 hover:text-sky-700">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-y-auto">
                    {data?.notifications.map((notification) => {
                      const Icon = notificationIcons[notification.type];
                      return (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(notification.id);
                            setPanel(null);
                            go(notificationHref(notification.type, user.role));
                          }}
                          className={cn(
                            "flex w-full items-start gap-3 border-b border-slate-100/70 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-50",
                            !notification.read && "bg-sky-50/30",
                          )}
                        >
                          <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", notificationTones[notification.type])}>
                            <Icon size={15} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5">
                              <span className={cn("truncate text-xs", notification.read ? "font-medium text-slate-600" : "font-bold text-slate-800")}>
                                {notification.title}
                              </span>
                              {!notification.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />}
                            </span>
                            <span className="mt-0.5 block text-[10.5px] leading-relaxed text-slate-400">{notification.message}</span>
                            <span className="mt-1 block text-[9px] font-medium text-slate-300">{notification.time}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <Link href="/announcements" onClick={() => setPanel(null)} className="block border-t border-slate-100 py-2.5 text-center text-[11px] font-semibold text-sky-600 transition hover:bg-sky-50/50">
                    View all school announcements
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPanel(panel === "profile" ? null : "profile")}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border border-transparent p-1 pr-1.5 transition hover:border-slate-200 hover:bg-slate-50 sm:pr-2.5",
                panel === "profile" && "border-slate-200 bg-slate-50",
              )}
              aria-label="Open account menu"
            >
              <Avatar name={user.name} size="sm" />
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block max-w-[130px] truncate text-[11px] font-bold leading-tight text-slate-700">{user.name}</span>
                <span className="mt-0.5 block text-[9px] font-medium text-slate-400">{roleLabels[user.role]}</span>
              </span>
              <ChevronDown size={13} className="hidden text-slate-400 sm:block" />
            </button>
            {panel === "profile" && (
              <>
                <button type="button" className="fixed inset-0 z-40 cursor-default" onClick={() => setPanel(null)} aria-label="Close account menu" />
                <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift animate-scale-in">
                  <div className="border-b border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-sm font-bold text-white">
                        {initials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-800">{user.name}</p>
                        <p className="truncate text-[10px] text-slate-400">{user.email}</p>
                      </div>
                    </div>
                    <p className="mt-3 truncate text-[10px] font-medium text-slate-500">{user.title}</p>
                  </div>
                  <div className="p-1.5">
                    <Link href="/profile" onClick={() => setPanel(null)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50">
                      <UserRound size={14} className="text-slate-400" /> My profile
                    </Link>
                    {["super-admin", "admin"].includes(user.role) && (
                      <Link href="/settings" onClick={() => setPanel(null)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50">
                        <Settings size={14} className="text-slate-400" /> School settings
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        resetDemo();
                        setPanel(null);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      <RefreshCw size={14} className="text-slate-400" /> Reset demo data
                    </button>
                  </div>
                  <div className="border-t border-slate-100 p-1.5">
                    <button type="button" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50">
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
