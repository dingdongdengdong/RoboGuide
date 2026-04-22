import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, DollarSign } from 'lucide-react';
import { api } from '../api';

const mockParts = [
  { id: 1, name: 'Servo Motor', price: 15000, stock: 12, eta: null, description: 'High torque servo.' },
  { id: 2, name: 'LiPo Battery', price: 25000, stock: 2, eta: '3-5 days', description: '11.1V 2200mAh.' },
  { id: 3, name: 'Chassis Kit', price: 45000, stock: 5, eta: null, description: 'Aluminum frame.' },
];

export default function PartsCatalog() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.getParts().then(setParts).catch(() => setParts(mockParts)).finally(() => setLoading(false));
  }, []);

  const addToCart = (id) => {
    api.addToCart(id).then(() => {
      setMessage('Added to cart!');
      setTimeout(() => setMessage(''), 2000);
    }).catch(() => setMessage('Cart ready (stub).'));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-accent-cyan border-t-transparent rounded-full" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <Package className="w-8 h-8 text-accent-cyan" />
        Parts Catalog
      </h1>
      {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl mb-6">{error}</div>}
      {message && <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl mb-6">{message}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {parts.map(part => (
          <div key={part.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 hover:border-accent-cyan/50">
            <h3 className="font-bold text-white mb-2">{part.name}</h3>
            <p className="text-gray-400 mb-4">{part.description}</p>
            <div className="flex justify-between items-center mb-4">
              <span className="text-2xl font-bold text-accent-gold">₩{part.price.toLocaleString()}</span>
              <span className="text-sm {part.stock > 0 ? 'text-emerald-400' : 'text-red-400'}">Stock: {part.stock}</span>
            </div>
            {part.eta && <span className="inline-block px-2 py-1 bg-yellow-500/10 text-yellow-400 text-xs rounded-full mb-4">ETA {part.eta}</span>}
            <button onClick={() => addToCart(part.id)} className="w-full bg-accent-cyan hover:bg-accent-cyan/90 text-dark py-2 rounded-lg font-medium flex items-center justify-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        ))}
      </div>
      {parts.length === 0 && <div className="text-center py-20 text-gray-400">No parts available.</div>}
    </div>
  );
}