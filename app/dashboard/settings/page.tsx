export default function SettingsPage() {
  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Settings
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
          Account and app preferences.
        </p>
      </header>
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <p className="text-[15px] text-[var(--muted-foreground)]">
          Settings will live here.
        </p>
      </section>
    </div>
  );
}
