export function PrimaryButton({ className = '', ...props }) {
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 ${className}`} />;
}
