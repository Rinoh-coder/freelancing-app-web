//SecondaryButton.jsx
export function SecondaryButton({ className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      {...props}
      className={`ui-focus inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur transition duration-200 hover:bg-white hover:shadow-[0_10px_26px_rgba(15,23,42,0.08)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    />
  );
}
