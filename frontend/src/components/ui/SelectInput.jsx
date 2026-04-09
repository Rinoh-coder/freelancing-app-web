export function SelectInput({ className = '', ...props }) {
  return (
    <select
      {...props}
      className={`w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] outline-none transition duration-200 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100/80 ${className}`}
    />
  );
}
