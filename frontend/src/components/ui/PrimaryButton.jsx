// PrimaryButton.jsx
export function PrimaryButton({ className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      {...props}
      className={`ui-focus inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(15,23,42,0.12)] transition duration-200 hover:bg-slate-800 hover:shadow-[0_14px_32px_rgba(15,23,42,0.16)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    />
  );
}
