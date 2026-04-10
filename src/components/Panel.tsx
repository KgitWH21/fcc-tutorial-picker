import type { PropsWithChildren, ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  contentClassName?: string;
}

export function Panel({
  title,
  description,
  actions,
  children,
  contentClassName = "",
}: PropsWithChildren<PanelProps>) {
  return (
    <section className="rounded-3xl border border-white/70 bg-white/90 shadow-sm backdrop-blur">
      <header className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          {description ? <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </header>
      <div className={`px-5 py-5 ${contentClassName}`}>{children}</div>
    </section>
  );
}
