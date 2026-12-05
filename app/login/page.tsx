"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { BrandMark, LogoLockup } from "@/components/ui/logo";
import { Avatar, Badge, Button } from "@/components/ui/primitives";
import type { Role } from "@/lib/types";

const roleIcons: Record<Role, typeof ShieldCheck> = {
  "super-admin": ShieldCheck,
  admin: Building2,
  teacher: GraduationCap,
  student: BookOpen,
  parent: Users,
};

const roleShortLabels: Record<Role, string> = {
  "super-admin": "Super Admin",
  admin: "Admin",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
};

const roleOrder: Role[] = ["super-admin", "admin", "teacher", "student", "parent"];

export default function LoginPage() {
  const router = useRouter();
  const { ready, user, accounts, login } = useDemo();
  const [role, setRole] = useState<Role>("admin");
  const [email, setEmail] = useState("admin@brightfuture.edu");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [pending, setPending] = useState(false);

  const account = accounts.find((entry) => entry.role === role) ?? accounts[1];

  useEffect(() => {
    if (ready && user) {
      router.replace("/dashboard");
    }
  }, [ready, router, user]);

  function chooseRole(nextRole: Role) {
    setRole(nextRole);
    const nextAccount = accounts.find((entry) => entry.role === nextRole);
    setEmail(nextAccount?.email ?? "");
    setPassword("demo1234");
    setError("");
    setEmailError("");
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setEmailError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    if (email.toLowerCase() !== account.email.toLowerCase()) {
      setEmailError("This demo account uses the email shown below.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setPending(true);
    window.setTimeout(() => {
      const result = login(role, password);
      if (!result.ok) {
        setPending(false);
        setError(result.error ?? "Unable to sign in.");
        return;
      }
      router.replace("/dashboard");
    }, 550);
  }

  if (ready && user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07142B]">
        <div className="flex flex-col items-center">
          <BrandMark className="h-12 w-12 animate-pulse" />
          <p className="mt-4 text-xs text-slate-400">Opening your workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F9FC] lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      {/* Brand story panel */}
      <section className="relative flex min-h-screen flex-col overflow-hidden bg-[#07142B] px-6 py-7 text-white sm:px-10 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute inset-0 bg-login-glow" />
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.28]" />
        <div className="pointer-events-none absolute -left-28 top-1/3 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-10 h-96 w-96 rounded-full bg-indigo-400/[0.08] blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <LogoLockup />
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-medium text-slate-300 backdrop-blur sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live demo workspace
          </div>
        </div>

        <div className="relative z-10 mt-10 max-w-[620px] sm:mt-14 lg:mt-14 xl:mt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-200">
            <Sparkles size={12} />
            The operating system for modern schools
          </div>
          <h1 className="mt-5 font-display text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.045em] sm:text-[3.15rem] xl:text-[3.65rem]">
            One place to run
            <br />
            your school.
            <br />
            <span className="bg-gradient-to-r from-sky-200 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
              Every single day.
            </span>
          </h1>
          <p className="mt-5 max-w-[480px] text-[13.5px] leading-relaxed text-slate-400 sm:text-sm">
            From admissions and attendance to fees, examinations and family communication — give your entire school one calm, connected workspace.
          </p>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5">
            {[
              "Academics in sync",
              "Fees simplified",
              "Parents connected",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-300/10 text-sky-300">
                  <Check size={10} strokeWidth={3} />
                </span>
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Product preview */}
        <div className="relative z-10 mt-9 flex-1 sm:mt-11 lg:mt-8">
          <div className="relative mx-auto max-w-[590px]">
            <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-sky-300/[0.12] via-transparent to-indigo-400/10 blur-xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.13] bg-white/[0.06] p-1 shadow-2xl shadow-black/30 backdrop-blur-md">
              <div className="flex h-7 items-center gap-1.5 rounded-t-xl border-b border-white/[0.07] bg-[#0A1A34]/80 px-3">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
                <span className="mx-auto rounded-md bg-white/[0.06] px-8 py-0.5 text-[7px] text-slate-500">
                  app.schoolos.com / dashboard
                </span>
              </div>
              <div className="flex min-h-[245px] bg-[#F7F9FC] text-slate-700">
                <div className="hidden w-[108px] shrink-0 flex-col bg-[#0B1B3A] p-3 sm:flex">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10">
                      <BrandMark className="h-4 w-4" />
                    </span>
                    <span className="text-[7px] font-bold text-white">Bright Future</span>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    {[0, 1, 2, 3, 4, 5].map((item) => (
                      <div
                        key={item}
                        className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 ${item === 0 ? "bg-white/10" : ""}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-sm ${item === 0 ? "bg-sky-300" : "bg-slate-600"}`} />
                        <span className={`h-1 rounded-full ${item === 0 ? "w-10 bg-slate-300" : "w-8 bg-slate-700"}`} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto rounded-lg border border-white/10 bg-white/5 p-2">
                    <p className="text-[6px] text-slate-500">ACADEMIC YEAR</p>
                    <p className="mt-0.5 text-[7px] font-semibold text-slate-300">2026–27</p>
                  </div>
                </div>
                <div className="min-w-0 flex-1 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-[#0B1B3A]">Good morning, Olivia</p>
                      <p className="text-[6px] text-slate-400">Here is what is happening at school today.</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="h-4 w-4 rounded-md bg-white shadow-sm" />
                      <span className="h-4 w-4 rounded-md bg-white shadow-sm" />
                      <span className="h-5 w-5 rounded-md bg-sky-200" />
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-1.5">
                    {[
                      { label: "Students", value: "276", color: "bg-sky-50" },
                      { label: "Attendance", value: "94.2%", color: "bg-emerald-50" },
                      { label: "Fees", value: "$84.2k", color: "bg-violet-50" },
                      { label: "Classes", value: "15", color: "bg-amber-50" },
                    ].map((stat) => (
                      <div key={stat.label} className={`rounded-lg ${stat.color} p-1.5`}>
                        <p className="text-[5.5px] font-medium text-slate-400">{stat.label}</p>
                        <p className="mt-0.5 text-[11px] font-extrabold tracking-tight text-[#0B1B3A]">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-1.5 grid grid-cols-[1.4fr_1fr] gap-1.5">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="text-[6px] font-bold text-slate-600">Enrollment growth</p>
                        <span className="rounded-full bg-emerald-50 px-1 py-0.5 text-[5px] font-bold text-emerald-600">+8.6%</span>
                      </div>
                      <svg viewBox="0 0 160 50" className="mt-1.5 h-[48px] w-full" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="login-chart-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop stopColor="#38BDF8" stopOpacity=".28" />
                            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d="M0 40 C14 37 20 30 34 31 S54 20 70 24 S87 13 104 17 S128 10 144 13 L160 8 L160 50 L0 50 Z" fill="url(#login-chart-fill)" />
                        <path d="M0 40 C14 37 20 30 34 31 S54 20 70 24 S87 13 104 17 S128 10 144 13 L160 8" fill="none" stroke="#0EA5E9" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <p className="text-[6px] font-bold text-slate-600">Class distribution</p>
                      <div className="mt-1.5 space-y-1">
                        {[78, 62, 47, 34].map((width, index) => (
                          <div key={width} className="flex items-center gap-1">
                            <span className="h-1 w-1 rounded-full" style={{ background: ["#38bdf8", "#818cf8", "#34d399", "#fbbf24"][index] }} />
                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full" style={{ width: `${width}%`, background: ["#38bdf8", "#818cf8", "#34d399", "#fbbf24"][index] }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -right-2 -top-5 hidden items-center gap-2 rounded-xl border border-white/20 bg-white p-2.5 text-slate-800 shadow-xl sm:flex lg:-right-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={14} />
              </span>
              <div>
                <p className="text-[8px] font-bold">Attendance saved</p>
                <p className="text-[6px] text-slate-400">Grade 8A · 19/20 present</p>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-2 hidden items-center gap-2 rounded-xl border border-white/20 bg-white p-2.5 text-slate-800 shadow-xl sm:flex lg:-left-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <BarChart3 size={14} />
              </span>
              <div>
                <p className="text-[8px] font-bold">Fee collection</p>
                <p className="text-[6px] text-slate-400">82.4% of Term 2 target</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 hidden items-center justify-between border-t border-white/[0.08] pt-4 sm:flex">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-1.5">
              {["RH", "SM", "OB", "JM"].map((initials, index) => (
                <span
                  key={initials}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#07142B] bg-slate-700 text-[7px] font-bold text-slate-300"
                  style={{ zIndex: 4 - index }}
                >
                  {initials}
                </span>
              ))}
            </div>
            <p className="text-[9px] text-slate-500">
              Trusted by <span className="font-semibold text-slate-300">240+ school leaders</span>
            </p>
          </div>
          <p className="text-[9px] text-slate-600">Bright Future International School · Demo</p>
        </div>
      </section>

      {/* Sign in */}
      <section className="relative flex min-h-screen flex-col bg-[#F7F9FC]">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <div className="lg:hidden">
            <LogoLockup variant="dark" compact />
          </div>
          <div className="ml-auto flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-500 shadow-sm">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-50 text-sky-600">
              <Sparkles size={9} />
            </span>
            Interactive demo · No setup required
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-5 sm:px-8 lg:px-10">
          <div className="w-full max-w-[445px]">
            <div className="mb-6 animate-fade-in">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">Welcome to SchoolOS</p>
              <h2 className="mt-2 font-display text-[1.85rem] font-extrabold leading-tight tracking-[-0.045em] text-ink sm:text-[2rem]">
                Sign in to your workspace
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Choose a role to explore the school from their point of view.
              </p>
            </div>

            <div className="animate-fade-in">
              <p className="mb-2 text-xs font-semibold text-slate-600">Demo role</p>
              <div className="grid grid-cols-5 gap-1.5">
                {roleOrder.map((entry) => {
                  const Icon = roleIcons[entry];
                  const selected = role === entry;
                  return (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => chooseRole(entry)}
                      className={`relative flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-center transition-all ${
                        selected
                          ? "border-ink bg-ink text-white shadow-md shadow-navy-900/15"
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {selected && (
                        <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#F7F9FC] bg-sky-400 text-ink">
                          <Check size={7} strokeWidth={3.5} />
                        </span>
                      )}
                      <Icon size={16} strokeWidth={selected ? 2.2 : 1.8} className={selected ? "text-sky-300" : "text-slate-400"} />
                      <span className="text-[9.5px] font-semibold leading-tight">{roleShortLabels[entry]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={submit} className="mt-4 animate-fade-in">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
                  <Avatar name={account.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-slate-800">{account.name}</p>
                      <Badge tone="sky" className="px-1.5 py-0.5 text-[8px]">Demo</Badge>
                    </div>
                    <p className="truncate text-[10px] text-slate-500">{account.email}</p>
                  </div>
                  <span className="hidden text-[9px] font-medium text-sky-700 sm:block">{roleShortLabels[role]} view</span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                      School email
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setEmailError("");
                      }}
                      autoComplete="username"
                      aria-invalid={!!emailError}
                      className={`h-10 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
                        emailError
                          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                          : "border-slate-200 focus:border-sky-400 focus:ring-sky-100"
                      }`}
                    />
                    {emailError && <p className="mt-1 text-[10px] font-medium text-rose-600">{emailError}</p>}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="password" className="text-[11px] font-semibold text-slate-600">
                        Password
                      </label>
                      <span className="text-[9px] text-slate-400">Demo password: demo1234</span>
                    </div>
                    <div className="relative">
                      <LockKeyhole size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setError("");
                        }}
                        autoComplete="current-password"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {error && <p className="mt-1 text-[10px] font-medium text-rose-600">{error}</p>}
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={pending}
                  className="mt-4 w-full justify-between rounded-xl bg-ink px-4 hover:bg-navy-800"
                >
                  {pending ? "Signing in…" : `Continue as ${roleShortLabels[role]}`}
                  {!pending && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10">
                      <ArrowRight size={13} />
                    </span>
                  )}
                </Button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[9.5px] text-slate-400">
                  <ShieldCheck size={11} className="text-emerald-500" />
                  Role-based demo access · Data stays in this browser
                </div>
              </div>
            </form>

            <p className="mt-4 text-center text-[10px] leading-relaxed text-slate-400">
              This is an interactive product demo. No real student data is used.
              <br className="sm:hidden" /> All records can be edited or reset at any time.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 text-center">
              {[
                { value: "5", label: "Role workspaces" },
                { value: "17+", label: "Connected modules" },
                { value: "100%", label: "Demo ready" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-sm font-extrabold text-ink">{stat.value}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 text-center text-[9px] text-slate-400 sm:px-8">
          © {new Date().getFullYear()} Bright Future International School · Demo build 1.0
        </div>
      </section>
    </main>
  );
}
