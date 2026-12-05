"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/ui/logo";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07142B]">
      <div className="flex flex-col items-center">
        <BrandMark className="h-12 w-12 animate-pulse" />
        <p className="mt-4 text-xs text-slate-400">Opening your workspace…</p>
      </div>
    </div>
  );
}
