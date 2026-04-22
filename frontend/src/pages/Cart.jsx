import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, CreditCard, Minus, Plus } from 'lucide-react';
import { api } from '../api';

const mockCart = [
  { id: 1, part_id: 1, name: 'Servo Motor', price: 15000, quantity: 2, total: 30000 },
];

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    api.getCart().then(setCart).catch(() => setCart(mockCart)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setTotal(cart.reduce((sum, item) => sum + item.total, 0));
  }, [cart]);

  const updateQty = (id, qty) => {
    api.updateCartItem(id, qty).then(() => setCart(cart.map(i => i.id === id ? {...i, quantity: qty, total: qty * i.price} : i))).catch(() => {});
  };

  const remove = (id) => {
    api.removeFromCart(id).then(() => setCart(cart.filter(i => i.id !== id))).catch(() => {});
  };

  if (loading) return <div className="flex items-center justify-center h-64">Loading cart...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <ShoppingCart className="w-8 h-8 text-accent-cyan" />
        Shopping Cart
      </h1>
      {cart.length === 0 && <div className="text-center py-20 text-gray-400">Cart empty. <Link to="/parts" className="text-accent-cyan hover:underline">Browse parts →</Link></div>}
      <div className="space-y-4">
        {cart.map(item => (
          <div key={item.id} className="bg-dark-800 border border-dark-600/30 rounded-xl p-6 flex items-center gap-4">
            <div className="w-20 h-20 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-white">{item.name}</h3>
              <p className="text-gray-400">₩{item.price.toLocaleString()} each</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => updateQty(item.id, item.quantity - 1)} className="w-10 h-10 bg-dark-700 rounded-lg flex items-center justify-center">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center font-bold">{item.quantity}</span>
              <button onClick={() => updateQty(item.id, item.quantity + 1)} className="w-10 h-10 bg-dark-700 rounded-lg flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="text-right">
              <p className="font-bold text-accent-gold">₩{item.total.toLocaleString()}</p>
            </div>
            <button onClick={() => remove(item.id)} className="p-2 text-red-400 hover:text-red-300">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
      {cart.length > 0 && (
        <div className="mt-8 p-6 bg-dark-800 border border-dark-600/30 rounded-xl">
          <div className="flex justify-between text-xl font-bold mb-4">
            <span>Total:</span>
            <span className="text-accent-gold">₩{total.toLocaleString()}</span>
          </div>
          <Link to="/checkout" className="w-full block bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 rounded-lg text-center flex items-center justify-center gap-2">
            <CreditCard className="w-5 h-5" />
            Proceed to Checkout
          </Link>
        </div>
      )}
    </div>
  );
}