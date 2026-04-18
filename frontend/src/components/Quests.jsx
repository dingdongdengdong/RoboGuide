import { useState } from 'react';
import { Target, CheckCircle, Clock, Zap, ChevronDown, ChevronUp, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function Quests() {
  const { quests, profile, completeQuest } = useGame();
  const [expanded, setExpanded] = useState({});

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const isCompleted = (id) => profile?.completed_quests?.some((q) => q.id === id);

  const difficultyConfig = {
    beginner: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    intermediate: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    advanced: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  };

  return (
    <section id="quests" className="py-24 bg-dark-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
            <Trophy className="w-3 h-3 text-accent-gold" />
            Quests
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold mb-4">
            Learning <span className="gradient-text">Quests</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Complete hands-on quests to earn XP, level up, and build real robotics skills step by step.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {quests.map((quest) => {
            const completed = isCompleted(quest.id);
            const diff = difficultyConfig[quest.difficulty] || difficultyConfig.beginner;
            return (
              <div
                key={quest.id}
                className={`bg-dark-800 border rounded-2xl overflow-hidden transition-all ${
                  completed ? 'border-accent-cyan/30 bg-accent-cyan/5' : 'border-dark-600/30'
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`px-2 py-1 rounded-md text-xs font-medium border ${diff.bg} ${diff.color} ${diff.border}`}>
                      {quest.difficulty}
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="flex items-center gap-1 text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        {quest.estimated_hours}h
                      </span>
                      <span className="flex items-center gap-1 text-accent-gold font-bold">
                        <Zap className="w-3.5 h-3.5" />
                        {quest.xp_reward} XP
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                    {completed && <CheckCircle className="w-5 h-5 text-accent-cyan" />}
                    {quest.name}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">{quest.description}</p>

                  <button
                    onClick={() => toggle(quest.id)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors mb-2"
                  >
                    {expanded[quest.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    {expanded[quest.id] ? 'Hide steps' : `Show ${quest.steps.length} steps`}
                  </button>

                  {expanded[quest.id] && (
                    <ol className="space-y-2 mb-4">
                      {quest.steps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="w-5 h-5 rounded-full bg-dark-700 flex items-center justify-center text-xs text-gray-500 shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}

                  <button
                    onClick={() => completeQuest(quest.id, quest.xp_reward)}
                    disabled={completed}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${
                      completed
                        ? 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 cursor-default'
                        : 'bg-dark-700 text-white hover:bg-dark-600 border border-dark-600/30'
                    }`}
                  >
                    {completed ? 'Completed' : 'Complete Quest'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
