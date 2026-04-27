export function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`ui-focus w-full resize-y rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-300 focus:bg-white ${props.className || ''}`}
    />
  );
}
