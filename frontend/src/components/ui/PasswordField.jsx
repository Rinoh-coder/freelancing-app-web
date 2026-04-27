import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from './icons.jsx';

export function PasswordField({ className = '', inputClassName = '', ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`ui-focus w-full rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 pr-12 text-sm text-slate-900 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur transition placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-300 focus:bg-white ${inputClassName}`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        title={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        className="ui-focus absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-600 shadow-[0_10px_26px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70 backdrop-blur transition hover:bg-white"
      >
        {visible ? <EyeOffIcon className="h-4.5 w-4.5" /> : <EyeIcon className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
}
