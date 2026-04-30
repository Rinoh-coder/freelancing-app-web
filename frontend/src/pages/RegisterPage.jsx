// RegisterPage.jsx
export function RegisterPage({ form, setForm, api, setPublicView, submitAuth }) {
  return (
    <main className="min-h-screen px-4 py-6 lg:px-8 lg:py-10">
      <BridgeNetwork />
      <div className="mx-auto max-w-[460px]">
        <Panel className="p-6 lg:p-8">
          <AuthForms
            mode="register"
            form={form}
            setForm={setForm}
            api={api}
            setPublicView={setPublicView}
            submitAuth={submitAuth}  // ← ajouter
          />
        </Panel>
      </div>
    </main>
  );
}