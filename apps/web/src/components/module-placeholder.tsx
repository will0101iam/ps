import { SaasShell, type NavKey } from "./saas-shell";

export function ModulePlaceholder({
  active,
  title,
  description,
  nextSteps,
}: {
  active: NavKey;
  title: string;
  description: string;
  nextSteps: string[];
}) {
  return (
    <SaasShell active={active} title={title} status="[READY]">
      <div className="grid gap-6 p-6">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
            module
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-[var(--text-display)]">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
            {description}
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="font-mono text-xs uppercase text-[var(--text-secondary)]">
            下一步
          </p>
          <div className="mt-4 grid gap-3">
            {nextSteps.map((step, index) => (
              <div
                key={step}
                className="rounded-xl border border-[var(--border)] bg-[var(--black)] px-4 py-3 text-sm text-[var(--text-secondary)]"
              >
                <span className="mr-3 font-mono text-xs text-[var(--text-display)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {step}
              </div>
            ))}
          </div>
        </section>
      </div>
    </SaasShell>
  );
}
