# Bright Future International School — SchoolOS demo

An interactive, front-end-only school management system built for **Bright Future International School**. It is designed to be shown to a principal and administrative team: every module is populated with realistic demo data, role-based access is enforced, and the main workflows actually work in the browser.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, and `lucide-react`.

---

## Run the demo

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To produce a production build:

```bash
npm run build
npm start
```

No backend, environment variables, Supabase project, or external services are required.

---

## Demo accounts

Every account uses the password **`demo1234`**.

| Role | Name | Email | What to try |
| --- | --- | --- | --- |
| Super Admin | Alex Morgan | `superadmin@brightfuture.edu` | Everything, including **Settings → Demo & data** |
| School Admin | Olivia Bennett | `admin@brightfuture.edu` | Students, staff, classes, fees, reports, settings |
| Teacher | Sarah Mitchell | `teacher@brightfuture.edu` | Assigned classes, attendance, marks, homework, messages |
| Student | Aarav Mehta | `student@brightfuture.edu` | Own timetable, attendance, results, homework |
| Parent | Priya Mehta | `parent@brightfuture.edu` | Child's progress, fees and receipts, messages |

The login screen has role cards that pre-fill the matching email. You can also type the email and password manually.

---

## What is included

- **Dashboards** tailored to each role with live metrics, charts, schedules, and alerts.
- **Students** — directory, search/filter/sort, pagination, profiles, guardian details, admissions, promotions, CSV export.
- **Teachers & staff** — staff directory, profiles, class/subject allocation, attendance summaries, CRUD, CSV export.
- **Classes & subjects** — class cards with occupancy, rosters, teacher assignment, subject catalogue and stage overview.
- **Attendance** — daily student and staff registers, quick marking, editable statuses, trends, follow-ups, and class-scoped teacher access.
- **Fees & finance** — invoices, payments, printable receipts, fee structure, collection charts, family-scoped parent view, CSV export.
- **Exams & results** — exam scheduling, marks entry, result publishing, class averages and ranks, printable report cards.
- **Timetable** — week and day views, lesson creation, teacher/room conflict checks, teacher load overview.
- **Homework & resources** — assignments, due dates, study materials, resource viewer.
- **Communication** — announcement board with audiences and pinning, plus a working demo inbox with replies.
- **Transport** — routes, stops, vehicles, student assignments, family bus passes.
- **Library** — catalogue, availability, loans and returns, issue-book flow.
- **Reports** — school-wide enrolment, attendance, finance, academic summaries, and CSV exports.
- **Settings** — school identity, logo upload, academic session, grading scale, late fee, users and roles, demo reset.
- **Profile** — account details, role permissions, notification preferences, password UI.
- **Polish** — responsive layout, collapsible sidebar, loading/empty/error states, keyboard-friendly forms, print styles.

---

## Roles and access

- **Super Admin** and **School Admin** can access all staff modules. Only the Super Admin can reset the demo from Settings.
- **Teachers** only see the classes assigned to them for attendance and marks entry. The demo teacher is assigned Grade 5A, Grade 8A, and Grade 8B.
- **Students** see their own attendance, timetable, exams, results, homework, and announcements. Fees and messages are intentionally not available to students.
- **Parents** see the linked child's records only, including that child's invoices and printable receipts. Transport, library, reports, and settings are staff-only.
- Direct visits to restricted pages show a clear access-denied screen instead of leaking data.

---

## Demo data & reset

All data is stored in the browser's `localStorage` under `bfis_demo_data_v1`. The sign-in session is stored under `bfis_demo_session_v1`.

- Signing out keeps the data and clears only the session.
- **Settings → Demo & data → Reset demo data** restores the original seeded school.
- **Settings → Demo & data → Download JSON snapshot** exports the full demo state.
- Uploaded school logos are stored in the demo state and appear in the sidebar and printouts.
- No data leaves the browser. No real emails, SMS, WhatsApp messages, or payments are sent.

The seed includes 300 students, 40 staff members, 15 class sections, timetable lessons, attendance history, fee invoices and payments, exams and results, homework, materials, announcements, conversations, transport routes and vehicles, and library loans. Dates are generated relative to the current date so the demo always feels current.

---

## Notes for a live walkthrough

1. Start on the **Admin** role to show the operational dashboard, student directory, attendance, fees, and reports.
2. Use **Teacher** to demonstrate the restricted attendance scope and marks entry.
3. Use **Parent** to show the family portal, outstanding fees, printable receipts, and report cards.
4. Finish with **Super Admin → Settings** to show branding, the grading scale, users/roles, and the reset control.
5. Print dialogs use the browser's print dialog; only the receipt or report card is printed.

This is a demonstration product. Authentication, payments, and messaging are simulated locally.
