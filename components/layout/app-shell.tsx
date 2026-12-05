"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/ui/logo";
import { Button } from "@/components/ui/primitives";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { canAccessPath } from "./nav-config";

function AppLoading({ message = "Preparing your workspace" }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6">
      <div className="relative">
        <div className="absolute -inset-6 rounded-full bg-sky-200/40 blur-2xl" />
        <BrandMark className="relative h-14 w-14 animate-pulse" />
      </div>
      <p className="mt-5 font-display text-base font-bold tracking-tight text-ink">Bright Future International School</p>
      <p className="mt-1 text-xs text-slate-400">{message}…</p>
      <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full w-1/2 animate-[shimmer_1.5s_linear_infinite] rounded-full bg-gradient-to-r from-sky-300 via-sky-500 to-sky-300 bg-[length:200%_100%]" />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready } = useDemo();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, router, user]);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  if (!ready) return <AppLoading />;
  if (!user) return <AppLoading message="Taking you to sign in" />;

  const allowed = canAccessPath(pathname, user.role);

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((current) => !current)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-300 ease-out",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[264px]",
        )}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} />

        <main id="main-content" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
          {allowed ? (
            <div key={pathname} className="animate-fade-in">
              {children}
            </div>
          ) : (
            <div className="flex min-h-[65vh] items-center justify-center">
              <div className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white p-8 text-center shadow-card">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <LockKeyhole size={22} />
                </span>
                <h1 className="mt-4 font-display text-xl font-extrabold text-ink">This area is restricted</h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Your role does not have permission to view this page. If you think this is a mistake, contact your school administrator.
                </p>
                <Link href="/dashboard" className="mt-5 inline-flex">
                  <Button leftIcon={<ArrowLeft size={15} />}>Back to dashboard</Button>
                </Link>
              </div>
            </div>
          )}
        </main>

        <footer className="mx-auto flex w-full max-w-[1600px] flex-col gap-1.5 px-4 pb-5 pt-2 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Bright Future International School. Demo environment.</p>
          <p className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            SchoolOS by Northstar Labs · All systems operational
          </p>
        </footer>
      </div>
    </div>
  );
}
