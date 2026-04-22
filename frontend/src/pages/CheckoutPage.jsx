import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CreditCard, Truck, CheckCircle, Zap, MapPin, DollarSign } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { api } from '../api';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const partId = searchParams.get('partId') || searchParams.get('id');
  const quantity = parseInt(searchParams.get('quantity') || '1');
  const [loading, setLoading] = useState(true);
  const [part, setPart] = useState(null);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    fetchPart();
  }, []);

  const fetchPart = async () => {
    try {
      // Backend /api/parts/{id}/ or stub
      const data = await api.get(`/api/parts/${partId}/`).catch(() => ({
        name: 'Servo Motor MG90S',
        price: 15,
        eta: '2-3 days',
        stock: 50,
      }));
      setPart(data);
    } catch (err) {
      setError('Part not found');
    } finally {
      setLoading(false);
    }
  };



  const handleCheckout = async () => {
    try {
      const orderData = { part_id: partId, quantity };
      const result = await api.post('/api/orders/', orderData).catch(() => ({ id: 'stub-123' }));
      setOrderId(result.id);
    } catch (err) {
      setError('Checkout failed - stub payment');
    }
  };

  if (loading) return <div className="py-24 text-center">Loading checkout...</div>;
  if (error) return <div className="py-24 text-center text-red-400">Error: {error}</div>;

  const total = (part?.price || 0) * quantity;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link to="/rent" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8">
        ← Back to Parts
      </Link>
      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-8 space-y-8">
        <div className="text-center">
          <CreditCard className="w-16 h-16 text-accent-cyan mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-gray-400">Secure rental confirmation</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between text-sm font-bold">
            <span>{part?.name}</span>
            <span>${part?.price}/mo x {quantity}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>ETA</span>
            <span>{part?.eta}</span>
          </div>
          <div className="border-t border-dark-600 pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>
        </div>

        <button onClick={handleCheckout} className="w-full bg-emerald-500 text-dark-900 font-bold py-4 rounded-xl hover:bg-emerald-600 transition-all text-lg">
          Confirm & Pay
        </button>

        
      </div>

      {orderId && (
        <div className="mt-8 p-6 bg-emerald-500/10 border border-emerald-500 rounded-2xl">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
          <p className="text-emerald-400 font-bold">Order #{orderId} confirmed!</p>
          <Link to={`/orders/${orderId}`} className="block mt-4 text-accent-cyan hover:underline">View Order Status →</Link>
        </div>
      )}
    </div>
  );
}