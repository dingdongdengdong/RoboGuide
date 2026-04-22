import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, CheckCircle, AlertTriangle, Truck } from 'lucide-react';

const mockStates = ['submitted', 'diagnosing', 'estimate sent', 'approved', 'completed'];

export default function RepairStatus() {
  const { id } = useParams();
  const [status, setStatus] = useState('submitted');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Poll api.getRepair(id)
    setLoading(false);
    setStatus('diagnosing');
    const interval = setInterval(() => {
      const nextIndex = mockStates.indexOf(status) + 1;
      if (nextIndex < mockStates.length) {
        setStatus(mockStates[nextIndex]);
      } else {
        clearInterval(interval);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [status]);

  const getStatusIcon = (s) => {
    if (s === 'completed') return <CheckCircle className="w-16 h-16 text-emerald-400" />;
    if (s === 'estimate sent') return <AlertTriangle className="w-16 h-16 text-yellow-400" />;
    return <Clock className="w-16 h-16 text-accent-cyan" />;
  };

  const getStatusLabel = (s) => s.replace(/\\b(\\w)/g, (m, c) => c.toUpperCase());

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Repair # {id}</h1>
      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-8 text-center">
        {getStatusIcon(status)}
        <h2 className="text-2xl font-bold text-white mt-4 mb-2">{getStatusLabel(status)}</h2>
        <p className="text-gray-400 mb-8">Your repair is {status}. We'll notify you of updates.</p>
        <Link to="/repair" className="bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-2 px-6 rounded-lg inline-flex items-center gap-2">
          <Truck className="w-4 h-4" />
          New Request
        </Link>
      </div>
    </div>
  );
}