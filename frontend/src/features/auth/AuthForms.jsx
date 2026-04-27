import { TextInput } from '../../components/ui/TextInput.jsx';
import { PasswordField } from '../../components/ui/PasswordField.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';

export function AuthForms({ mode, form, setForm, submitAuth, api, error, setPublicView }) {
  const isLogin = mode === 'login';

  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-600">Bridge</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.4rem]">
          {isLogin ? 'Connexion' : 'Inscription'}
        </h1>
        <p className="text-sm leading-6 text-slate-700">
          {isLogin
            ? 'Connectez-vous avec votre adresse email et votre mot de passe.'
            : 'Creez votre compte, puis completez votre profil a votre rythme.'}
        </p>
      </div>

      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submitAuth(isLogin ? api.login : api.register, form);
        }}
      >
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
        <PrimaryButton type="submit" className="w-full">{isLogin ? 'Se connecter' : 'Creer un compte'}</PrimaryButton>
      </form>

      <div className="flex flex-wrap gap-3">
        <SecondaryButton type="button" onClick={() => setPublicView('landing')}>Retour</SecondaryButton>
        <SecondaryButton type="button" onClick={() => setPublicView(isLogin ? 'register' : 'login')}>
          {isLogin ? 'Creer un compte' : 'J ai deja un compte'}
        </SecondaryButton>
      </div>

      {error ? <p className="text-sm font-medium text-slate-700">{error}</p> : null}
    </div>
  );
}
