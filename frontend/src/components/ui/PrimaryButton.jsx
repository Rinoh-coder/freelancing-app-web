export function PrimaryButton({ className = '', ...props }) {
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(79,70,229,0.18)] transition duration-200 hover:shadow-[0_14px_30px_rgba(249,115,22,0.12)] hover:saturate-110 disabled:cursor-not-allowed disabled:opacity-60 ${className}`} />;
}
