"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen, Sparkles, X } from "lucide-react";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BrandMark, LogoLockup } from "@/components/ui/logo";
import { getNavGroups, roleLabels } from "./nav-config";

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const { user, data } = useDemo();

  useEffect(() => {
    const activeLink = navRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeLink?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  if (!user) return null;

  const groups = getNavGroups(user.role);
  const unreadMessages = data?.conversations.reduce((sum, conversation) => sum + conversation.unread, 0) ?? 0;
  const currentSession = data?.settings.currentSession ?? "2026–27";

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[278px] flex-col bg-[#07142B] text-slate-300 transition-[width,transform] duration-300 ease-out lg:translate-x-0",
        collapsed ? "lg:w-[84px]" : "lg:w-[264px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.13),transparent_65%)]" />
      <div
        className={cn(
          "relative flex h-[76px] shrink-0 items-center border-b border-white/[0.07] px-5",
          collapsed && "lg:justify-center lg:px-3",
        )}
      >
        <Link href="/dashboard" onClick={onCloseMobile} className="flex min-w-0 items-center">
          <span className={cn(collapsed && "lg:hidden")}>
            <LogoLockup src={data?.settings.logoUrl} />
          </span>
          <BrandMark src={data?.settings.logoUrl} className={cn("hidden h-10 w-10", collapsed && "lg:block")} />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {!collapsed && (
        <div className="relative mx-4 mt-4 hidden rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-3 lg:block">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-400/10 text-sky-300">
              <Sparkles size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">Academic year</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{currentSession}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/[0.06] pt-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[10px] text-slate-400">Term 2 · In progress</span>
          </div>
        </div>
      )}

      <nav ref={navRef} className="sidebar-scroll relative flex-1 overflow-y-auto px-3.5 py-5">
        {groups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-1">
            {!collapsed && (
              <p className="mb-2 px-2.5 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500/80">
                {group.label}
              </p>
            )}
            {collapsed && <div className="mx-auto mb-3 h-px w-6 bg-white/10 first:hidden" />}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                const badge = item.badgeKey === "messages" && unreadMessages > 0 ? unreadMessages : undefined;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    data-active={isActive}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[12.5px] font-medium transition-all duration-150",
                      collapsed && "lg:justify-center lg:px-0",
                      isActive
                        ? "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100",
                    )}
                  >
                    {isActive && (
                      <span className="absolute -left-3.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-sky-400" />
                    )}
                    <Icon
                      size={17}
                      strokeWidth={isActive ? 2.2 : 1.8}
                      className={cn("shrink-0 transition-colors", isActive ? "text-sky-300" : "text-slate-500 group-hover:text-slate-300")}
                    />
                    <span className={cn("min-w-0 flex-1 truncate", collapsed && "lg:hidden")}>{item.label}</span>
                    {badge !== undefined && (
                      <span
                        className={cn(
                          "flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-sky-400 px-1 text-[9px] font-bold text-[#07142B]",
                          collapsed && "lg:absolute lg:right-2 lg:top-1.5 lg:h-2 lg:min-w-2 lg:bg-sky-400 lg:p-0 lg:text-transparent",
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="relative shrink-0 border-t border-white/[0.07] p-3.5">
        <div className={cn("mb-2 flex items-center justify-between rounded-xl bg-white/[0.035] px-2.5 py-2", collapsed && "lg:justify-center lg:bg-transparent lg:p-0")}>
          <div className={cn("flex items-center gap-2", collapsed && "lg:hidden")}>
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-400/10">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <div>
              <p className="text-[10px] font-semibold text-slate-200">Demo environment</p>
              <p className="text-[9px] text-slate-500">All data is local</p>
            </div>
          </div>
          <span className={cn("rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-semibold text-slate-400", collapsed && "hidden")}>v1.0</span>
          <span className={cn("hidden text-[9px] font-semibold text-slate-500", collapsed && "lg:block")}>v1.0</span>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          className={cn(
            "hidden h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[11px] font-medium text-slate-500 transition hover:bg-white/[0.05] hover:text-slate-300 lg:flex",
            collapsed && "justify-center px-0",
          )}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          {!collapsed && <span>Collapse menu</span>}
          {!collapsed && <ChevronLeft size={13} className="ml-auto" />}
        </button>
      </div>
    </aside>
  );
}
