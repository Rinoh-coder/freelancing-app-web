import { useMemo } from 'react';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { Panel } from '../../components/ui/Panel.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { formatDate } from '../../utils/date.js';

function resolveMissionFreelancers(mission, currentUserId) {
  return (mission?.participants || []).filter((participant) => Number(participant.id) !== Number(currentUserId));
}

export function WalletView({
  workspaceKind,
  currentUser,
  missions,
  walletData,
  payments,
  cardOperationForm,
  setCardOperationForm,
  paymentFilters,
  setPaymentFilters,
  paymentForm,
  setPaymentForm,
  handleRefreshPayments,
  handleSubmitCardOperation,
  handleCreatePayment,
  handleDownloadReceipt,
}) {
  const paymentEligibleMissions = useMemo(
    () => (missions || []).filter((mission) => Number(mission.owner?.id) === Number(currentUser?.id) && ['en_cours', 'terminee'].includes(mission.statut)),
    [missions, currentUser?.id]
  );

  const selectedMission = paymentEligibleMissions.find((mission) => Number(mission.id) === Number(paymentForm.mission_id)) || null;
  const availableFreelancers = resolveMissionFreelancers(selectedMission, currentUser?.id);
  const walletBalance = Number(walletData?.wallet?.balance || 0);
  const paymentGross = Number(paymentForm.montant || 0);
  const paymentCommission = Number((Math.max(paymentGross, 0) * 0.05).toFixed(2));
  const paymentNet = Number((Math.max(paymentGross, 0) - paymentCommission).toFixed(2));

  return (
    <PageSection eyebrow="BridgeWallet" title="BridgeWallet" description="Solde, opérations carte bancaire, transaction client et historique complet.">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel className="space-y-4 border-sky-100/80">
          <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-900 to-slate-700 p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-slate-300">BridgeWallet</p>
            <p className="mt-2 text-3xl font-bold">{walletBalance.toFixed(2)} Ar</p>
            <p className="mt-1 text-sm text-slate-300">MGA</p>
          </div>
        </Panel>

        <Panel className="space-y-4">
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={async (event) => {
              event.preventDefault();
              await handleSubmitCardOperation();
            }}
          >
            <SelectInput
              value={cardOperationForm.operation}
              onChange={(event) => setCardOperationForm((current) => ({ ...current, operation: event.target.value }))}
              className="sm:col-span-2"
            >
              <option value="topup">Recharger</option>
              <option value="withdraw">Retirer</option>
            </SelectInput>
            <TextInput value={cardOperationForm.cardholder_name} onChange={(event) => setCardOperationForm((current) => ({ ...current, cardholder_name: event.target.value }))} placeholder="Titulaire de la carte" />
            <TextInput value={cardOperationForm.card_number} onChange={(event) => setCardOperationForm((current) => ({ ...current, card_number: event.target.value }))} placeholder="Numéro de carte" />
            <SelectInput
              value={String(cardOperationForm.expiry_month || '')}
              onChange={(event) => setCardOperationForm((current) => ({ ...current, expiry_month: event.target.value }))}
            >
              <option value="">MM</option>
              {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((month) => (
                <option key={month} value={month}>{month}</option>
              ))}
            </SelectInput>
            <TextInput type="number" value={cardOperationForm.expiry_year} onChange={(event) => setCardOperationForm((current) => ({ ...current, expiry_year: event.target.value }))} placeholder="YYYY" />
            <TextInput value={cardOperationForm.cvv} onChange={(event) => setCardOperationForm((current) => ({ ...current, cvv: event.target.value }))} placeholder="CVV" />
            <TextInput value={cardOperationForm.amount} onChange={(event) => setCardOperationForm((current) => ({ ...current, amount: event.target.value }))} placeholder="Montant (Ar/MGA)" />
            <TextInput type="password" value={cardOperationForm.account_password} onChange={(event) => setCardOperationForm((current) => ({ ...current, account_password: event.target.value }))} placeholder="Mot de passe du compte" className="sm:col-span-2" />
            <PrimaryButton type="submit" className="sm:col-span-2">Confirmer l'opération</PrimaryButton>
          </form>
        </Panel>
      </div>

      {workspaceKind === 'admin' ? (
        <Panel className="mt-6 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Filtres historique plateforme</h3>
          <div className="grid gap-3 md:grid-cols-3">
            <TextInput aria-label="Date début" value={paymentFilters.from} onChange={(event) => setPaymentFilters((c) => ({ ...c, from: event.target.value }))} type="date" />
            <TextInput aria-label="Date fin" value={paymentFilters.to} onChange={(event) => setPaymentFilters((c) => ({ ...c, to: event.target.value }))} type="date" />
            <PrimaryButton type="button" onClick={handleRefreshPayments}>Appliquer les filtres</PrimaryButton>
          </div>
        </Panel>
      ) : null}

      {workspaceKind === 'client' ? (
        <Panel className="mt-6 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Transaction</h3>
          <form
            className="grid gap-3 md:grid-cols-5"
            onSubmit={async (event) => {
              event.preventDefault();
              await handleCreatePayment();
            }}
          >
            <SelectInput value={paymentForm.mission_id} onChange={(event) => setPaymentForm((current) => ({ ...current, mission_id: event.target.value, beneficiaire_id: '' }))}>
              <option value="">Mission</option>
              {paymentEligibleMissions.map((mission) => (
                <option key={mission.id} value={mission.id}>{mission.titre}</option>
              ))}
            </SelectInput>
            <SelectInput value={paymentForm.beneficiaire_id} onChange={(event) => setPaymentForm((current) => ({ ...current, beneficiaire_id: event.target.value }))}>
              <option value="">Freelance</option>
              {availableFreelancers.map((freelance) => (
                <option key={freelance.id} value={freelance.id}>{`${freelance.prenom || ''} ${freelance.nom || ''}`.trim()}</option>
              ))}
            </SelectInput>
            <TextInput value={paymentForm.montant} onChange={(event) => setPaymentForm((current) => ({ ...current, montant: event.target.value }))} placeholder="Montant (Ar)" />
            <TextInput type="password" value={paymentForm.account_password} onChange={(event) => setPaymentForm((current) => ({ ...current, account_password: event.target.value }))} placeholder="Mot de passe" />
            <PrimaryButton type="submit">Confirmer paiement</PrimaryButton>
          </form>
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm text-slate-700">
            <p>Montant débité du wallet client: <span className="font-semibold">{paymentGross > 0 ? paymentGross.toFixed(2) : '0.00'} Ar</span></p>
            <p>Montant exact vers le freelance: <span className="font-semibold">{paymentNet > 0 ? paymentNet.toFixed(2) : '0.00'} Ar</span></p>
            <p>Commission plateforme (Administrateur): <span className="font-semibold">{paymentCommission > 0 ? paymentCommission.toFixed(2) : '0.00'} Ar</span></p>
          </div>
        </Panel>
      ) : null}

      <Panel className="mt-6 space-y-4">
        {(payments || []).length === 0 ? (
          <EmptyState title="Aucune transaction" text="Vos opérations apparaîtront ici." />
        ) : (
          <div className="grid gap-2">
            {(payments || []).map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="text-sm">
                  <p className="font-semibold text-slate-800">{String(item.transaction_label || item.transaction_type || '').replaceAll('_', ' ')}</p>
                  <p className="text-slate-500">{formatDate(item.created_at, 'Date inconnue')} - {Number(item.amount || 0).toFixed(2)} Ar</p>
                  <p className="text-slate-600">{item.polite_message || 'Opération BridgeWallet enregistrée.'}</p>
                </div>
                {item.payment_id ? (
                  <SecondaryButton type="button" onClick={() => handleDownloadReceipt(item.payment_id)}>
                    Télécharger reçu PDF
                  </SecondaryButton>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </PageSection>
  );
}
