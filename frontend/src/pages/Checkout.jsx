import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Check, User, MapPin, Phone } from 'lucide-react';

export default function Checkout() {
  const [form, setForm] = useState({ name: '', address: '', phone: '', payment: 'card' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // api.checkout(form).then(() => setSubmitted(true)).catch(() => alert('Stub checkout complete'));
    setSubmitted(true);
  };

  if (submitted) return (
    <div className="max-w-md mx-auto px-4 py-8 text-center">
      <Check className="w-24 h-24 text-emerald-400 mx-auto mb-6" />
      <h1 className="text-2xl font-bold text-white mb-4">Order Confirmed!</h1>
      <p className="text-gray-400 mb-8">Thank you for your purchase. Check email for confirmation.</p>
      <Link to="/parts" className="bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 px-6 rounded-lg">
        Continue Shopping
      </Link>
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            <User className="w-4 h-4" />
            Full Name
          </label>
          <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:border-accent-cyan" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Address
          </label>
          <textarea value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:border-accent-cyan" rows="3" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            <Phone className="w-4 h-4" />
            Phone
          </label>
          <input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:border-accent-cyan" required />
        </div>
        <button type="submit" className="w-full bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 rounded-lg flex items-center justify-center gap-2">
          <CreditCard className="w-5 h-5" />
          Pay ₩{0 /* total stub */.toLocaleString()}
        </button>
      </form>
    </div>
  );
}