//src/features/auth/AuthForms.jsx
import { TextInput } from '../../components/ui/TextInput.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { PasswordField } from '../../components/ui/PasswordField.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';

export function AuthForms({ mode, form, setForm, submitAuth, api, error, setPublicView }) {
  const isLogin = mode === 'login';

  const handleSubmit = (event) => {
    event.preventDefault();
    
    if (isLogin) {
      submitAuth(api.login, {
        email: form.email,
        password: form.password
      });
    } else {
      // Diviser proprement le nom complet
      const fullName = (form.fullName || '').trim();
      let nom = fullName;
      let prenom = '';
      
      const firstSpace = fullName.indexOf(' ');
      if (firstSpace > 0) {
        nom = fullName.substring(0, firstSpace);
        prenom = fullName.substring(firstSpace + 1);
      }
      
      // Construire le payload EXACT comme dans le test réussi
      const payload = {
        email: form.email,
        password: form.password,
        nom: nom,
        prenom: prenom,
        accountType: form.accountType || 'client'
      };
      
      console.log('FINAL PAYLOAD:', payload); // Vérification
      
      submitAuth(api.register, payload);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-600">Bridge</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.4rem]">
          {isLogin ? 'Connexion' : 'Inscription'}
        </h1>
        <p className="text-sm leading-6 text-slate-700">
          {isLogin
            ? 'Accédez à votre compte'
            : 'Inscrivez-vous dès maintenant'}
        </p>
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit}>
        {!isLogin ? (
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Nom complet</label>
            <TextInput 
              value={form.fullName || ''} 
              onChange={(event) => setForm({ ...form, fullName: event.target.value })} 
              placeholder="Votre nom et prénom" 
            />
            <p className="text-xs text-slate-500">Exemple: Jean Dupont</p>
          </div>
        ) : null}
        
        {!isLogin ? (
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Type de compte</label>
            <SelectInput
              value={form.accountType || 'client'}
              onChange={(event) => setForm({ ...form, accountType: event.target.value })}
            >
              <option value="client">Client</option>
              <option value="freelance">Freelance</option>
            </SelectInput>
          </div>
        ) : null}
        
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <TextInput 
            value={form.email || ''} 
            onChange={(event) => setForm({ ...form, email: event.target.value })} 
            placeholder="exemple@gmail.com" 
          />
        </div>
        
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700">Mot de passe</label>
          <PasswordField 
            value={form.password || ''} 
            onChange={(event) => setForm({ ...form, password: event.target.value })} 
            placeholder="Votre mot de passe" 
          />
        </div>
        
        <PrimaryButton type="submit" className="w-full">
          {isLogin ? 'Se connecter' : 'Créer un compte'}
        </PrimaryButton>
      </form>

      <div className="flex flex-wrap gap-3">
        <SecondaryButton type="button" onClick={() => setPublicView('landing')}>Retour</SecondaryButton>
        <SecondaryButton type="button" onClick={() => setPublicView(isLogin ? 'register' : 'login')}>
          {isLogin ? 'Créer un compte' : 'J\'ai déja un compte'}
        </SecondaryButton>
      </div>
    </div>
  );
}