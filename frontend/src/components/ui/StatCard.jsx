import { Panel } from './Panel.jsx';

export function StatCard({ value, label }) {
  return (
    <Panel className="relative overflow-hidden p-4">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500" />
      <strong className="mt-1 block text-2xl font-semibold tracking-tight text-slate-900">{value}</strong>
      <span className="mt-1 block text-sm text-slate-500">{label}</span>
    </Panel>
  );
}
