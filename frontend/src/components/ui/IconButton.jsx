export function IconButton({ className = '', size = 'md', tone = 'neutral', type = 'button', ...props }) {
  const sizeClass =
    size === 'sm' ? 'h-9 w-9' :
    size === 'lg' ? 'h-12 w-12' :
    'h-10 w-10';

  const toneClass =
    tone === 'primary' ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-[0_10px_26px_rgba(15,23,42,0.14)]' :
    tone === 'danger' ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' :
    'bg-white/70 text-slate-700 ring-1 ring-slate-200/70 hover:bg-white';

  return (
    <button
      type={type}
      {...props}
      className={`ui-focus inline-flex items-center justify-center rounded-xl backdrop-blur transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${sizeClass} ${toneClass} ${className}`}
    />
  );
}
