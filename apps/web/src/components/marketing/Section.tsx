interface SectionProps {
  children: React.ReactNode;
  className?: string;
  /** Alternate background for visual rhythm */
  alt?: boolean;
}

export function Section({ children, className = "", alt = false }: SectionProps) {
  return (
    <section
      className={`py-16 sm:py-20 ${alt ? "bg-white" : "bg-slate-50"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
