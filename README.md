# Bright Future International School — SchoolOS

> An interactive, front-end-only school management system built for **Bright Future International School**. Designed to be presented to a principal and administrative team, every module is populated with realistic demo data, role-based access is enforced, and the core workflows actually work in the browser.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-brightfuture--sms-blue)](https://emteyajuddinmolla.github.io/bright-future-sms/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat&logo=react)](https://react.dev/)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)

---

## 🚀 Live Demo

**https://emteyajuddinmolla.github.io/bright-future-sms/**

No setup required — the site is hosted statically via GitHub Pages.

---

## 📋 Overview

SchoolOS is a comprehensive school management system demo covering the full academic operations lifecycle: admissions, attendance, timetables, examinations, fees, homework, library, transport, announcements, messaging, reporting, and school settings.

It is a **front-end-only demonstration**. Data persists in the browser's `localStorage` — no backend, no database, no external APIs, no real payments or communications. Every role sees only what they are permitted to see, and direct navigation to restricted pages shows a clear access-denied screen.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| UI Library | React 19 |
| Styling | Tailwind CSS 3 |
| Type Safety | TypeScript 5.9 (strict) |
| Icons | `lucide-react` |
| Class Utilities | `tailwind-merge` (via `cn()`) |
| Fonts | DM Sans Variable, Manrope Variable (via `@fontsource-variable`) |
| Deployment | GitHub Pages (static export) |

---

## 🎯 Features by Module

| Module | Capabilities |
|--------|--------------|
| **Dashboards** | Role-specific homepages with live metrics, charts, schedules, and alerts |
| **Students** | Directory, search/filter/sort, pagination, profiles, guardian details, admissions, promotions, CSV export |
| **Teachers & Staff** | Staff directory, profiles, class/subject allocation, attendance summaries, CRUD |
| **Classes & Subjects** | Class cards with occupancy, rosters, teacher assignment, subject catalogue, stage overview |
| **Attendance** | Daily student/staff registers, quick marking, editable statuses, trends, follow-ups, class-scoped teacher access |
| **Fees & Finance** | Invoices, payments, printable receipts, fee structure, collection charts, family-scoped parent view, CSV export |
| **Exams & Results** | Exam scheduling, marks entry, result publishing, class averages and ranks, printable report cards |
| **Timetable** | Week/day views, lesson creation, teacher/room conflict checks, teacher load overview |
| **Homework & Resources** | Assignments, due dates, study materials, resource viewer |
| **Communication** | Announcement board (audiences, pinning), demo inbox with replies |
| **Transport** | Routes, stops, vehicles, student assignments, family bus passes |
| **Library** | Catalogue, availability, loans and returns, issue-book flow |
| **Reports** | Enrolment, attendance, finance, academic summaries, CSV exports |
| **Settings** | School identity, logo upload, academic session, grading scale, late fee, users & roles, demo reset |
| **Profile** | Account details, role permissions, notification preferences, security |

---

## 🔐 Demo Accounts

Every account uses the password **`demo1234`**.

| Role | Name | Email | Best for |
|------|------|-------|----------|
| Super Admin | Alex Morgan | `superadmin@brightfuture.edu` | Full access — Settings, reset, users |
| School Admin | Olivia Bennett | `admin@brightfuture.edu` | Students, staff, classes, fees, reports |
| Teacher | Sarah Mitchell | `teacher@brightfuture.edu` | Assigned classes, attendance, marks, homework |
| Student | Aarav Mehta | `student@brightfuture.edu` | Own timetable, attendance, results, homework |
| Parent | Priya Mehta | `parent@brightfuture.edu` | Child's progress, fees, receipts, messages |

The login screen pre-fills the matching email when you select a role card.

---

## 👥 Role-Based Access Control

| Module | Super Admin | Admin | Teacher | Student | Parent |
|--------|:-----------:|:-----:|:-------:|:-------:|:------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Students | ✅ | ✅ | Assigned only | — | — |
| Teachers & Staff | ✅ | ✅ | — | — | — |
| Classes & Subjects | ✅ | ✅ | — | — | — |
| Attendance | ✅ | ✅ | Assigned classes | Own | Child only |
| Timetable | ✅ | ✅ | ✅ | ✅ | ✅ |
| Exams & Results | ✅ | ✅ | Assigned classes | Own | Child only |
| Homework & Resources | ✅ | ✅ | ✅ | ✅ | ✅ |
| Fees & Finance | ✅ | ✅ | — | — | Own child only |
| Transport | ✅ | ✅ | — | — | — |
| Library | ✅ | ✅ | — | — | — |
| Announcements | ✅ | ✅ | ✅ | ✅ | ✅ |
| Messages | ✅ | ✅ | ✅ | — | ✅ |
| Reports | ✅ | ✅ | — | — | — |
| Settings | ✅* | ✅ | — | — | — |
| Profile | ✅ | ✅ | ✅ | ✅ | ✅ |

*\*Only the Super Admin can reset the demo from Settings.*

---

## 🗄 Demo Data & Persistence

- All data is stored in `localStorage` under `bfis_demo_data_v1`.
- Sign-in sessions are stored under `bfis_demo_session_v1`.
- Signing out clears only the session — data persists.
- **Settings → Demo & data → Reset demo data** restores the original seeded school.
- **Settings → Demo & data → Download JSON snapshot** exports the full demo state.
- Uploaded school logos are stored in demo state and appear in the sidebar and printouts.
- No data leaves the browser. No real emails, SMS, WhatsApp messages, or payments are sent.

The seed includes ~300 students, 40 staff members, 15 class sections, timetable lessons, attendance history, fee invoices and payments, exams and results, homework, materials, announcements, conversations, transport routes and vehicles, and library loans. Dates are generated relative to the current date.

---

## 🏗 Project Structure

```
bright-future-sms/
├── app/
│   ├── layout.tsx              # Root layout + DemoProvider
│   ├── login/page.tsx          # Role-based sign-in
│   ├── page.tsx                # Root redirect → /login
│   ├── globals.css             # Theme tokens + print styles
│   └── (app)/                  # Route group (shared shell)
│       ├── layout.tsx          # AppShell (sidebar + topbar + nav guard)
│       ├── dashboard/page.tsx  # Role-routed dashboards
│       ├── students/           # Directory + individual profiles
│       ├── teachers/           # Staff directory
│       ├── classes/            # Class cards + subjects
│       ├── attendance/         # Registers + personal views
│       ├── fees/               # Invoices + payments + receipts
│       ├── exams/              # Schedules + marks + report cards
│       ├── timetable/          # Week/day views + conflict checks
│       ├── homework/           # Assignments + materials
│       ├── announcements/      # Noticeboard
│       ├── messages/           # Inbox + threads
│       ├── transport/          # Routes + vehicles + passes
│       ├── library/            # Catalogue + loans
│       ├── reports/            # Analytics + CSV exports
│       ├── settings/           # School config + users + reset
│       └── profile/            # Account + security
├── components/
│   ├── ui/                     # Atomic primitives (Button, Card, Modal, DataTable, etc.)
│   ├── layout/                 # Shell, sidebar, topbar, nav config
│   ├── modules/                # Report card, role dashboards
│   └── charts/                 # SVG charts (donut, fee collection)
├── lib/
│   ├── store.tsx               # DemoProvider: auth, CRUD, localStorage
│   ├── types.ts                # All TypeScript interfaces
│   ├── utils.ts                # Formatting, cn(), classLabel, grades
│   ├── analytics.ts            # Aggregations, CSV helpers
│   └── seed.ts                 # Seeded demo data
├── public/
│   ├── index.html              # Meta refresh → /login/
│   └── .nojekyll               # Bypass GitHub Pages Jekyll
├── next.config.mjs             # Static export + basePath
├── tailwind.config.ts          # Custom design tokens
└── tsconfig.json               # Strict TypeScript
```

---

## 💻 Development

### Prerequisites

- Node.js 18+
- npm 10+

### Local Development

```bash
# Clone the repo
git clone https://github.com/emteyajuddinmolla/bright-future-sms.git
cd bright-future-sms

# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
npm run build
npm start
```

### Deploy to GitHub Pages

```bash
# Builds and deploys the static export to the gh-pages branch
npm run deploy
```

The `predeploy` script runs `next build` automatically. The `basePath` is set to `/bright-future-sms` for GitHub Pages hosting.

---

## 🧭 Notes for a Live Walkthrough

1. **Start on Admin** — show the operational dashboard, student directory, attendance, fees, and reports.
2. **Switch to Teacher** — demonstrate the restricted attendance scope (assigned classes only) and marks entry.
3. **Switch to Parent** — show the family portal, outstanding fees, printable receipts, and report cards.
4. **Finish with Super Admin → Settings** — show branding, the grading scale, users/roles, and the reset control.
5. **Print dialogs** — use the browser's print dialog; only the receipt or report card is printed.

---

## ⚠ Limitations

This is a **demonstration product**:

- **No backend** — all data lives in browser `localStorage`.
- **No real authentication** — `demo1234` works for every account.
- **No real communications** — no SMS, email, or WhatsApp is sent.
- **No real payments** — fee recording is simulated; receipts are generated locally.
- **Data is per-browser** — clearing `localStorage` resets the demo; different browsers/devices have independent data.

---

## 📄 License

MIT. Feel free to use this as a template or reference for your own school management system.

---

*Built with Next.js 15, React 19, TypeScript, and Tailwind CSS.*
