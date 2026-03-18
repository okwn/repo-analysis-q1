import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DevLoginForm } from "./DevLoginForm";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function getDevUsers() {
  try {
    const res = await fetch(`${API_URL}/auth/dev-user`);
    const data = await res.json();
    const arr = Array.isArray(data) ? data : data ? [data] : [];
    return arr as Array<{ id: string; email: string; name: string | null }>;
  } catch {
    return [];
  }
}

export default async function DevLoginPage() {
  const users = await getDevUsers();
  if (users.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-center">
          <h2 className="text-lg font-semibold text-rose-800">Dev login unavailable</h2>
          <p className="mt-2 text-sm text-rose-700">
            Set DEV_ALLOW_DEV_USER=true on the API and run the seed to create a user.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Dev login</h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign in as a development user (no real auth)
        </p>
        <div className="mt-6 space-y-2">
          {users.map((user) => (
            <DevLoginForm key={user.id} user={user} />
          ))}
        </div>
      </div>
    </div>
  );
}
