import Link from "next/link";
import { getRoleLabel } from "@/lib/rbac";

// Short, role-specific marks make the six staff identities distinct even when
// their display names share the same first letter.
const ROLE_MARKS = Object.freeze({
  STORE_OWNER: "OW",
  ADMIN: "AD",
  SALES_MANAGER: "SM",
  SALES_STAFF: "SA",
  INVENTORY_MANAGER: "IN",
  CUSTOMER_SERVICE: "CS",
});

function getNameMark(name) {
  const parts = String(name ?? "").trim().split(/\\s+/).filter(Boolean);
  if (!parts.length) return "AC";

  const initials = parts.length > 1
    ? parts.slice(0, 2).map((part) => Array.from(part)[0])
    : Array.from(parts[0]).slice(0, 2);

  return initials.join("").toLocaleUpperCase("en-US") || "AC";
}

export default function AccountAvatar({ user }) {
  if (!user) {
    return (
      <Link
        href="/account"
        aria-label="Sign in or view your account"
        title="Your account"
        className="group inline-flex size-11 items-center justify-center rounded-2xl border border-line bg-white/55 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.04)] transition duration-200 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-offset-4"
      >
        <svg viewBox="0 0 24 24" className="size-[19px] transition-transform duration-200 group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.35" />
          <path d="M5.2 19.4c.8-3.15 3.15-4.8 6.8-4.8s6 1.65 6.8 4.8" />
        </svg>
      </Link>
    );
  }

  const roleLabel = getRoleLabel(user.role);
  const mark = ROLE_MARKS[user.role] ?? getNameMark(user.name);

  return (
    <Link
      href="/account"
      aria-label={`Signed in as ${user.name}, ${roleLabel}. Open your account`}
      title={`${user.name} · ${roleLabel}`}
      className="group inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line bg-white/70 py-1 ps-1 pe-1.5 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.04)] transition duration-200 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-offset-4 sm:pe-3"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-[11px] font-semibold tracking-[0.06em] text-ink ring-1 ring-inset ring-line"
      >
        {mark}
      </span>
      <span className="hidden min-w-0 flex-col items-start pe-1 text-start sm:flex">
        <span className="max-w-28 truncate text-xs font-semibold leading-4">{user.name}</span>
        <span className="max-w-28 truncate text-[10px] leading-3 text-muted transition-colors duration-200 group-hover:text-paper/75">{roleLabel}</span>
      </span>
    </Link>
  );
}
