import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Box, Wrench, Truck, CreditCard } from 'lucide-react';

export default function CustomerServices() {
  const [tab, setTab] = useState('parts');

  const parts = [
    {id:1, name:'Servo Motor MG90S', price:'$15/mo', eta:'2-3 days', stock:50},
    {id:2, name:'Raspberry Pi 5', price:'$80/mo', eta:'3-5 days', stock:20},
    {id:3, name:'Lidar RPLIDAR', price:'$120/mo', eta:'1-2 weeks', stock:5}
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <Zap className="w-16 h-16 text-accent-cyan mx-auto mb-6" />
        <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-cyan to-accent-orange bg-clip-text text-transparent mb-6">Parts & Repair Services</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">Unified customer hub for robot parts rental and repair requests. Fast Korea delivery.</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 max-w-md mx-auto">
          <Truck className="w-5 h-5 text-emerald-400 inline mr-2" />
          <span className="text-emerald-400 font-medium">Parts ETA 2-5 days • Repairs 3-5 days</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1 bg-dark-800/50 rounded-xl p-1 mb-12 max-w-md mx-auto">
        <button 
          onClick={() => setTab('parts')}
          className={`p-4 rounded-lg font-bold transition-all ${tab === 'parts' ? 'bg-accent-cyan shadow-lg shadow-accent-cyan/25 text-dark shadow-lg' : 'text-gray-400 hover:text-white hover:bg-dark-700'}`}
        >
          <Box className="w-5 h-5 inline mr-2" />
          Parts (3)
        </button>
        <button 
          onClick={() => setTab('repair')}
          className={`p-4 rounded-lg font-bold transition-all ${tab === 'repair' ? 'bg-accent-orange shadow-lg shadow-accent-orange/25 text-dark' : 'text-gray-400 hover:text-white hover:bg-dark-700'}`}
        >
          <Wrench className="w-5 h-5 inline mr-2" />
          Repair
        </button>
      </div>

      {tab === 'parts' && (
        <div>
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {parts.map(part => (
              <div key={part.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 hover:border-accent-cyan/50 transition-all">
                <div className="w-12 h-12 bg-accent-cyan/10 rounded-xl p-3 mx-auto mb-4 flex items-center justify-center">
                  <Box className="w-6 h-6 text-accent-cyan" />
                </div>
                <h3 className="font-bold text-xl mb-3 text-center">{part.name}</h3>
                <div className="space-y-2 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Rental/mo</span>
                    <span className="font-bold text-emerald-400">{part.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">ETA</span>
                    <span className="font-bold text-orange-400">{part.eta}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Stock</span>
                    <span className="font-bold text-accent-cyan">{part.stock}</span>
                  </div>
                </div>
                <Link 
                  to={`/checkout?partId=${part.id}&quantity=1`} 
                  className="w-full bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 rounded-xl block text-center transition-all"
                >
                  <CreditCard className="w-4 h-4 inline mr-1" />
                  Rent Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'repair' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-8 space-y-6">
            <Wrench className="w-16 h-16 text-accent-orange mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-center mb-4">Submit Robot Repair Request</h2>
            <p className="text-gray-400 text-center mb-8">Describe your issue and get a free quote within 24 hours.</p>
            <form>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Problem Description</label>
                <textarea 
                  rows="5" 
                  className="w-full bg-dark-900 border border-dark-600 rounded-xl p-4 text-white placeholder-gray-500 focus:border-accent-orange focus:outline-none"
                  placeholder="e.g. Motor not spinning, Lidar not detecting, error code E-101..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Upload Photos (optional)</label>
                <div className="border-2 border-dashed border-dark-600 rounded-xl p-8 text-center hover:border-accent-orange transition-colors cursor-pointer">
                  <Truck className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 mb-2">Drag & drop or click</p>
                  <input type="file" multiple className="hidden" />
                </div>
              </div>
              <button type="submit" className="w-full bg-accent-orange hover:bg-accent-orange/90 text-dark font-bold py-4 rounded-xl text-lg transition-all">
                Send for Free Quote
              </button>
            </form>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mt-8">
              <Truck className="w-5 h-5 text-orange-400 inline mr-2" />
              <span className="text-orange-400 font-medium">Typical turnaround: 3-5 business days</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}