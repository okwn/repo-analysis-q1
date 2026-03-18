"use client";

import { useRouter } from "next/navigation";

interface Props {
  user: { id: string; email: string; name: string | null };
}

export function DevLoginForm({ user }: Props) {
  const router = useRouter();

  const handleLogin = async () => {
    await fetch("/api/auth/dev-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleLogin}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"
      >
        Sign in as {user.email}
      </button>
    </div>
  );
}
