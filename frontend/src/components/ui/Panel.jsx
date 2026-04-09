export function Panel({ className = '', children }) {
  return (
    <section className={`rounded-[28px] border border-slate-200/80 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_54px_rgba(15,23,42,0.09)] ${className}`}>
      {children}
    </section>
  );
}
