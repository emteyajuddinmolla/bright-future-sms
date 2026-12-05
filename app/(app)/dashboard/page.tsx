"use client";

import { useDemo } from "@/lib/store";
import { AdminDashboard } from "@/components/modules/admin-dashboard";
import { ParentDashboard, StudentDashboard, TeacherDashboard } from "@/components/modules/role-dashboards";
import { Skeleton } from "@/components/ui/primitives";

export default function DashboardPage() {
  const { user, ready } = useDemo();

  if (!ready || !user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-72" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (user.role === "teacher") return <TeacherDashboard />;
  if (user.role === "student") return <StudentDashboard />;
  if (user.role === "parent") return <ParentDashboard />;
  return <AdminDashboard />;
}
