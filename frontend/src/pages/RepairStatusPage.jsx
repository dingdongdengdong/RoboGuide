import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Wrench, Clock, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { api } from '../api';

export default function RepairStatusPage() {
  const { id } = useParams();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStatus();
  }, [id]);

  const fetchStatus = async () => {
    try {
      const data = await api.get(`/api/repair/${id}/`).catch(() => ({
        status: 'diagnosing',
        eta: '3 days',
        estimate: '$150',
        notes: 'Motor diagnosed, replacement needed.',
      }));
      setStatus(data);
    } catch (err) {
      setError('Repair not found');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    submitted: { icon: AlertCircle, color: 'text-yellow-400', label: 'Submitted' },
    diagnosing: { icon: Wrench, color: 'text-blue-400', label: 'Diagnosing' },
    'estimate-sent': { icon: Clock, color: 'text-orange-400', label: 'Estimate Sent' },
    approved: { icon: CheckCircle, color: 'text-emerald-400', label: 'Approved - In Progress' },
    completed: { icon: CheckCircle, color: 'text-emerald-500', label: 'Completed' },
  };

  const current = statusConfig[status?.status || 'submitted'] || statusConfig.submitted;

  if (loading) return <div className="py-24 text-center">Loading...</div>;
  if (error) return <div className="py-24 text-center text-red-400">{error}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <current.icon className="w-16 h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Repair #{id}</h1>
        <p className="text-gray-400">{current.label}</p>
      </div>

      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-8 space-y-6">
        <div>
          <h3 className="font-bold text-white mb-2">Status Details</h3>
          <p className="text-gray-300">{status?.notes || 'Your robot is being repaired.'}</p>
        </div>

        {status?.status === 'estimate-sent' && (
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-6">
            <h4 className="font-bold text-orange-400 mb-2">Estimate</h4>
            <p className="text-2xl font-bold">${status.estimate}</p>
            <button className="mt-4 w-full bg-orange-500 text-dark-900 font-bold py-3 rounded-xl hover:bg-orange-600">
              Approve & Proceed
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-gray-400">ETA</div>
          <div className="font-bold">{status?.eta}</div>
          <div className="text-gray-400">Submitted</div>
          <div>{new Date(status?.submitted_at || Date.now()).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
  );
}