import Link from "next/link";

export function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          Repository intelligence for engineering teams
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Repq1 analyzes your GitHub repositories for README quality, structure,
          and technical debt. Get actionable reports that help teams ship with
          confidence.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800"
          >
            Open dashboard
          </Link>
          <Link
            href="/auth/dev"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Dev login
          </Link>
        </div>
      </div>
    </section>
  );
}
