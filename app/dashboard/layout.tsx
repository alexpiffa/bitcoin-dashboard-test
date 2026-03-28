import { CurrencyProvider } from "@/components/dashboard/currency-context";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CurrencyProvider>
      <DashboardShell>{children}</DashboardShell>
    </CurrencyProvider>
  );
}
