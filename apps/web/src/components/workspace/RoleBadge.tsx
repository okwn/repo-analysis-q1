interface RoleBadgeProps {
  role: string;
}

const ROLE_STYLES: Record<string, string> = {
  OWNER: "bg-amber-100 text-amber-800",
  ADMIN: "bg-sky-100 text-sky-800",
  MEMBER: "bg-slate-100 text-slate-700",
  VIEWER: "bg-slate-50 text-slate-500",
};

export function RoleBadge({ role }: RoleBadgeProps) {
  const style = ROLE_STYLES[role] ?? "bg-slate-100 text-slate-600";
  const label = role.charAt(0) + role.slice(1).toLowerCase();

  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
