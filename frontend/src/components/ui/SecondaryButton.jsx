export function SecondaryButton({ className = '', ...props }) {
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:border-blue-200 hover:bg-blue-50/50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60 ${className}`} />;
}
