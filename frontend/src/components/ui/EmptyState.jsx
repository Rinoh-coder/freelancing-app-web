export function EmptyState({ title, text }) {
  return (
    <div className="rounded-[24px] border border-dashed border-slate-300 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-5 text-sm text-slate-600 shadow-[0_12px_28px_rgba(15,23,42,0.03)]">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-2 leading-6">{text}</p>
    </div>
  );
}
