export function IconButton({ className = '', size = 'md', tone = 'neutral', ...props }) {
  const sizeClass =
    size === 'sm' ? 'h-9 w-9' :
    size === 'lg' ? 'h-12 w-12' :
    'h-10 w-10';

  const toneClass =
    tone === 'primary' ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white hover:shadow-md' :
    tone === 'danger' ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' :
    'bg-slate-100 text-slate-700 hover:bg-slate-200';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-2xl transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${sizeClass} ${toneClass} ${className}`}
    />
  );
}
