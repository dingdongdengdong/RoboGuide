import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Upload, Clock, Zap, MessageSquare } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function RepairPage() {
  const [formData, setFormData] = useState({ description: '', photos: [] });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Stub /api/repair/submit
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <Wrench className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">Repair Request Submitted</h1>
        <p className="text-gray-400 mb-8">We'll review your robot issue and send a quote within 24 hours. ETA for repair: 3-5 days.</p>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 mx-auto max-w-md">
          <Clock className="w-5 h-5 text-emerald-400 inline mr-2" />
          <span className="text-emerald-400 font-medium">Typical turnaround: 3-5 business days</span>
        </div>
        <Link to={`/repair/status/stub-${Date.now()}`} className="mt-8 inline-block bg-accent-cyan text-dark-900 font-bold py-3 px-8 rounded-xl hover:bg-accent-cyan/90">
          Track Repair Status
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Wrench className="w-12 h-12 text-accent-orange mx-auto mb-4" />
        <h1 className="text-4xl font-bold mb-4">Robot Repair Service</h1>
        <p className="text-xl text-gray-400 mb-8">Describe your issue, upload photos, get a free quote. Fast Korea service.</p>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mb-8">
          <Clock className="w-5 h-5 text-orange-400 inline mr-2" />
          <span className="text-orange-400 font-medium">Quote within 24h • Turnaround 3-5 days</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Describe the problem</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            rows={5}
            className="w-full bg-dark-900 border border-dark-600 rounded-xl p-4 text-white placeholder-gray-500 focus:border-accent-cyan focus:outline-none"
            placeholder="e.g. Motor not spinning, error code E-101, used for 2 months..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Upload photos (optional)</label>
          <div className="border-2 border-dark-600/50 border-dashed rounded-xl p-8 text-center hover:border-accent-cyan transition-all">
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 mb-2">Drag photos or click to select</p>
            <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFormData({...formData, photos: Array.from(e.target.files)})} />
            <button type="button" className="bg-dark-700 text-gray-300 px-6 py-2 rounded-lg hover:bg-dark-600">Select Photos</button>
            {formData.photos.length > 0 && (
              <p className="text-sm text-emerald-400 mt-2">{formData.photos.length} photos selected</p>
            )}
          </div>
        </div>

        <button type="submit" className="w-full bg-accent-orange text-dark-900 font-bold py-4 rounded-xl hover:bg-accent-orange/90 transition-all text-lg">
          <MessageSquare className="w-5 h-5 inline mr-2" />
          Send for Quote
        </button>
      </form>
    </div>
  );
}