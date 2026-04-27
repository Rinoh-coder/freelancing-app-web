import { Panel } from './Panel.jsx';

export function StatCard({ value, label }) {
  return (
    <Panel className="relative overflow-hidden p-4">
      <strong className="mt-1 block text-2xl font-semibold tracking-tight text-slate-950">{value}</strong>
      <span className="mt-1 block text-sm text-slate-600">{label}</span>
    </Panel>
  );
}
