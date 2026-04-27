export function SelectInput({ className = '', ...props }) {
  return (
    <select
      {...props}
      className={`ui-focus w-full rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur transition duration-200 hover:border-slate-300 focus:border-slate-300 focus:bg-white ${className}`}
    />
  );
}
