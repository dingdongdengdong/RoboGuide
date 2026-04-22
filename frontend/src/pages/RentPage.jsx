import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Truck, CreditCard, Zap, MapPin } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function RentPage() {
  const { setSegment } = useGame(); // Assume added to context
  const [selectedPart, setSelectedPart] = useState(null);

  // Stub parts data - align with backend /api/parts/ when ready
  const parts = [
    { id: 1, name: 'Servo Motor MG90S', price: '$15', eta: '2-3 days', stock: 50 },
    { id: 2, name: 'Raspberry Pi 5', price: '$80', eta: '3-5 days', stock: 20 },
    { id: 3, name: 'Lidar Sensor RPLIDAR', price: '$120', eta: '1-2 weeks', stock: 5 },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Zap className="w-12 h-12 text-accent-cyan mx-auto mb-4" />
        <h1 className="text-4xl font-bold mb-4">Rent Robot Parts</h1>
        <p className="text-xl text-gray-400 mb-8">Fast delivery for your robotics projects. Korea suppliers with transparent ETAs.</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-8">
          <Truck className="w-5 h-5 text-emerald-400 inline mr-2" />
          <span className="text-emerald-400 font-medium">Most parts ETA 2-3 days • Stock updates daily</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {parts.map(part => (
          <div key={part.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 hover:border-accent-cyan/50 transition-all">
            <Box className="w-12 h-12 text-accent-cyan mx-auto mb-4 bg-accent-cyan/10 rounded-xl p-3" />
            <h3 className="font-bold text-white mb-2 text-center">{part.name}</h3>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Price (rent/mo)</span>
                <span className="font-bold text-emerald-400">{part.price}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">ETA</span>
                <span className="font-bold text-orange-400">{part.eta}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Stock</span>
                <span className="font-bold text-accent-cyan">{part.stock}</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedPart(part.id)}
              className="w-full bg-accent-cyan text-dark-900 font-bold py-3 rounded-xl hover:bg-accent-cyan/90 transition-all"
            >
              Select for Rental
            </button>
          </div>
        ))}
      </div>

      {selectedPart && (
        <div className="bg-dark-900 border border-accent-cyan rounded-2xl p-8 text-center">
          <CreditCard className="w-16 h-16 text-accent-cyan mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-4">Checkout</h2>
          <p className="text-gray-400 mb-8">Proceed to payment for {parts.find(p => p.id === selectedPart)?.name}</p>
          <Link to={`/rent/checkout?partId=${selectedPart}&quantity=1`} className="inline-flex items-center gap-2 bg-emerald-500 text-dark-900 font-bold py-3 px-8 rounded-xl hover:bg-emerald-600 transition-all">
            Pay & Confirm Rental
          </Link>
        </div>
      )}
    </div>
  );
}