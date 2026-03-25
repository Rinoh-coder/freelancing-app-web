import { Panel } from './Panel.jsx';

export function StatCard({ value, label }) {
  return (
    <Panel className="p-4">
      <strong className="block text-xl font-semibold text-slate-900">{value}</strong>
      <span className="mt-1 block text-sm text-slate-500">{label}</span>
    </Panel>
  );
}
