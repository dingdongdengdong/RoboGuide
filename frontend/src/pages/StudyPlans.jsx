import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Map, Clock, Target, CheckCircle, ChevronRight, Zap, BookOpen } from 'lucide-react';

const diffColors = {
  beginner: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  easy: 'text-green-400 border-green-500/20 bg-green-500/5',
  intermediate: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5',
  medium: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5',
  advanced: 'text-red-400 border-red-500/20 bg-red-500/5',
  hard: 'text-red-400 border-red-500/20 bg-red-500/5',
  expert: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
};

export default function StudyPlans() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api.getStudyPlans().then(setPlans);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Study Plans</h1>
        <p className="text-gray-400">Structured learning paths to master robotics. Follow a plan, track progress, and graduate.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover">
            <div className="flex items-start justify-between mb-4">
              <div className={`px-2 py-1 rounded text-xs font-medium border capitalize ${diffColors[plan.difficulty] || ''}`}>
                {plan.difficulty}
              </div>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {plan.estimated_weeks} weeks
              </span>
            </div>

            <h3 className="text-lg font-bold text-white mb-2">{plan.name}</h3>
            <p className="text-sm text-gray-400 mb-4 line-clamp-2">{plan.description}</p>

            {plan.progress && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-500">Progress</span>
                  <span className="text-white font-bold">{plan.progress.percentage}%</span>
                </div>
                <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full"
                    style={{ width: `${plan.progress.percentage}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {plan.progress.solved} / {plan.progress.total} problems solved
                </div>
              </div>
            )}

            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {plan.items?.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center gap-2 text-sm">
                  <span className="text-xs text-gray-600 w-8 shrink-0">W{item.week_number}D{item.day_number}</span>
                  <Link to={`/problems/${item.problem?.slug}`} className="text-gray-300 hover:text-accent-cyan truncate transition-colors">
                    {item.problem?.title}
                  </Link>
                  {item.problem?.user_status?.status === 'solved' && (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-auto" />
                  )}
                </div>
              ))}
              {(plan.items?.length || 0) > 5 && (
                <p className="text-xs text-gray-500 pl-10">+{plan.items.length - 5} more problems</p>
              )}
            </div>

            <Link
              to={`/problems`}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-dark-700 border border-dark-600 text-white rounded-xl text-sm font-bold hover:bg-dark-600 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              Start Plan
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
