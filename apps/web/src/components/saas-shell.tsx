"use client";

import Link from "next/link";

export type NavKey = "dashboard" | "students" | "generation" | "works" | "usage" | "settings";

const navItems: Array<{ key: NavKey; label: string; href: string }> = [
  { key: "dashboard", label: "总览", href: "/" },
  { key: "students", label: "学生档案", href: "/students" },
  { key: "generation", label: "文书生成", href: "/generation" },
  { key: "works", label: "学生作品", href: "/works" },
  { key: "usage", label: "用量", href: "/usage" },
  { key: "settings", label: "设置", href: "/settings" },
];

export function ShellButton({
  children,
  onClick,
  disabled,
  variant = "primary",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) {
  const variants = {
    primary:
      "border-transparent bg-[var(--text-display)] text-[var(--black)] hover:opacity-80",
    secondary:
      "border-[var(--border-visible)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--text-display)]",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-10 rounded-lg border px-4 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]}`}
    >
      {children}
    </button>
  );
}

export function SaasShell({
  active,
  title,
  status,
  actions,
  children,
}: {
  active: NavKey;
  title: string;
  status?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[var(--black)] text-[var(--text-primary)]">
      <div className="grid min-h-screen lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5">
          <Link href="/" className="flex items-center gap-3 px-2">
            <span className="h-3 w-3 rounded-sm bg-[var(--accent)]" />
            <span className="font-mono text-sm font-semibold uppercase text-[var(--text-display)]">
              EssayOS
            </span>
          </Link>

          <nav aria-label="主导航" className="mt-8 grid gap-1">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm transition hover:bg-[var(--surface-raised)] ${
                  item.key === active
                    ? "bg-[var(--text-display)] text-[var(--black)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <section className="min-w-0">
          <header className="flex min-h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6">
            <div>
              <h1 className="text-xl font-semibold text-[var(--text-display)]">
                {title}
              </h1>
              {status ? (
                <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                  {status}
                </p>
              ) : null}
            </div>
            {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
          </header>
          {children}
        </section>
      </div>
    </main>
  );
}
