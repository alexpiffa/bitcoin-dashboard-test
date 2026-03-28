import Link from "next/link";
import { CurrencyToggle } from "@/components/dashboard/currency-toggle";
import { APP_NAME } from "@/lib/constants";
import type { NavItem } from "@/types";

const navItems: NavItem[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "Settings", href: "/dashboard/settings" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="shrink-0 border-b border-[var(--border)]">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Link
            href="/dashboard"
            className="text-[13px] font-medium tracking-tight text-[var(--foreground)]"
          >
            {APP_NAME}
          </Link>
          <div className="flex items-center gap-3">
            <CurrencyToggle />
            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-1.5 text-[13px] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">{children}</main>
    </div>
  );
}
