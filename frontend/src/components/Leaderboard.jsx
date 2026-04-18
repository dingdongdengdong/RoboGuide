import { Trophy, Medal, Crown, Zap, TrendingUp } from 'lucide-react';
import { useGame } from '../context/GameContext';

const rankIcons = [Crown, Medal, Medal];
const rankColors = ['text-accent-gold', 'text-gray-300', 'text-orange-400'];

export default function Leaderboard() {
  const { leaderboard } = useGame();

  return (
    <section id="leaderboard" className="py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
            <TrendingUp className="w-3 h-3 text-accent-emerald" />
            Community
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold mb-4">
            <span className="gradient-text">Leaderboard</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Compete with fellow robotics learners. Earn XP by exploring resources and completing quests.
          </p>
        </div>

        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-dark-700/30 border-b border-dark-600/20 text-xs font-medium text-gray-500 uppercase tracking-wider">
            <div className="col-span-2">Rank</div>
            <div className="col-span-5">User</div>
            <div className="col-span-2 text-center">Level</div>
            <div className="col-span-3 text-right">XP</div>
          </div>

          <div className="divide-y divide-dark-600/20">
            {leaderboard.length === 0 && (
              <div className="px-6 py-12 text-center text-gray-500">
                <Trophy className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No entries yet. Start exploring to appear here!</p>
              </div>
            )}
            {leaderboard.map((entry, idx) => {
              const RankIcon = rankIcons[idx] || Trophy;
              const rankColor = rankColors[idx] || 'text-gray-500';
              return (
                <div
                  key={entry.id}
                  className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors ${
                    idx < 3 ? 'bg-dark-700/10' : ''
                  }`}
                >
                  <div className="col-span-2 flex items-center gap-2">
                    <RankIcon className={`w-5 h-5 ${rankColor}`} />
                    <span className="text-sm font-bold text-white">#{entry.rank}</span>
                  </div>
                  <div className="col-span-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-dark-600 to-dark-700 flex items-center justify-center text-xs font-bold text-white border border-dark-600/30">
                        {entry.profile.username.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-300 font-medium truncate">
                        {entry.profile.username}
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm font-bold text-accent-cyan">Lv.{entry.profile.level}</span>
                  </div>
                  <div className="col-span-3 text-right flex items-center justify-end gap-1">
                    <Zap className="w-3.5 h-3.5 text-accent-gold" />
                    <span className="text-sm font-bold text-white">{entry.profile.xp}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
