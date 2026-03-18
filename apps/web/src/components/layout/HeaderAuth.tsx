"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function HeaderAuth() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/dev");
    router.refresh();
  };

  return (
    <div className="flex items-center gap-4">
      <Link
        href="/auth/dev"
        className="text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        Switch user
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        Logout
      </button>
    </div>
  );
}
