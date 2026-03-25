export function Panel({ className = '', children }) {
  return <section className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${className}`}>{children}</section>;
}
