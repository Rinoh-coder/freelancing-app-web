export function Panel({ className = '', children }) {
  return (
    <section className={`rounded-[28px] border border-slate-200/80 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)] transition-shadow duration-200 hover:shadow-[0_20px_50px_rgba(15,23,42,0.08)] ${className}`}>
      {children}
    </section>
  );
}
