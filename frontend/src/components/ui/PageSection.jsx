export function PageSection({ title, eyebrow, description, actions, children }) {
  return (
    <section className="grid gap-4">
      <div className="ui-surface flex flex-col gap-3 px-5 py-5 sm:px-6 sm:py-6 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1 space-y-2">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-600">{eyebrow}</p>
          ) : null}
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">{title}</h2>
          {description ? (
            <p className="max-w-3xl text-sm leading-relaxed text-slate-700">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
