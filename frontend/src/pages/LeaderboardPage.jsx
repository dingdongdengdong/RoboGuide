import { Trophy, Medal, Crown, Zap, TrendingUp, Target } from 'lucide-react';
import { useGame } from '../context/GameContext';

const rankIcons = [Crown, Medal, Medal];
const rankColors = ['text-accent-gold', 'text-gray-300', 'text-orange-400'];

export default function LeaderboardPage() {
  const { leaderboard, stats } = useGame();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Leaderboard</h1>
        <p className="text-gray-400">Top robotics learners ranked by XP and problems solved.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-4 text-center">
          <Target className="w-6 h-6 text-accent-cyan mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{stats?.total_problems || 0}</div>
          <div className="text-xs text-gray-500">Total Problems</div>
        </div>
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-4 text-center">
          <Zap className="w-6 h-6 text-accent-gold mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{stats?.active_users || 0}</div>
          <div className="text-xs text-gray-500">Active Learners</div>
        </div>
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-4 text-center">
          <TrendingUp className="w-6 h-6 text-accent-emerald mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{stats?.total_study_plans || 0}</div>
          <div className="text-xs text-gray-500">Study Plans</div>
        </div>
      </div>

      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-dark-700/30 border-b border-dark-600/20 text-xs font-medium text-gray-500 uppercase tracking-wider">
          <div className="col-span-2">Rank</div>
          <div className="col-span-4">User</div>
          <div className="col-span-2 text-center">Solved</div>
          <div className="col-span-2 text-center">Level</div>
          <div className="col-span-2 text-right">XP</div>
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
              <div key={entry.id || idx} className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors ${idx < 3 ? 'bg-dark-700/10' : ''}`}>
                <div className="col-span-2 flex items-center gap-2">
                  <RankIcon className={`w-5 h-5 ${rankColor}`} />
                  <span className="text-sm font-bold text-white">#{entry.rank}</span>
                </div>
                <div className="col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-dark-600 to-dark-700 flex items-center justify-center text-xs font-bold text-white border border-dark-600/30">
                      {entry.username?.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-300 font-medium truncate">{entry.username}</span>
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold text-emerald-400">{entry.solved_count || 0}</span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold text-accent-cyan">Lv.{entry.level}</span>
                </div>
                <div className="col-span-2 text-right flex items-center justify-end gap-1">
                  <Zap className="w-3.5 h-3.5 text-accent-gold" />
                  <span className="text-sm font-bold text-white">{entry.xp}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
