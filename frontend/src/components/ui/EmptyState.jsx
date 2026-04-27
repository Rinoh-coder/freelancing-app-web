export function EmptyState({ title, text }) {
  return (
    <div className="ui-surface border-dashed p-5 text-sm text-slate-700">
      <p className="font-semibold text-slate-950">{title}</p>
      <p className="mt-2 leading-6">{text}</p>
    </div>
  );
}
