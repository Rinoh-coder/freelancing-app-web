export function Panel({ className = '', children }) {
  return (
    <section className={`ui-surface transition duration-200 hover:-translate-y-px ${className}`}>
      {children}
    </section>
  );
}
