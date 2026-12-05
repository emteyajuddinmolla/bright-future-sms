"use client";

import { useMemo, useState } from "react";
import {
  Bus,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Fuel,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Route,
  SearchX,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Student, TransportRoute, Vehicle } from "@/lib/types";
import { cn, formatCurrency, formatDate, percentage, toISODate } from "@/lib/utils";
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
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/ui/data-table";

export default function TransportPage() {
  const { data, user, assignTransport, addVehicle, addRoute, showToast } = useDemo();
  const [tab, setTab] = useState("routes");
  const [routeFilter, setRouteFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [assignStudent, setAssignStudent] = useState<Student | null>(null);
  const [assignRouteId, setAssignRouteId] = useState("");
  const [routeOpen, setRouteOpen] = useState(false);
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [routeValues, setRouteValues] = useState({
    name: "",
    vehicleId: "",
    driverName: "",
    driverPhone: "",
    capacity: "36",
    monthlyFee: "180",
    stops: "Main Gate|07:10\nCity Centre|07:25\nSchool Campus|07:50",
  });
  const [routeErrors, setRouteErrors] = useState<Record<string, string>>({});
  const [vehicleValues, setVehicleValues] = useState({
    registration: "",
    model: "",
    capacity: "40",
    driverName: "",
    driverPhone: "",
    insuranceExpiry: toISODate(new Date(Date.now() + 180 * 86400000)),
    status: "Active" as Vehicle["status"],
  });
  const [vehicleErrors, setVehicleErrors] = useState<Record<string, string>>({});

  const isManager = user?.role === "admin" || user?.role === "super-admin";
  const isTeacher = user?.role === "teacher";
  const linkedStudent = data?.students.find((entry) =>
    user?.role === "student" ? entry.id === user.studentId : entry.id === user?.childId,
  );
  const myRoute = data?.routes.find((entry) => entry.id === linkedStudent?.transportRouteId);

  const routes = useMemo(() => {
    if (!data) return [];
    const query = search.toLowerCase().trim();
    return data.routes
      .filter((entry) => routeFilter === "all" || entry.status === routeFilter)
      .filter((entry) => !query || entry.name.toLowerCase().includes(query) || entry.driverName.toLowerCase().includes(query));
  }, [data, routeFilter, search]);

  const riders = useMemo(() => {
    if (!data) return [];
    return data.students
      .filter((student) => student.status === "Active")
      .filter((student) => routeFilter === "all" || student.transportRouteId === routeFilter)
      .filter((student) => !search.trim() || `${student.firstName} ${student.lastName} ${student.admissionNo}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [data, routeFilter, search]);

  if (!data || !user) return null;

  const activeRoutes = data.routes.filter((entry) => entry.status === "Active");
  const activeVehicles = data.vehicles.filter((entry) => entry.status === "Active");
  const totalRiders = data.students.filter((student) => student.transportRouteId && student.status === "Active").length;
  const monthlyRevenue = data.students.reduce((sum, student) => {
    const route = data.routes.find((entry) => entry.id === student.transportRouteId);
    return sum + (route?.status === "Active" ? route.monthlyFee : 0);
  }, 0);

  const vehicleColumns: Column<Vehicle>[] = [
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (vehicle) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><Bus size={14} /></span>
          <div>
            <p className="text-[11px] font-bold text-slate-700">{vehicle.registration}</p>
            <p className="text-[9px] text-slate-400">{vehicle.model}</p>
          </div>
        </div>
      ),
    },
    { key: "driver", header: "Driver", cell: (vehicle) => (
      <div>
        <p className="text-[10.5px] font-medium text-slate-600">{vehicle.driverName}</p>
        <p className="text-[8.5px] text-slate-400">{vehicle.driverPhone}</p>
      </div>
    ) },
    { key: "capacity", header: "Capacity", cell: (vehicle) => <span className="text-[10.5px] text-slate-600">{vehicle.capacity} seats</span> },
    { key: "insurance", header: "Insurance expiry", cell: (vehicle) => {
      const soon = vehicle.insuranceExpiry <= toISODate(new Date(Date.now() + 60 * 86400000));
      return <span className={cn("text-[10.5px] font-medium", soon ? "text-amber-600" : "text-slate-600")}>{formatDate(vehicle.insuranceExpiry, "short")}</span>;
    } },
    { key: "status", header: "Status", cell: (vehicle) => <Badge tone={vehicle.status === "Active" ? "success" : "warning"} dot>{vehicle.status}</Badge> },
  ];

  function submitRoute(event: React.FormEvent) {
    event.preventDefault();
    if (!data) return;
    const errors: Record<string, string> = {};
    if (!routeValues.name.trim()) errors.name = "Give the route a name.";
    if (!routeValues.driverName.trim()) errors.driverName = "Add the driver's name.";
    if (!routeValues.capacity || Number(routeValues.capacity) < 1) errors.capacity = "Enter a valid capacity.";
    const stops = routeValues.stops
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, time] = line.split("|");
        return { name: (name ?? "").trim(), time: (time ?? "").trim() || "07:30" };
      })
      .filter((stop) => stop.name);
    if (stops.length < 2) errors.stops = "Add at least two stops as Name|Time lines.";
    setRouteErrors(errors);
    if (Object.keys(errors).length) return;
    const vehicle = data.vehicles.find((entry) => entry.id === routeValues.vehicleId);
    addRoute({
      id: `route-${Date.now()}`,
      name: routeValues.name,
      vehicleId: routeValues.vehicleId,
      driverName: routeValues.driverName,
      driverPhone: routeValues.driverPhone,
      stops,
      capacity: Number(routeValues.capacity),
      monthlyFee: Number(routeValues.monthlyFee) || 0,
      status: "Active",
    });
    showToast(`${routeValues.name} created${vehicle ? ` with ${vehicle.registration}` : ""}.`);
    setRouteOpen(false);
    setRouteValues({ name: "", vehicleId: "", driverName: "", driverPhone: "", capacity: "36", monthlyFee: "180", stops: "Main Gate|07:10\nCity Centre|07:25\nSchool Campus|07:50" });
  }

  function submitVehicle(event: React.FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!vehicleValues.registration.trim()) errors.registration = "Registration is required.";
    if (!vehicleValues.model.trim()) errors.model = "Add the vehicle model.";
    if (!vehicleValues.driverName.trim()) errors.driverName = "Add the driver's name.";
    if (!vehicleValues.capacity || Number(vehicleValues.capacity) < 1) errors.capacity = "Enter a valid capacity.";
    setVehicleErrors(errors);
    if (Object.keys(errors).length) return;
    addVehicle({
      id: `veh-${Date.now()}`,
      registration: vehicleValues.registration.toUpperCase(),
      model: vehicleValues.model,
      capacity: Number(vehicleValues.capacity),
      driverName: vehicleValues.driverName,
      driverPhone: vehicleValues.driverPhone,
      insuranceExpiry: vehicleValues.insuranceExpiry,
      status: vehicleValues.status,
    });
    setVehicleOpen(false);
    setVehicleValues({ registration: "", model: "", capacity: "40", driverName: "", driverPhone: "", insuranceExpiry: toISODate(new Date(Date.now() + 180 * 86400000)), status: "Active" });
  }

  /* Family / student view */
  if (!isManager && !isTeacher) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow={user.role === "parent" ? "Parent portal" : "Student portal"}
          title="School transport"
          description={`Bus route, stops and driver details${linkedStudent ? ` for ${linkedStudent.firstName}` : ""}.`}
          actions={<Badge tone={myRoute?.status === "Active" ? "success" : "warning"} className="h-9 px-3">{myRoute?.status === "Active" ? "Active service" : myRoute ? "Service paused" : "Not enrolled"}</Badge>}
        />
        {!myRoute ? (
          <Card>
            <EmptyState
              icon={Bus}
              title="No transport route assigned"
              description="Your family has not opted into school transport. Contact the transport office to add a route."
              action={<Button variant="secondary" leftIcon={<Phone size={14} />} onClick={() => showToast("Transport office: +1 (415) 555-0100", "info")}>Contact transport office</Button>}
            />
          </Card>
        ) : (
          <>
            <Card className="relative overflow-hidden bg-[#0B1B3A] p-5 text-white sm:p-6">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.22),transparent_50%)]" />
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-sky-300">Digital bus pass</p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">{myRoute.name}</h2>
                  <p className="mt-1 text-[11px] text-slate-300">{data.settings.currentSession} · {myRoute.stops.length} stops · {myRoute.capacity} seats</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone="dark" className="border border-white/10"><UserRound size={10} /> {linkedStudent?.firstName} {linkedStudent?.lastName}</Badge>
                    <Badge tone="dark" className="border border-white/10">{linkedStudent?.admissionNo}</Badge>
                    <Badge tone="dark" className="border border-white/10 text-emerald-300">{myRoute.status}</Badge>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-right backdrop-blur">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400">Monthly fee</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">{formatCurrency(myRoute.monthlyFee)}</p>
                  <p className="text-[9px] text-slate-400">Billed quarterly</p>
                </div>
              </div>
            </Card>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
              <Card>
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <SectionHeading title="Route & stops" description={data.routes.find((entry) => entry.id === myRoute.id)?.stops.length + " stops on this route"} />
                  <Badge tone="sky"><Navigation size={10} /> Morning pickup</Badge>
                </div>
                <div className="px-5 py-5">
                  <div className="relative ml-1 space-y-0">
                    {myRoute.stops.map((stop, index) => {
                      const last = index === myRoute.stops.length - 1;
                      return (
                        <div key={`${stop.name}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                          {!last && <span className="absolute left-[7px] top-4 h-full w-px bg-slate-200" />}
                          <span className={cn("relative z-10 mt-0.5 flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border-2", last ? "border-emerald-500 bg-emerald-500" : "border-sky-400 bg-white")}>
                            {!last && <span className="h-1 w-1 rounded-full bg-sky-400" />}
                          </span>
                          <div className="flex flex-1 items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-bold text-slate-700">{stop.name}</p>
                              <p className="text-[9px] text-slate-400">{last ? "Arrival at school" : "Pick-up point"}</p>
                            </div>
                            <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[9.5px] font-bold text-slate-600">{stop.time}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
              <div className="space-y-4">
                <Card className="p-5">
                  <SectionHeading title="Driver & vehicle" description="Your usual bus and driver" />
                  <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <Avatar name={myRoute.driverName} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-slate-700">{myRoute.driverName}</p>
                      <p className="text-[9px] text-slate-400">Route driver · Verified</p>
                    </div>
                    <button type="button" onClick={() => showToast(`Calling ${myRoute.driverName} (demo)`, "info")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-emerald-50" aria-label="Call driver">
                      <Phone size={13} />
                    </button>
                  </div>
                  <div className="mt-2 space-y-1.5 text-[9.5px] text-slate-500">
                    <p className="flex items-center justify-between"><span>Vehicle</span><span className="font-semibold text-slate-700">{data.vehicles.find((entry) => entry.id === myRoute.vehicleId)?.registration ?? "—"}</span></p>
                    <p className="flex items-center justify-between"><span>Model</span><span className="font-semibold text-slate-700">{data.vehicles.find((entry) => entry.id === myRoute.vehicleId)?.model ?? "—"}</span></p>
                    <p className="flex items-center justify-between"><span>Driver phone</span><span className="font-semibold text-slate-700">{myRoute.driverPhone}</span></p>
                  </div>
                </Card>
                <Card className="p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700"><ShieldCheck size={12} className="text-emerald-500" /> Safety first</p>
                  <p className="mt-1 text-[9px] leading-relaxed text-slate-400">All buses carry GPS tracking, a first-aid kit and a trained attendant. Please be at your stop five minutes early.</p>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Transport"
        description={isManager ? "Routes, fleet and student assignments — with capacity and safety at a glance." : "A read-only view of school routes, fleet and student transport."}
        actions={
          isManager ? (
            <>
              <Button variant="secondary" leftIcon={<Bus size={15} />} onClick={() => setVehicleOpen(true)}>Add vehicle</Button>
              <Button leftIcon={<Plus size={15} />} onClick={() => setRouteOpen(true)}>Add route</Button>
            </>
          ) : (
            <Badge tone="sky" className="h-9 px-3">{activeRoutes.length} active routes</Badge>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Route size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">{activeRoutes.length} active</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{data.routes.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Bus routes</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Users size={17} /></span>
            <span className="text-[9px] font-bold text-violet-600">{percentage(totalRiders, data.students.length)}% of school</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{totalRiders}</p>
          <p className="mt-1 text-[10px] text-slate-400">Students on transport</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Bus size={17} /></span>
            <span className="text-[9px] font-bold text-emerald-600">{activeVehicles.length} in service</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{data.vehicles.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Fleet vehicles</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CircleDollarSign size={17} /></span>
            <span className="text-[9px] font-bold text-amber-600">Monthly</span>
          </div>
          <p className="mt-3 font-display text-xl font-extrabold leading-none text-ink">{formatCurrency(monthlyRevenue, true)}</p>
          <p className="mt-1 text-[10px] text-slate-400">Transport revenue</p>
        </Card>
      </div>

      <Tabs
        items={[
          { id: "routes", label: "Routes", icon: <Route size={14} />, count: data.routes.length },
          { id: "fleet", label: "Fleet", icon: <Bus size={14} />, count: data.vehicles.length },
          ...(isManager ? [{ id: "assignments", label: "Assignments", icon: <Users size={14} />, count: totalRiders }] : []),
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "routes" && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search route or driver…" className="w-full sm:max-w-[280px]" />
            <Select value={routeFilter} onChange={(event) => setRouteFilter(event.target.value)} className="h-10 w-auto min-w-[130px] text-[11px]">
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
            </Select>
            <p className="text-[10px] text-slate-400 sm:ml-auto">{routes.length} routes</p>
          </div>
          {routes.length === 0 ? (
            <Card><EmptyState icon={SearchX} title="No routes match" description="Try another status or clear the search." /></Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {routes.map((route) => {
                const vehicle = data.vehicles.find((entry) => entry.id === route.vehicleId);
                const assigned = data.students.filter((student) => student.transportRouteId === route.id);
                const occupancy = percentage(assigned.length, route.capacity);
                return (
                  <Card key={route.id} className="overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                      <div className="flex items-start gap-3">
                        <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", route.status === "Active" ? "bg-sky-50 text-sky-600" : "bg-slate-100 text-slate-400")}><Bus size={18} /></span>
                        <div>
                          <h3 className="text-[12px] font-bold text-slate-800">{route.name}</h3>
                          <p className="mt-0.5 text-[9px] text-slate-400">{vehicle ? `${vehicle.registration} · ${vehicle.model.split("·")[0].trim()}` : "Vehicle not assigned"}</p>
                        </div>
                      </div>
                      <Badge tone={route.status === "Active" ? "success" : "warning"} dot>{route.status}</Badge>
                    </div>
                    <div className="grid gap-3 p-4 sm:grid-cols-[1fr_150px]">
                      <div className="space-y-1.5">
                        {route.stops.map((stop, index) => (
                          <div key={`${route.id}-${stop.name}`} className="flex items-center gap-2">
                            <span className={cn("h-1.5 w-1.5 rounded-full", index === route.stops.length - 1 ? "bg-emerald-500" : "bg-sky-400")} />
                            <p className="min-w-0 flex-1 truncate text-[10px] text-slate-500">{stop.name}</p>
                            <span className="text-[9px] font-semibold text-slate-400">{stop.time}</span>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-400">Driver</p>
                        <p className="mt-0.5 text-[10px] font-bold text-slate-700">{route.driverName}</p>
                        <p className="text-[8.5px] text-slate-400">{route.driverPhone}</p>
                        <div className="mt-2 border-t border-slate-200 pt-2">
                          <p className="text-[8px] text-slate-400">Monthly fee</p>
                          <p className="text-[12px] font-extrabold text-ink">{formatCurrency(route.monthlyFee)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
                      <div className="flex flex-1 items-center gap-2">
                        <Progress value={occupancy} size="sm" barClassName={occupancy >= 90 ? "bg-amber-400" : "bg-sky-500"} className="max-w-[120px]" />
                        <p className="text-[9px] text-slate-400"><span className="font-bold text-slate-600">{assigned.length}</span> / {route.capacity} seats</p>
                      </div>
                      {isManager && (
                        <button type="button" onClick={() => setTab("assignments")} className="flex items-center gap-1 text-[9px] font-bold text-sky-600 hover:text-sky-700">
                          Manage roster
                        </button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <SectionHeading title="Safety & compliance" description="Checks the transport office keeps on file" />
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  { label: "Driver background checks", value: "Up to date", tone: "success" as const, icon: ShieldCheck },
                  { label: "Vehicle insurance", value: `${data.vehicles.filter((entry) => entry.insuranceExpiry > toISODate(new Date())).length}/${data.vehicles.length} current`, tone: "success" as const, icon: CalendarClock },
                  { label: "GPS tracking", value: "All active buses", tone: "success" as const, icon: Navigation },
                  { label: "Maintenance due", value: data.vehicles.filter((entry) => entry.status === "Maintenance").length ? "1 vehicle in workshop" : "None", tone: data.vehicles.some((entry) => entry.status === "Maintenance") ? "warning" as const : "success" as const, icon: Wrench },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                      <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", item.tone === "success" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600")}><Icon size={14} /></span>
                      <div>
                        <p className="text-[10px] font-semibold text-slate-700">{item.label}</p>
                        <p className="text-[8.5px] text-slate-400">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="p-5">
              <SectionHeading title="Route capacity" description="Riders against seats" />
              <div className="mt-3 space-y-3">
                {data.routes.map((route) => {
                  const count = data.students.filter((student) => student.transportRouteId === route.id).length;
                  const fill = percentage(count, route.capacity);
                  return (
                    <div key={route.id}>
                      <div className="mb-1 flex items-center justify-between text-[9px]">
                        <span className="truncate text-slate-500">{route.name}</span>
                        <span className="font-bold text-slate-600">{fill}%</span>
                      </div>
                      <Progress value={fill} size="sm" barClassName={fill >= 90 ? "bg-amber-400" : "bg-sky-500"} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === "fleet" && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <SectionHeading title="Vehicle register" description="Registration, drivers and compliance dates" />
            {isManager && <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setVehicleOpen(true)}>Add vehicle</Button>}
          </div>
          <DataTable columns={vehicleColumns} rows={data.vehicles} rowKey={(vehicle) => vehicle.id} emptyTitle="No vehicles in the fleet" emptyDescription="Add a vehicle to get started." />
        </Card>
      )}

      {tab === "assignments" && isManager && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput value={search} onChange={setSearch} placeholder="Search student or admission ID…" className="w-full sm:max-w-[300px]" />
              <Select value={routeFilter} onChange={(event) => setRouteFilter(event.target.value)} className="h-9 w-auto min-w-[150px] text-[11px]">
                <option value="all">All routes</option>
                {data.routes.map((route) => <option key={route.id} value={route.id}>{route.name}</option>)}
              </Select>
            </div>
            <p className="text-[10px] text-slate-400">{riders.length} students · {totalRiders} riding</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {["Student", "Class", "Route", "Pick-up stop", "Monthly fee", ""].map((header) => (
                    <th key={header} className={cn("px-5 py-3 text-[9px] font-bold uppercase tracking-[0.09em] text-slate-400", header === "" && "text-right")}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {riders.slice(0, 60).map((student) => {
                  const route = data.routes.find((entry) => entry.id === student.transportRouteId);
                  return (
                    <tr key={student.id} className="transition hover:bg-sky-50/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                          <div>
                            <p className="text-[11px] font-bold text-slate-700">{student.firstName} {student.lastName}</p>
                            <p className="text-[9px] text-slate-400">{student.admissionNo}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[10.5px] text-slate-500">{data.classes.find((entry) => entry.id === student.classId)?.name} {data.classes.find((entry) => entry.id === student.classId)?.section}</td>
                      <td className="px-5 py-3">
                        {route ? <Badge tone="sky">{route.name}</Badge> : <span className="text-[10px] text-slate-400">Not assigned</span>}
                      </td>
                      <td className="px-5 py-3 text-[10.5px] text-slate-500">{route?.stops[0]?.name ?? "—"} <span className="text-slate-300">·</span> {route?.stops[0]?.time ?? ""}</td>
                      <td className="px-5 py-3 text-[10.5px] font-semibold text-slate-600">{route ? formatCurrency(route.monthlyFee) : "—"}</td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant="secondary" onClick={() => { setAssignStudent(student); setAssignRouteId(student.transportRouteId ?? ""); }}>Change</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {riders.length === 0 && <EmptyState icon={Users} title="No students found" description="Try another route or search." />}
        </Card>
      )}

      {/* Assign modal */}
      <Modal
        open={!!assignStudent}
        onClose={() => setAssignStudent(null)}
        size="md"
        title="Assign school transport"
        description={assignStudent ? `${assignStudent.firstName} ${assignStudent.lastName} · ${data.classes.find((entry) => entry.id === assignStudent.classId)?.name} ${data.classes.find((entry) => entry.id === assignStudent.classId)?.section}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignStudent(null)}>Cancel</Button>
            <Button
              leftIcon={<CheckCircle2 size={14} />}
              onClick={() => {
                if (!assignStudent) return;
                assignTransport(assignStudent.id, assignRouteId || undefined);
                setAssignStudent(null);
              }}
            >
              Save assignment
            </Button>
          </>
        }
      >
        {assignStudent && (
          <div className="space-y-3">
            <Field label="Transport route">
              <Select value={assignRouteId} onChange={(event) => setAssignRouteId(event.target.value)}>
                <option value="">No transport</option>
                {data.routes.map((route) => {
                  const count = data.students.filter((student) => student.transportRouteId === route.id).length;
                  return <option key={route.id} value={route.id} disabled={count >= route.capacity && route.id !== assignRouteId}>{route.name} · {formatCurrency(route.monthlyFee)}/mo · {count}/{route.capacity} seats</option>;
                })}
              </Select>
            </Field>
            {assignRouteId && (() => {
              const route = data.routes.find((entry) => entry.id === assignRouteId);
              if (!route) return null;
              return (
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">Route summary</p>
                  <div className="mt-2 space-y-1 text-[9.5px] text-slate-500">
                    <p className="flex justify-between"><span>Driver</span><span className="font-semibold text-slate-700">{route.driverName}</span></p>
                    <p className="flex justify-between"><span>First pick-up</span><span className="font-semibold text-slate-700">{route.stops[0]?.name} · {route.stops[0]?.time}</span></p>
                    <p className="flex justify-between"><span>Arrival</span><span className="font-semibold text-slate-700">{route.stops[route.stops.length - 1]?.time}</span></p>
                    <p className="flex justify-between"><span>Monthly fee</span><span className="font-semibold text-slate-700">{formatCurrency(route.monthlyFee)}</span></p>
                  </div>
                </div>
              );
            })()}
            <p className="flex items-start gap-1.5 text-[9px] leading-relaxed text-slate-400"><ShieldCheck size={11} className="mt-0.5 shrink-0 text-emerald-500" /> Transport fees are added to the next quarterly invoice. Changes apply immediately.</p>
          </div>
        )}
      </Modal>

      {/* Add route */}
      <Modal
        open={routeOpen}
        onClose={() => setRouteOpen(false)}
        size="lg"
        title="Add a transport route"
        description="Create a route, assign a vehicle and publish the stop timetable."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRouteOpen(false)}>Cancel</Button>
            <Button type="submit" form="route-form" leftIcon={<Route size={15} />}>Create route</Button>
          </>
        }
      >
        <form id="route-form" onSubmit={submitRoute} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Route name" required error={routeErrors.name} className="sm:col-span-2">
              <Input value={routeValues.name} onChange={(event) => setRouteValues((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Southside Express" invalid={!!routeErrors.name} />
            </Field>
            <Field label="Vehicle" hint="Optional">
              <Select value={routeValues.vehicleId} onChange={(event) => setRouteValues((current) => ({ ...current, vehicleId: event.target.value }))}>
                <option value="">Assign later</option>
                {data.vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.registration} · {vehicle.model}</option>)}
              </Select>
            </Field>
            <Field label="Capacity" required error={routeErrors.capacity}>
              <Input type="number" min={1} value={routeValues.capacity} onChange={(event) => setRouteValues((current) => ({ ...current, capacity: event.target.value }))} invalid={!!routeErrors.capacity} />
            </Field>
            <Field label="Driver name" required error={routeErrors.driverName}>
              <Input value={routeValues.driverName} onChange={(event) => setRouteValues((current) => ({ ...current, driverName: event.target.value }))} placeholder="Full name" invalid={!!routeErrors.driverName} />
            </Field>
            <Field label="Driver phone">
              <Input value={routeValues.driverPhone} onChange={(event) => setRouteValues((current) => ({ ...current, driverPhone: event.target.value }))} placeholder="+1 (415) 555-0100" />
            </Field>
            <Field label="Monthly fee (USD)">
              <Input type="number" min={0} value={routeValues.monthlyFee} onChange={(event) => setRouteValues((current) => ({ ...current, monthlyFee: event.target.value }))} />
            </Field>
          </div>
          <Field label="Stops" required error={routeErrors.stops} hint="One stop per line as Name|Time">
            <Textarea rows={4} value={routeValues.stops} onChange={(event) => setRouteValues((current) => ({ ...current, stops: event.target.value }))} invalid={!!routeErrors.stops} />
          </Field>
          <p className="text-[9px] text-slate-400">Example: <span className="font-mono text-slate-500">North Hills Gate|07:05</span></p>
        </form>
      </Modal>

      {/* Add vehicle */}
      <Modal
        open={vehicleOpen}
        onClose={() => setVehicleOpen(false)}
        size="lg"
        title="Add a vehicle"
        description="Register a bus or van with its driver and compliance details."
        footer={
          <>
            <Button variant="secondary" onClick={() => setVehicleOpen(false)}>Cancel</Button>
            <Button type="submit" form="vehicle-form" leftIcon={<Bus size={15} />}>Add vehicle</Button>
          </>
        }
      >
        <form id="vehicle-form" onSubmit={submitVehicle} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Registration" required error={vehicleErrors.registration}>
              <Input value={vehicleValues.registration} onChange={(event) => setVehicleValues((current) => ({ ...current, registration: event.target.value }))} placeholder="e.g. BFIS-05" invalid={!!vehicleErrors.registration} />
            </Field>
            <Field label="Model" required error={vehicleErrors.model}>
              <Input value={vehicleValues.model} onChange={(event) => setVehicleValues((current) => ({ ...current, model: event.target.value }))} placeholder="e.g. Blue Bird Vision · 2024" invalid={!!vehicleErrors.model} />
            </Field>
            <Field label="Capacity" required error={vehicleErrors.capacity}>
              <Input type="number" min={1} value={vehicleValues.capacity} onChange={(event) => setVehicleValues((current) => ({ ...current, capacity: event.target.value }))} invalid={!!vehicleErrors.capacity} />
            </Field>
            <Field label="Insurance expiry" required>
              <Input type="date" value={vehicleValues.insuranceExpiry} onChange={(event) => setVehicleValues((current) => ({ ...current, insuranceExpiry: event.target.value }))} />
            </Field>
            <Field label="Driver name" required error={vehicleErrors.driverName}>
              <Input value={vehicleValues.driverName} onChange={(event) => setVehicleValues((current) => ({ ...current, driverName: event.target.value }))} placeholder="Full name" invalid={!!vehicleErrors.driverName} />
            </Field>
            <Field label="Driver phone">
              <Input value={vehicleValues.driverPhone} onChange={(event) => setVehicleValues((current) => ({ ...current, driverPhone: event.target.value }))} placeholder="+1 (415) 555-0100" />
            </Field>
            <Field label="Status" className="sm:col-span-2">
              <Select value={vehicleValues.status} onChange={(event) => setVehicleValues((current) => ({ ...current, status: event.target.value as Vehicle["status"] }))}>
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
              </Select>
            </Field>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3">
            <Fuel size={13} className="mt-0.5 shrink-0 text-sky-600" />
            <p className="text-[9px] leading-relaxed text-sky-800/70">Vehicles marked for maintenance remain visible but cannot be assigned new routes until they return to service.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
