"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Download,
  FileText,
  Filter,
  Landmark,
  Plus,
  Printer,
  ReceiptText,
  SearchX,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { FeeInvoice, PaymentRecord } from "@/lib/types";
import {
  getFinanceSummary,
  getMonthlyFeeData,
  getStudentBalance,
  downloadCsv,
} from "@/lib/analytics";
import {
  classLabel,
  cn,
  feeTotals,
  formatCurrency,
  formatDate,
  toISODate,
} from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Progress,
  SectionHeading,
  buttonStyles,
} from "@/components/ui/primitives";
import { Field, Input, SearchInput, Select, Textarea } from "@/components/ui/form";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { FeeCollectionChart } from "@/components/charts/fee-chart";
import { BrandMark } from "@/components/ui/logo";

type InvoiceStatus = "all" | "Paid" | "Partial" | "Unpaid";

function statusTone(status: string) {
  if (status === "Paid") return "success" as const;
  if (status === "Partial") return "warning" as const;
  return "danger" as const;
}

function Receipt({
  invoice,
  payment,
  schoolName,
  address,
  phone,
  email,
  studentName,
  classNameLabel,
  admissionNo,
}: {
  invoice: FeeInvoice;
  payment: PaymentRecord;
  schoolName: string;
  address: string;
  phone: string;
  email: string;
  studentName: string;
  classNameLabel: string;
  admissionNo: string;
}) {
  const totals = feeTotals(invoice);
  return (
    <div className="print-target rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-4 border-b-2 border-[#0B1B3A] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1B3A]">
            <BrandMark className="h-8 w-8" />
          </span>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#0B1B3A]">{schoolName}</h2>
            <p className="text-[9px] text-slate-500">{address}</p>
            <p className="text-[9px] text-slate-400">{phone} · {email}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-600">Payment receipt</p>
          <p className="mt-1 text-[11px] font-bold text-slate-700">{payment.reference}</p>
          <p className="text-[9px] text-slate-400">{formatDate(payment.date, "long")}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-3 text-[10px]">
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Received from</p>
          <p className="mt-1 text-xs font-bold text-slate-800">{studentName}</p>
          <p className="text-slate-500">{admissionNo} · {classNameLabel}</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Payment method</p>
          <p className="mt-1 text-xs font-bold text-slate-800">{payment.method}</p>
          <p className="text-slate-500">Reference {payment.reference}</p>
        </div>
      </div>

      <table className="mt-4 w-full border-collapse text-[10px]">
        <thead>
          <tr className="bg-[#0B1B3A] text-white">
            <th className="rounded-l-md px-3 py-2 text-left font-semibold">Description</th>
            <th className="px-2 py-2 text-center font-semibold">Term</th>
            <th className="rounded-r-md px-3 py-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border-b border-slate-100 px-3 py-2.5 font-medium text-slate-700">{invoice.title}<span className="block text-[8px] text-slate-400">{invoice.feeType}</span></td>
            <td className="border-b border-slate-100 px-2 py-2.5 text-center text-slate-500">{invoice.term}</td>
            <td className="border-b border-slate-100 px-3 py-2.5 text-right font-bold text-slate-800">{formatCurrency(payment.amount)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="px-3 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-slate-400">Amount paid</td>
            <td className="px-3 py-2 text-right font-display text-base font-extrabold text-emerald-600">{formatCurrency(payment.amount)}</td>
          </tr>
          <tr>
            <td colSpan={2} className="px-3 py-1 text-right text-[9px] text-slate-400">Invoice total</td>
            <td className="px-3 py-1 text-right text-[10px] text-slate-500">{formatCurrency(invoice.amount)}</td>
          </tr>
          <tr>
            <td colSpan={2} className="px-3 py-1 text-right text-[9px] text-slate-400">Previous balance</td>
            <td className="px-3 py-1 text-right text-[10px] text-slate-500">{formatCurrency(totals.balance + payment.amount)}</td>
          </tr>
          <tr>
            <td colSpan={2} className="px-3 py-1 text-right text-[9px] font-bold text-slate-600">Balance remaining</td>
            <td className="px-3 py-1 text-right text-[10px] font-bold text-slate-700">{formatCurrency(totals.balance)}</td>
          </tr>
        </tfoot>
      </table>

      <div className="mt-4 flex items-end justify-between gap-4 border-t border-slate-200 pt-4 text-[9px] text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">Accounts Office</p>
          <p>{formatDate(payment.date, "long")}</p>
        </div>
        <div className="text-center">
          <p className="mb-1">_____________________</p>
          <p className="font-semibold text-slate-700">Authorised signatory</p>
        </div>
        <p className="max-w-[180px] text-right text-[8px] leading-relaxed text-slate-300">
          This is a computer-generated receipt. Please retain it for your records.
        </p>
      </div>
    </div>
  );
}

export default function FeesPage() {
  const { data, user, recordPayment, addInvoice, showToast } = useDemo();
  const [tab, setTab] = useState("overview");
  const [status, setStatus] = useState<InvoiceStatus>("all");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [payInvoice, setPayInvoice] = useState<FeeInvoice | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentRecord["method"]>("Card");
  const [payError, setPayError] = useState("");
  const [receipt, setReceipt] = useState<{ invoice: FeeInvoice; payment: PaymentRecord } | null>(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoiceValues, setInvoiceValues] = useState({
    studentId: "",
    feeType: "Tuition",
    title: "",
    term: "Term 2",
    amount: "",
    dueDate: toISODate(new Date(Date.now() + 14 * 86400000)),
    notes: "",
  });
  const [invoiceErrors, setInvoiceErrors] = useState<Record<string, string>>({});
  const pageSize = 10;

  const isManager = user?.role === "super-admin" || user?.role === "admin";
  const isParent = user?.role === "parent";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get("status");
    if (statusParam === "Paid" || statusParam === "Partial" || statusParam === "Unpaid") {
      setStatus(statusParam);
      setTab("invoices");
    }
    if (params.get("tab") === "invoices") setTab("invoices");
    if (statusParam || params.get("tab")) {
      window.history.replaceState({}, "", "/fees");
    }
  }, []);

  const invoices = useMemo(() => {
    if (!data) return [];
    if (isParent) return data.invoices.filter((invoice) => invoice.studentId === user?.childId);
    return data.invoices;
  }, [data, isParent, user?.childId]);

  const finance = useMemo(() => getFinanceSummary(invoices), [invoices]);
  const monthly = useMemo(() => (data ? getMonthlyFeeData(invoices) : []), [data, invoices]);
  const allPayments = useMemo(() => {
    if (!data) return [];
    return invoices
      .flatMap((invoice) => {
        const student = data.students.find((entry) => entry.id === invoice.studentId);
        return invoice.payments.map((payment) => ({
          ...payment,
          invoice,
          studentName: student ? `${student.firstName} ${student.lastName}` : "Unknown student",
          admissionNo: student?.admissionNo ?? "—",
        }));
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data, invoices]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return invoices
      .filter((invoice) => {
        const student = data.students.find((entry) => entry.id === invoice.studentId);
        const totals = feeTotals(invoice);
        const matchStatus = status === "all" || totals.status === status;
        const matchClass = classFilter === "all" || student?.classId === classFilter;
        const matchSearch =
          !query ||
          invoice.title.toLowerCase().includes(query) ||
          invoice.id.toLowerCase().includes(query) ||
          `${student?.firstName} ${student?.lastName}`.toLowerCase().includes(query) ||
          student?.admissionNo.toLowerCase().includes(query);
        return matchStatus && matchClass && matchSearch;
      })
      .sort((a, b) => b.issuedDate.localeCompare(a.issuedDate));
  }, [classFilter, data, invoices, search, status]);

  useEffect(() => setPage(1), [search, status, classFilter]);

  if (!data || !user) return null;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const overdueInvoices = invoices.filter((invoice) => invoice.dueDate < toISODate(new Date()) && invoice.paidAmount < invoice.amount);
  const nextInvoice = [...invoices]
    .filter((invoice) => invoice.paidAmount < invoice.amount)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const thisMonthKey = toISODate(new Date()).slice(0, 7);
  const thisMonthCollected = invoices.reduce(
    (sum, invoice) => sum + invoice.payments.filter((payment) => payment.date.startsWith(thisMonthKey)).reduce((inner, payment) => inner + payment.amount, 0),
    0,
  );
  const scopedClasses = isParent
    ? data.classes.filter((entry) => data.students.find((student) => student.id === user.childId)?.classId === entry.id)
    : data.classes;

  function openPayment(invoice: FeeInvoice) {
    setPayInvoice(invoice);
    setPayAmount(String(invoice.amount - invoice.paidAmount));
    setPayMethod("Card");
    setPayError("");
  }

  function submitPayment(event: React.FormEvent) {
    event.preventDefault();
    if (!payInvoice) return;
    const amount = Number(payAmount);
    if (!payAmount || Number.isNaN(amount) || amount <= 0) {
      setPayError("Enter a valid payment amount.");
      return;
    }
    if (amount > payInvoice.amount - payInvoice.paidAmount) {
      setPayError(`Amount cannot exceed the outstanding balance of ${formatCurrency(payInvoice.amount - payInvoice.paidAmount)}.`);
      return;
    }
    const result = recordPayment(payInvoice.id, amount, payMethod);
    if (!result.ok) {
      setPayError(result.error ?? "Payment could not be recorded.");
      return;
    }
    const payment: PaymentRecord = {
      id: "preview",
      amount,
      date: toISODate(new Date()),
      method: payMethod,
      reference: "Generated on receipt",
    };
    setPayInvoice(null);
    setReceipt({ invoice: payInvoice, payment });
  }

  function exportInvoices() {
    if (!data) return;
    downloadCsv(
      "bright-future-invoices.csv",
      filtered.map((invoice) => {
        const student = data.students.find((entry) => entry.id === invoice.studentId);
        return {
          Invoice: invoice.id,
          Student: `${student?.firstName ?? ""} ${student?.lastName ?? ""}`.trim(),
          "Admission no": student?.admissionNo ?? "",
          Class: student ? classLabel(data.classes, student.classId) : "",
          Title: invoice.title,
          Term: invoice.term,
          Amount: invoice.amount,
          Paid: invoice.paidAmount,
          Balance: Math.max(0, invoice.amount - invoice.paidAmount),
          "Due date": invoice.dueDate,
          Status: feeTotals(invoice).status,
        };
      }),
    );
    showToast(`${filtered.length} invoices exported to CSV.`);
  }

  function exportPayments() {
    downloadCsv(
      "bright-future-payments.csv",
      allPayments.map((payment) => ({
        Receipt: payment.reference,
        Student: payment.studentName,
        Invoice: payment.invoice.title,
        Amount: payment.amount,
        Method: payment.method,
        Date: payment.date,
      })),
    );
    showToast(`${allPayments.length} payment records exported.`);
  }

  function submitInvoice(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!invoiceValues.studentId) nextErrors.studentId = "Select a student.";
    if (!invoiceValues.title.trim()) nextErrors.title = "Add an invoice title.";
    if (!invoiceValues.amount || Number(invoiceValues.amount) <= 0) nextErrors.amount = "Enter a valid amount.";
    if (!invoiceValues.dueDate) nextErrors.dueDate = "Choose a due date.";
    setInvoiceErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    addInvoice({
      id: `inv-${Date.now()}`,
      studentId: invoiceValues.studentId,
      feeType: invoiceValues.feeType,
      title: invoiceValues.title,
      term: invoiceValues.term,
      amount: Number(invoiceValues.amount),
      paidAmount: 0,
      dueDate: invoiceValues.dueDate,
      issuedDate: toISODate(new Date()),
      payments: [],
    });
    setInvoiceOpen(false);
    setInvoiceValues({ studentId: "", feeType: "Tuition", title: "", term: "Term 2", amount: "", dueDate: toISODate(new Date(Date.now() + 14 * 86400000)), notes: "" });
  }

  const columns: Column<FeeInvoice>[] = [
    {
      key: "invoice",
      header: "Invoice",
      cell: (invoice) => {
        const student = data.students.find((entry) => entry.id === invoice.studentId);
        return (
          <div>
            <p className="text-xs font-bold text-slate-700">{invoice.title}</p>
            <p className="mt-0.5 text-[9px] text-slate-400">{invoice.id.toUpperCase()} · {invoice.term} · {formatDate(invoice.issuedDate, "short")}</p>
            {student && (
              <p className="mt-1 text-[9px] font-medium text-slate-500">{student.firstName} {student.lastName} · {classLabel(data.classes, student.classId)}</p>
            )}
          </div>
        );
      },
    },
    { key: "type", header: "Type", cell: (invoice) => <Badge tone="neutral">{invoice.feeType}</Badge> },
    {
      key: "amount",
      header: "Amount",
      cell: (invoice) => (
        <div>
          <p className="text-xs font-bold text-slate-700">{formatCurrency(invoice.amount)}</p>
          <p className="text-[9px] text-slate-400">Paid {formatCurrency(invoice.paidAmount)}</p>
        </div>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      cell: (invoice) => {
        const totals = feeTotals(invoice);
        return <span className={cn("text-xs font-bold", totals.balance > 0 ? "text-amber-600" : "text-emerald-600")}>{totals.balance > 0 ? formatCurrency(totals.balance) : "Settled"}</span>;
      },
    },
    {
      key: "due",
      header: "Due date",
      cell: (invoice) => {
        const overdue = invoice.dueDate < toISODate(new Date()) && invoice.paidAmount < invoice.amount;
        return (
          <div>
            <p className={cn("text-[11px] font-medium", overdue ? "text-rose-600" : "text-slate-600")}>{formatDate(invoice.dueDate, "short")}</p>
            {overdue && <p className="text-[8px] font-bold uppercase tracking-wide text-rose-500">Overdue</p>}
          </div>
        );
      },
    },
    { key: "status", header: "Status", cell: (invoice) => <Badge tone={statusTone(feeTotals(invoice).status)} dot>{feeTotals(invoice).status}</Badge> },
    {
      key: "actions",
      header: "",
      className: "text-right",
      headerClassName: "text-right",
      cell: (invoice) => {
        const totals = feeTotals(invoice);
        return (
          <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
            {totals.balance > 0 && (
              <Button size="sm" variant={isParent ? "primary" : "secondary"} onClick={() => openPayment(invoice)}>
                {isParent ? "Pay now" : "Record"}
              </Button>
            )}
            {invoice.payments.length > 0 && (
              <button
                type="button"
                onClick={() => setReceipt({ invoice, payment: invoice.payments[0] })}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="View receipt"
              >
                <ReceiptText size={14} />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isParent ? "Family finance" : "Finance & operations"}
        title={isParent ? "Fees & payments" : "Fees & finance"}
        description={
          isParent
            ? "View invoices, settle balances and download receipts for your child — all in one place."
            : "A clear view of billing, collections and outstanding balances across the school."
        }
        actions={
          <>
            <Button variant="secondary" leftIcon={<Download size={15} />} onClick={exportInvoices}>
              <span className="hidden sm:inline">Export</span>
              <span className="sm:hidden">CSV</span>
            </Button>
            {isManager && (
              <Button leftIcon={<Plus size={15} />} onClick={() => setInvoiceOpen(true)}>New invoice</Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="relative overflow-hidden p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><WalletCards size={17} /></span>
            <Badge tone="success" className="gap-0.5"><ArrowUpRight size={10} /> 9.2%</Badge>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none tracking-tight text-ink">{formatCurrency(finance.collected, true)}</p>
          <p className="mt-1 text-[10px] text-slate-400">Total collected</p>
          <div className="mt-2"><Progress value={finance.collectionRate} size="sm" barClassName="bg-sky-500" /></div>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CircleDollarSign size={17} /></span>
            <span className="text-[9px] font-bold text-amber-600">{finance.unpaidInvoices + finance.partialInvoices} open</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none tracking-tight text-ink">{formatCurrency(finance.pending, true)}</p>
          <p className="mt-1 text-[10px] text-slate-400">Outstanding balance</p>
          <div className="mt-2"><Progress value={100 - finance.collectionRate} size="sm" barClassName="bg-amber-400" /></div>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><CalendarClock size={17} /></span>
            <span className="text-[9px] font-bold text-rose-500">{overdueInvoices.length} invoices</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none tracking-tight text-ink">{formatCurrency(finance.overdue, true)}</p>
          <p className="mt-1 text-[10px] text-slate-400">Overdue amount</p>
          <div className="mt-2"><Progress value={Math.min(100, (finance.overdue / Math.max(1, finance.billed)) * 100)} size="sm" barClassName="bg-rose-400" /></div>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Banknote size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">This month</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none tracking-tight text-ink">{formatCurrency(thisMonthCollected, true)}</p>
          <p className="mt-1 text-[10px] text-slate-400">Collected in {new Date().toLocaleDateString("en-US", { month: "long" })}</p>
          <div className="mt-2 flex items-center gap-1 text-[9px] font-medium text-emerald-600">
            <CheckCircle2 size={11} /> {finance.paidInvoices} invoices settled
          </div>
        </Card>
      </div>

      <Tabs
        items={[
          { id: "overview", label: "Overview", icon: <TrendingUp size={14} /> },
          { id: "invoices", label: isParent ? "My invoices" : "All invoices", icon: <FileText size={14} />, count: invoices.length },
          ...(isManager ? [{ id: "payments", label: "Payments", icon: <ReceiptText size={14} />, count: allPayments.length }] : []),
          { id: "structure", label: "Fee structure", icon: <Landmark size={14} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
              <SectionHeading title={isParent ? "Payment history" : "Collection performance"} description={isParent ? "Your family's payments through the year" : "Payments received against monthly targets"} />
              {!isParent && (
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400"><span className="h-2 w-2 rounded-sm bg-sky-500" /> Collected</span>
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400"><span className="h-2 w-2 rounded-sm bg-slate-200" /> Target</span>
                </div>
              )}
            </div>
            <div className="px-2 pt-3 sm:px-4">
              <FeeCollectionChart data={monthly} showTarget={!isParent} />
            </div>
            <div className="mx-5 mb-5 mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
              <div><p className="text-[9px] uppercase tracking-[0.08em] text-slate-400">Billed</p><p className="mt-0.5 font-display text-sm font-extrabold text-ink">{formatCurrency(finance.billed, true)}</p></div>
              <div><p className="text-[9px] uppercase tracking-[0.08em] text-slate-400">Collection rate</p><p className="mt-0.5 font-display text-sm font-extrabold text-emerald-600">{finance.collectionRate}%</p></div>
              <div><p className="text-[9px] uppercase tracking-[0.08em] text-slate-400">Open invoices</p><p className="mt-0.5 font-display text-sm font-extrabold text-amber-600">{finance.unpaidInvoices + finance.partialInvoices}</p></div>
            </div>
          </Card>

          <Card>
            <div className="border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Invoice health" description="Current billing status" />
            </div>
            <div className="space-y-3 px-5 py-5">
              {[
                { label: "Paid in full", value: finance.paidInvoices, total: invoices.length, color: "bg-emerald-500" },
                { label: "Partially paid", value: finance.partialInvoices, total: invoices.length, color: "bg-amber-400" },
                { label: "Unpaid", value: finance.unpaidInvoices, total: invoices.length, color: "bg-rose-500" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="text-[11px] font-medium text-slate-600">{row.label}</p>
                    <p className="text-[10px] font-bold text-slate-500">{row.value} <span className="font-normal text-slate-400">of {row.total}</span></p>
                  </div>
                  <Progress value={(row.value / Math.max(1, row.total)) * 100} size="sm" barClassName={row.color} />
                </div>
              ))}
            </div>
            <div className="mx-5 mb-5 rounded-xl bg-slate-50 p-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                {isParent ? (nextInvoice && nextInvoice.dueDate < toISODate(new Date()) ? "Payment overdue" : "Next payment") : "Next collection"}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-[10px] font-medium text-slate-600">{nextInvoice?.title ?? "All invoices settled"}</p>
                <p className="shrink-0 text-[11px] font-bold text-slate-800">{nextInvoice ? formatDate(nextInvoice.dueDate, "short") : "—"}</p>
              </div>
            </div>
          </Card>

          <Card className="xl:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <SectionHeading title={isParent ? "Recent payments" : "Recent payments received"} description="Latest transactions across invoices" />
              <button type="button" onClick={() => setTab(isManager ? "payments" : "invoices")} className="flex items-center gap-1 text-[11px] font-semibold text-sky-600">
                View all <ArrowUpRight size={12} />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {allPayments.slice(0, 5).map((payment) => (
                <div key={`${payment.invoice.id}-${payment.id}`} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><ArrowDownToLine size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-700">{payment.studentName}</p>
                    <p className="text-[9px] text-slate-400">{payment.invoice.title} · {payment.method} · {formatDate(payment.date, "short")}</p>
                  </div>
                  <p className="text-[11px] font-bold text-emerald-600">+{formatCurrency(payment.amount)}</p>
                </div>
              ))}
              {allPayments.length === 0 && (
                <div className="px-5 py-10 text-center text-[11px] text-slate-400">No payments recorded yet.</div>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Needs attention" description={isParent ? "Your open invoices" : "Highest outstanding balances"} />
              <Badge tone="danger">{overdueInvoices.length}</Badge>
            </div>
            <div className="divide-y divide-slate-100 px-5">
              {[...invoices]
                .filter((invoice) => invoice.paidAmount < invoice.amount)
                .sort((a, b) => (b.amount - b.paidAmount) - (a.amount - a.paidAmount))
                .slice(0, 4)
                .map((invoice) => {
                  const student = data.students.find((entry) => entry.id === invoice.studentId);
                  return (
                    <div key={invoice.id} className="flex items-center gap-2.5 py-3">
                      <Avatar name={`${student?.firstName ?? "?"} ${student?.lastName ?? ""}`} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10.5px] font-semibold text-slate-700">{student?.firstName} {student?.lastName}</p>
                        <p className="text-[9px] text-slate-400">{invoice.term} · due {formatDate(invoice.dueDate, "short")}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10.5px] font-bold text-amber-600">{formatCurrency(invoice.amount - invoice.paidAmount)}</p>
                        <button type="button" onClick={() => openPayment(invoice)} className="text-[8.5px] font-bold text-sky-600 hover:text-sky-700">{isParent ? "Pay now" : "Collect"}</button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </Card>
        </div>
      )}

      {tab === "invoices" && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput value={search} onChange={setSearch} placeholder="Search invoice, student or admission ID…" className="w-full sm:max-w-[300px]" />
              {!isParent && (
                <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-9 w-auto min-w-[130px] text-[11px]">
                  <option value="all">All classes</option>
                  {data.classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} – {schoolClass.section}</option>)}
                </Select>
              )}
              <Select value={status} onChange={(event) => setStatus(event.target.value as InvoiceStatus)} className="h-9 w-auto min-w-[120px] text-[11px]">
                <option value="all">All statuses</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Unpaid">Unpaid</option>
              </Select>
            </div>
            <p className="text-[10px] text-slate-400">{filtered.length} invoices · {formatCurrency(filtered.reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paidAmount), 0))} outstanding</p>
          </div>
          <DataTable
            columns={columns}
            rows={paged}
            rowKey={(invoice) => invoice.id}
            emptyTitle="No invoices match your filters"
            emptyDescription="Try another status, class or search term."
            footer={<Pagination page={page} totalPages={totalPages} onChange={setPage} total={filtered.length} pageSize={pageSize} />}
          />
        </Card>
      )}

      {tab === "payments" && isManager && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <SectionHeading title="Payment ledger" description="Every recorded transaction" />
            <Button variant="secondary" size="sm" leftIcon={<Download size={13} />} onClick={exportPayments}>Export payments</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {["Receipt", "Student", "Invoice", "Method", "Date", "Amount"].map((header) => (
                    <th key={header} className={cn("px-5 py-3 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400", header === "Amount" && "text-right")}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPayments.slice(0, 25).map((payment) => (
                  <tr key={`${payment.invoice.id}-${payment.id}`} className="transition hover:bg-sky-50/30">
                    <td className="px-5 py-3"><span className="font-mono text-[10px] font-semibold text-slate-600">{payment.reference}</span></td>
                    <td className="px-5 py-3">
                      <p className="text-[11px] font-semibold text-slate-700">{payment.studentName}</p>
                      <p className="text-[9px] text-slate-400">{payment.admissionNo}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-[11px] text-slate-600">{payment.invoice.title}</p>
                      <p className="text-[9px] text-slate-400">{payment.invoice.term}</p>
                    </td>
                    <td className="px-5 py-3"><Badge tone="neutral">{payment.method}</Badge></td>
                    <td className="px-5 py-3 text-[11px] text-slate-500">{formatDate(payment.date, "short")}</td>
                    <td className="px-5 py-3 text-right text-[11px] font-bold text-emerald-600">{formatCurrency(payment.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {allPayments.length === 0 && <EmptyState icon={ReceiptText} title="No payments yet" description="Recorded payments will appear here." />}
        </Card>
      )}

      {tab === "structure" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Average tuition", value: formatCurrency(data.feeStructures.reduce((sum, fee) => sum + fee.tuition, 0) / Math.max(1, data.feeStructures.length)) },
              { label: "Highest tuition", value: formatCurrency(Math.max(...data.feeStructures.map((fee) => fee.tuition))) },
              { label: "Transport (monthly)", value: formatCurrency(180) },
              { label: "Late fee policy", value: `${formatCurrency(data.settings.lateFee)} / month` },
            ].map((stat) => (
              <Card key={stat.label} className="p-4">
                <p className="text-[10px] font-medium text-slate-400">{stat.label}</p>
                <p className="mt-1 font-display text-lg font-extrabold text-ink">{stat.value}</p>
              </Card>
            ))}
          </div>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <SectionHeading title="Annual fee structure" description="Published charges by class for the current session" />
              <Badge tone="sky">{data.settings.currentSession}</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {["Class", "Tuition", "Admission", "Examination", "Transport", "Library", "Annual total"].map((header) => (
                      <th key={header} className={cn("px-5 py-3 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400", header !== "Class" && "text-right")}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.feeStructures.map((fee) => {
                    const total = fee.tuition + fee.admission + fee.examination + fee.transport + fee.library;
                    return (
                      <tr key={fee.classId} className="transition hover:bg-sky-50/30">
                        <td className="px-5 py-3">
                          <p className="text-[11px] font-bold text-slate-700">{classLabel(data.classes, fee.classId)}</p>
                          <p className="text-[9px] text-slate-400">{data.classes.find((entry) => entry.id === fee.classId)?.stage}</p>
                        </td>
                        <td className="px-5 py-3 text-right text-[11px] text-slate-600">{formatCurrency(fee.tuition)}</td>
                        <td className="px-5 py-3 text-right text-[11px] text-slate-600">{formatCurrency(fee.admission)}</td>
                        <td className="px-5 py-3 text-right text-[11px] text-slate-600">{formatCurrency(fee.examination)}</td>
                        <td className="px-5 py-3 text-right text-[11px] text-slate-600">{formatCurrency(fee.transport)}</td>
                        <td className="px-5 py-3 text-right text-[11px] text-slate-600">{formatCurrency(fee.library)}</td>
                        <td className="px-5 py-3 text-right text-[11px] font-bold text-ink">{formatCurrency(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3">
              <p className="text-[9.5px] text-slate-400">Fees are billed termly. Sibling and scholarship adjustments are applied at invoicing.</p>
              <p className="flex items-center gap-1 text-[9.5px] font-medium text-slate-500"><CheckCircle2 size={11} className="text-emerald-500" /> Approved by the finance committee</p>
            </div>
          </Card>
        </div>
      )}

      {/* Payment modal */}
      <Modal
        open={!!payInvoice}
        onClose={() => setPayInvoice(null)}
        size="md"
        title={isParent ? "Pay school fees" : "Record a payment"}
        description={payInvoice ? `${payInvoice.title} · ${classLabel(data.classes, data.students.find((student) => student.id === payInvoice.studentId)?.classId ?? "")}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayInvoice(null)}>Cancel</Button>
            <Button type="submit" form="payment-form" leftIcon={<WalletCards size={15} />}>
              {isParent ? "Complete payment" : "Record payment"}
            </Button>
          </>
        }
      >
        {payInvoice && (
          <form id="payment-form" onSubmit={submitPayment} className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Invoice total</span>
                <span className="font-semibold text-slate-700">{formatCurrency(payInvoice.amount)}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Already paid</span>
                <span className="font-semibold text-emerald-600">{formatCurrency(payInvoice.paidAmount)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-[11px]">
                <span className="font-semibold text-slate-600">Outstanding</span>
                <span className="font-display text-base font-extrabold text-ink">{formatCurrency(payInvoice.amount - payInvoice.paidAmount)}</span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Payment amount (USD)" required error={payError}>
                <Input
                  type="number"
                  min={1}
                  max={payInvoice.amount - payInvoice.paidAmount}
                  value={payAmount}
                  onChange={(event) => { setPayAmount(event.target.value); setPayError(""); }}
                  invalid={!!payError}
                />
              </Field>
              <Field label="Payment method" required>
                <Select value={payMethod} onChange={(event) => setPayMethod(event.target.value as PaymentRecord["method"])}>
                  <option>Card</option>
                  <option>Bank transfer</option>
                  <option>Cash</option>
                  <option>Online</option>
                </Select>
              </Field>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
              <Banknote size={14} className="mt-0.5 shrink-0 text-sky-600" />
              <p className="text-[9.5px] leading-relaxed text-sky-800/70">
                This is a demo environment — no card is charged. A receipt is generated immediately and the invoice balance updates across the school.
              </p>
            </div>
          </form>
        )}
      </Modal>

      {/* Receipt modal */}
      <Modal
        open={!!receipt}
        onClose={() => setReceipt(null)}
        size="lg"
        title="Payment receipt"
        description="Print or save a copy for your records."
        footer={
          <>
            <Button variant="secondary" onClick={() => setReceipt(null)}>Close</Button>
            <Button leftIcon={<Printer size={15} />} onClick={() => window.print()}>Print receipt</Button>
          </>
        }
      >
        {receipt && (
          <Receipt
            invoice={receipt.invoice}
            payment={receipt.payment}
            schoolName={data.settings.name}
            address={data.settings.address}
            phone={data.settings.phone}
            email={data.settings.email}
            studentName={(() => {
              const student = data.students.find((entry) => entry.id === receipt.invoice.studentId);
              return student ? `${student.firstName} ${student.lastName}` : "Student";
            })()}
            classNameLabel={classLabel(data.classes, data.students.find((student) => student.id === receipt.invoice.studentId)?.classId ?? "")}
            admissionNo={data.students.find((student) => student.id === receipt.invoice.studentId)?.admissionNo ?? "—"}
          />
        )}
      </Modal>

      {/* New invoice modal */}
      <Modal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        size="lg"
        title="Create a fee invoice"
        description="Raise a new invoice for a student. It appears instantly in their family portal."
        footer={
          <>
            <Button variant="secondary" onClick={() => setInvoiceOpen(false)}>Cancel</Button>
            <Button type="submit" form="invoice-form" leftIcon={<Plus size={15} />}>Generate invoice</Button>
          </>
        }
      >
        <form id="invoice-form" onSubmit={submitInvoice} className="space-y-4">
          <Field label="Student" required error={invoiceErrors.studentId}>
            <Select value={invoiceValues.studentId} onChange={(event) => setInvoiceValues((current) => ({ ...current, studentId: event.target.value }))} invalid={!!invoiceErrors.studentId}>
              <option value="">Select a student</option>
              {[...data.students]
                .sort((a, b) => a.firstName.localeCompare(b.firstName))
                .map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {classLabel(data.classes, student.classId)}</option>)}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Fee type">
              <Select value={invoiceValues.feeType} onChange={(event) => setInvoiceValues((current) => ({ ...current, feeType: event.target.value }))}>
                {["Tuition", "Transport", "Examination", "Library", "Activity", "Admission"].map((type) => <option key={type}>{type}</option>)}
              </Select>
            </Field>
            <Field label="Term">
              <Select value={invoiceValues.term} onChange={(event) => setInvoiceValues((current) => ({ ...current, term: event.target.value }))}>
                {["Term 1", "Term 2", "Term 3", "Annual"].map((term) => <option key={term}>{term}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Invoice title" required error={invoiceErrors.title}>
            <Input value={invoiceValues.title} onChange={(event) => setInvoiceValues((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Term 2 Tuition Fee" invalid={!!invoiceErrors.title} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Amount (USD)" required error={invoiceErrors.amount}>
              <Input type="number" min={1} value={invoiceValues.amount} onChange={(event) => setInvoiceValues((current) => ({ ...current, amount: event.target.value }))} placeholder="e.g. 2400" invalid={!!invoiceErrors.amount} />
            </Field>
            <Field label="Due date" required error={invoiceErrors.dueDate}>
              <Input type="date" value={invoiceValues.dueDate} onChange={(event) => setInvoiceValues((current) => ({ ...current, dueDate: event.target.value }))} invalid={!!invoiceErrors.dueDate} />
            </Field>
          </div>
          <Field label="Internal note" hint="Optional">
            <Textarea value={invoiceValues.notes} onChange={(event) => setInvoiceValues((current) => ({ ...current, notes: event.target.value }))} placeholder="Visible to the accounts team only" />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
