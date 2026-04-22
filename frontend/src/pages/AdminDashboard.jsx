import { useState, useEffect } from 'react';
import { DollarSign, Clock, TrendingUp, Activity } from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard() {
  const [kpis, setKpis] = useState({
    parts_margin: 'N/A',
    repair_margin: 'N/A',
    turnaround: 'N/A',
    conversion: 'N/A'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getKpis().then(setKpis).catch(() => {});
    setLoading(false);
  }, []);

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 text-center">
      <Icon className="w-12 h-12 mx-auto mb-4 text-accent-cyan opacity-75" />
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-gray-400 uppercase text-xs tracking-wide">{label}</div>
    </div>
  );

  if (loading) return <div className="py-24 text-center text-gray-400">Loading KPIs...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Activity className="w-16 h-16 text-accent-gold mx-auto mb-6" />
        <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-cyan via-purple-400 to-accent-gold bg-clip-text text-transparent mb-4">Admin KPI Dashboard</h1>
        <p className="text-xl text-gray-400">Operational metrics for Parts & Repair</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={DollarSign} label="Parts Margin" value={kpis.parts_margin} />
        <StatCard icon={DollarSign} label="Repair Margin" value={kpis.repair_margin} />
        <StatCard icon={Clock} label="Turnaround" value={kpis.turnaround} />
        <StatCard icon={TrendingUp} label="Conversion" value={kpis.conversion} />
      </div>
    </div>
  );
}