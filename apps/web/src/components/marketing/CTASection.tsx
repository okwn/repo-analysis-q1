import Link from "next/link";

export function CTASection() {
  return (
    <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Ready to improve your repos?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-slate-600">
          Connect your GitHub, run an analysis, and get actionable insights in
          minutes.
        </p>
        <div className="mt-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800"
          >
            Open dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
