import { Panel } from '../components/ui/Panel.jsx';
import { TextInput } from '../components/ui/TextInput.jsx';
import { PasswordField } from '../components/ui/PasswordField.jsx';
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';

export function AdminLoginPage({ form, setForm, submitAuth, api, error, setPublicView }) {
  return (
    <main className="min-h-screen px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-[460px]">
        <Panel className="space-y-6 p-6 lg:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Accès restreint</p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-[2.4rem]">Connexion administrateur</h1>
            <p className="text-sm leading-6 text-slate-600">
              Cette page est reservee aux comptes admin. Les tentatives sont limitees et journalisees.
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              submitAuth(api.login, { ...form, accountType: 'admin' });
            }}
          >
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Email admin</label>
              <TextInput
                value={form.email}
                autoComplete="username"
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="admin@bridge.local"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Mot de passe</label>
              <PasswordField
                value={form.password}
                autoComplete="current-password"
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="********"
              />
            </div>
            <PrimaryButton type="submit">Connexion admin</PrimaryButton>
          </form>

          <div className="flex flex-wrap gap-3">
            <SecondaryButton type="button" onClick={() => setPublicView('landing')}>Retour à la page d'accueil</SecondaryButton>
            <SecondaryButton type="button" onClick={() => setPublicView('login')}>Connexion standard</SecondaryButton>
          </div>

          {error ? <p className="text-sm font-medium text-slate-600">{error}</p> : null}
        </Panel>
      </div>
    </main>
  );
}

