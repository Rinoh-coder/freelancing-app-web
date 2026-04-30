//src/pages/RegisterPage.jsx
import { Panel } from '../components/ui/Panel.jsx';
import { AuthForms } from '../features/auth/AuthForms.jsx';
import BridgeNetwork from '../components/ui/animations/BridgeNetwork.jsx';

export function RegisterPage(props) {
  return (
    <main className="min-h-screen px-4 py-6 lg:px-8 lg:py-10">
      <BridgeNetwork/>
      <div className="mx-auto max-w-[460px]">
        <Panel className="p-6 lg:p-8">
          <AuthForms {...props} mode="register" />
        </Panel>
      </div>
    </main>
  );
}
