export function SecondaryButton({ className = '', ...props }) {
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 ${className}`} />;
}
