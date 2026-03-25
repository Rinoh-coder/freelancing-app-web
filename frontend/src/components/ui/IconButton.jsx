export function IconButton({ className = '', size = 'md', tone = 'neutral', ...props }) {
  const sizeClass =
    size === 'sm' ? 'h-9 w-9' :
    size === 'lg' ? 'h-12 w-12' :
    'h-10 w-10';

  const toneClass =
    tone === 'primary' ? 'bg-blue-600 text-white hover:bg-blue-700' :
    tone === 'danger' ? 'bg-red-50 text-red-600 hover:bg-red-100' :
    'bg-slate-100 text-slate-700 hover:bg-slate-200';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-60 ${sizeClass} ${toneClass} ${className}`}
    />
  );
}
