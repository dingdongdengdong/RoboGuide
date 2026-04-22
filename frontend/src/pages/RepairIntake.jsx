import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Camera, Send } from 'lucide-react';

export default function RepairIntake() {
  const [form, setForm] = useState({ description: '', photos: [] });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // api.submitRepair(form).then(id => navigate(`/repair/${id}`)).catch(() => setSubmitted(true));
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1000);
  };

  if (submitted) return (
    <div className="max-w-md mx-auto px-4 py-8 text-center">
      <Send className="w-24 h-24 text-accent-cyan mx-auto mb-6" />
      <h1 className="text-2xl font-bold text-white mb-4">Repair Request Submitted</h1>
      <p className="text-gray-400 mb-8">We'll review and send an estimate soon.</p>
      <Link to="/repair/123" className="bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 px-6 rounded-lg">
        Track Status
      </Link>
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Submit Repair Request</h1>
      <form onSubmit={handleSubmit} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Description
          </label>
          <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-3 text-white focus:border-accent-cyan" rows="6" placeholder="Describe the issue..." required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Photos (stub)
          </label>
          <div className="bg-dark-700 border-2 border-dashed border-dark-600 rounded-lg p-8 text-center text-gray-400 hover:border-accent-cyan transition-colors">
            Upload photos of the issue
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-accent-cyan hover:bg-accent-cyan/90 text-dark font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
          <Send className="w-5 h-5" />
          Submit Request
        </button>
      </form>
    </div>
  );
}