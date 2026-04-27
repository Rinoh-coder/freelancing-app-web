import { TextInput } from '../../components/ui/TextInput.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { PasswordField } from '../../components/ui/PasswordField.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';

export function AuthForms({ mode, form, setForm, submitAuth, api, error, setPublicView }) {
  const isLogin = mode === 'login';

  return (
    <div className="grid gap-6">
      <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Accès</p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-slate-900 sm:text-[2.4rem]">{isLogin ? 'Connexion' : 'Inscription'}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {isLogin
            ? 'Chaque adresse email correspond a un seul type de compte. Choisissez bien Client ou Freelance avant de vous connecter.'
            : 'Un compte ne peut pas etre a la fois client et freelance : choisissez le profil qui correspond a votre usage principal.'}
        </p>
      </div>

      <form className="grid gap-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.05)]" onSubmit={(event) => { event.preventDefault(); submitAuth(isLogin ? api.login : api.register, form); }}>
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="account-type">Type de compte</label>
          <SelectInput
            id="account-type"
            value={form.accountType}
            onChange={(event) => setForm({ ...form, accountType: event.target.value })}
          >
            {isLogin ? (
              <>
                <option value="client">Client</option>
                <option value="freelance">Freelance</option>
              </>
            ) : (
              <>
                <option value="client">Client (publier des missions)</option>
                <option value="freelance">Freelance (vitrine et candidatures)</option>
              </>
            )}
          </SelectInput>
        </div>
        {!isLogin ? (
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Nom complet</label>
            <TextInput value={form.fullName || ''} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="Votre nom complet" />
          </div>
        ) : null}
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <TextInput value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nom@exemple.com" />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700">Mot de passe</label>
          <PasswordField value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Votre mot de passe" />
        </div>
        <PrimaryButton type="submit">{isLogin ? 'Se connecter' : 'Creer un compte'}</PrimaryButton>
      </form>

      <div className="flex flex-wrap gap-3">
        <SecondaryButton type="button" onClick={() => setPublicView('landing')}>Retour a la landing</SecondaryButton>
        <SecondaryButton type="button" onClick={() => setPublicView(isLogin ? 'register' : 'login')}>
          {isLogin ? 'Aller a l inscription' : 'Aller a la connexion'}
        </SecondaryButton>
        {isLogin ? (
          <SecondaryButton type="button" onClick={() => setPublicView('admin-login')}>
            Acces administrateur
          </SecondaryButton>
        ) : null}
      </div>

      {error ? <p className="text-sm font-medium text-slate-600">{error}</p> : null}
    </div>
  );
}

