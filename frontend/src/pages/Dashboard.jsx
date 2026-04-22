import { Link } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useState, useEffect } from 'react';
import { api } from '../api';
import Heatmap from '../components/Heatmap';
import { Target, BookOpen, Zap, Flame, Clock, TrendingUp, Trophy, Star, Calendar, ChevronRight, TreePine, Map, Briefcase, DollarSign, Activity } from 'lucide-react';

const diffColors = {
  beginner: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  easy: 'text-green-400 bg-green-500/10 border-green-500/20',
  medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  hard: 'text-red-400 bg-red-500/10 border-red-500/20',
  expert: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
};

export default function Dashboard() {
  const { profile, dashboard, dailyChallenge, stats, topics } = useGame();
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    api.getRecommendations().then(setRecommendations).catch(() => {});
  }, []);

  if (!dashboard) return null;

  const { streak, activity_heatmap, topic_progress, solved_by_difficulty, recent_submissions } = dashboard;

  const totalSolved = Object.values(solved_by_difficulty).reduce((a, b) => a + b, 0);
  const totalProblems = stats?.total_problems || 22;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome + Stats */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, <span className="gradient-text">{profile?.display_name || profile?.username || 'Roboticist'}</span>
        </h1>
        <p className="text-gray-400">Track your progress, solve problems, and climb the leaderboard.</p>
      </div>

      {/* Selected Role Banner */}
      {profile?.selected_role && (
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-cyan/10 flex items-center justify-center">
              <Map className="w-5 h-5 text-accent-cyan" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Current Path</p>
<p className="text-sm font-bold text-white">{profile.selected_role.name}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {profile.selected_role.job_titles?.slice(0, 2).map((title, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-md bg-dark-800 border border-dark-600/30 text-gray-400 flex items-center gap-1">
                          <Briefcase className="w-2.5 h-2.5" />
                          {title}
                        </span>
                      ))}
                      {profile.selected_role.salary_range && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1">
                          <DollarSign className="w-2.5 h-2.5" />
                          {profile.selected_role.salary_range}
                        </span>
                      )}
                    </div>
    </div>
          </div>
          <Link
            to={`/skill-tree/${profile.selected_role.slug}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-cyan/10 text-accent-cyan text-xs font-medium hover:bg-accent-cyan/20 transition-colors"
          >
            <TreePine className="w-3.5 h-3.5" />
            View Skill Tree
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={BookOpen} label="Solved" value={totalSolved} color="text-emerald-400" />
        <StatCard icon={Target} label="Attempted" value={profile?.attempted_count || 0} color="text-yellow-400" />
        <StatCard icon={Flame} label="Streak" value={`${streak?.current_streak || 0}d`} color="text-orange-400" />
        <StatCard icon={Zap} label="Total XP" value={profile?.xp || 0} color="text-accent-cyan" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Heatmap */}
        <div className="lg:col-span-2">
          <Heatmap data={activity_heatmap} />
        </div>

        {/* Daily Challenge */}
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-accent-gold" />
            <h3 className="text-lg font-bold text-white">Daily Challenge</h3>
          </div>
          {dailyChallenge ? (
            <div>
              <div className={`inline-block px-2 py-0.5 rounded text-xs font-medium border mb-2 ${diffColors[dailyChallenge.problem?.difficulty] || ''}`}>
                {dailyChallenge.problem?.difficulty}
              </div>
              <h4 className="font-bold text-white mb-2">{dailyChallenge.problem?.title}</h4>
              <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                {dailyChallenge.problem?.description?.slice(0, 100)}...
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-accent-gold font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  +{dailyChallenge.bonus_xp} bonus XP
                </span>
                <Link
                  to={`/problems/${dailyChallenge.problem?.slug}`}
                  className="text-sm font-medium text-accent-cyan hover:underline"
                >
                  Solve Now →
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No daily challenge available.</p>
          )}
        </div>
      </div>

      {/* Skill Tree Progress */}
      {dashboard?.skill_progress?.total_nodes > 0 && (
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TreePine className="w-5 h-5 text-purple-400" />
              Skill Tree Progress
            </h3>
            <span className="text-sm font-bold text-white">{dashboard.skill_progress.percentage}%</span>
          </div>
          <div className="w-full h-2.5 bg-dark-700 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-accent-cyan rounded-full transition-all"
              style={{ width: `${dashboard.skill_progress.percentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{dashboard.skill_progress.completed_nodes} / {dashboard.skill_progress.total_nodes} nodes completed</span>
            <span className="text-gray-400">{dashboard.skill_progress.role_name}</span>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Topic Progress */}
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-cyan" />
            Topic Progress
          </h3>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {topic_progress?.map((tp) => (
              <div key={tp.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-300">{tp.name}</span>
                  <span className="text-gray-500 text-xs">{tp.solved}/{tp.total}</span>
                </div>
                <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full transition-all"
                    style={{ width: `${tp.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Solved by Difficulty */}
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-accent-gold" />
            Difficulty Breakdown
          </h3>
          <div className="space-y-3">
            {Object.entries(solved_by_difficulty || {}).map(([diff, count]) => (
              <div key={diff} className="flex items-center justify-between">
                <span className={`text-sm capitalize ${diffColors[diff]?.split(' ')[0] || 'text-gray-400'}`}>{diff}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${diffColors[diff]?.split(' ')[0].replace('text-', 'bg-') || 'bg-gray-600'}`} style={{ width: `${Math.min(count * 20, 100)}%` }} />
                  </div>
                  <span className="text-sm font-bold text-white w-6 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-dark-600/20">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Total Progress</span>
              <span className="text-white font-bold">{Math.round((totalSolved / totalProblems) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden mt-2">
              <div className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full" style={{ width: `${(totalSolved / totalProblems) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent-orange" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {recent_submissions?.length === 0 && (
              <p className="text-sm text-gray-500">No recent activity. Start solving problems!</p>
            )}
            {recent_submissions?.map((sub) => (
              <div key={sub.id} className="flex items-start gap-3 p-3 rounded-xl bg-dark-700/30 border border-dark-600/20">
                <div className={`w-2 h-2 rounded-full mt-1.5 ${sub.status === 'solved' ? 'bg-emerald-400' : 'bg-yellow-400'}`} />
                <div className="flex-1 min-w-0">
                  <Link to={`/problems/${sub.problem_slug}`} className="text-sm font-medium text-white hover:text-accent-cyan truncate block">
                    {sub.problem_title}
                  </Link>
                  <span className={`text-xs capitalize ${sub.status === 'solved' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                    {sub.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
      </div>
    </div>

    {/* Recommendations */}
{recommendations.length > 0 && (
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-accent-purple" />
            <h3 className="text-lg font-bold text-white">Recommended for You</h3>
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {recommendations.map((rec, i) => (
              <Link 
                key={i}
                to={`/problems/${rec.slug || rec.id}` || '#'}
                className="block p-3 rounded-xl bg-dark-700/30 border border-dark-600/20 hover:bg-dark-600/30 transition-all"
              >
                <div className="font-medium text-white mb-1 line-clamp-2">{rec.title}</div>
                <div className="text-xs text-gray-400 capitalize">{rec.type || rec.category}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-accent-gold" />
          <h3 className="text-lg font-bold text-white"></h3>
        </div>

      </div>
    {/* Quick Actions */}<div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickActionCard to="/problems" icon={BookOpen} label="Problem Library" desc={`${totalProblems} problems`} color="cyan" />
        <QuickActionCard to="/study-plans" icon={Target} label="Study Plans" desc="3 guided paths" color="purple" />
        <QuickActionCard to="/resources" icon={Star} label="Resources" desc="Channels & repos" color="gold" />
        <QuickActionCard to="/community" icon={TrendingUp} label="Community" desc="Join discussions" color="emerald" />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-4 card-hover">
      <div className="flex items-center justify-between mb-2">
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function QuickActionCard({ to, icon: Icon, label, desc, color }) {
  const colorMap = {
    cyan: 'hover:border-accent-cyan/30 hover:bg-accent-cyan/5',
    purple: 'hover:border-accent-purple/30 hover:bg-accent-purple/5',
    gold: 'hover:border-accent-gold/30 hover:bg-accent-gold/5',
    emerald: 'hover:border-accent-emerald/30 hover:bg-accent-emerald/5',
  };
  return (
    <Link to={to} className={`flex items-center gap-4 p-4 bg-dark-800 border border-dark-600/30 rounded-2xl transition-all ${colorMap[color]}`}>
      <div className="w-10 h-10 rounded-xl bg-dark-700 flex items-center justify-center">
        <Icon className="w-5 h-5 text-gray-300" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-bold text-white">{label}</div>
        <div className="text-xs text-gray-500">{desc}</div>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-600" />
    </Link>
  );
}
