import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Trophy, Zap, Flame, Clock, Github, Linkedin, Copy, Check, Lock, User, TreePine, ChevronRight } from 'lucide-react';

const diffColor = {
  beginner: 'text-emerald-400',
  easy: 'text-green-400',
  medium: 'text-yellow-400',
  hard: 'text-red-400',
  expert: 'text-purple-400',
};

export default function PublicPortfolio() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.getPublicPortfolio(username);
        if (!cancelled) {
          setData(res);
        }
      } catch (err) {
        if (!cancelled) {
          if (String(err.message).includes('403')) {
            setError('This portfolio is private.');
          } else if (String(err.message).includes('404')) {
            setError('Portfolio not found.');
          } else {
            setError('Failed to load portfolio.');
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [username]);

  const shareUrl = useMemo(() => `${window.location.origin}/u/${username}`, [username]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (_err) {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-gray-400">Loading portfolio...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2 text-red-400">
            <Lock className="w-4 h-4" />
            <span className="font-medium">Portfolio unavailable</span>
          </div>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          <Link to="/" className="text-sm text-accent-cyan hover:underline">Return to dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-dark-800 border border-dark-600/30 rounded-3xl p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-dark-700 border border-dark-600/30 flex items-center justify-center text-2xl">
              {data.avatar?.svg_data || <User className="w-6 h-6 text-gray-400" />}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {data.display_name || data.username}
              </h1>
              <p className="text-gray-500 text-sm mt-1">@{data.username}</p>
              {data.bio && <p className="text-gray-300 text-sm mt-3 max-w-2xl">{data.bio}</p>}
            </div>
          </div>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-accent-cyan/10 text-accent-cyan text-xs font-bold hover:bg-accent-cyan/20 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Share Link'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <Stat icon={Zap} label="XP" value={data.xp} />
          <Stat icon={Trophy} label="Solved" value={data.solved_count} />
          <Stat icon={Flame} label="Streak" value={`${data.streak?.current_streak || 0}d`} />
          <Stat icon={Clock} label="Study Time" value={`${data.total_study_minutes || 0}m`} />
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          {data.github_url && (
            <a href={data.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-dark-700 border border-dark-600/30 text-gray-300 hover:text-white">
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
          )}
          {data.linkedin_url && (
            <a href={data.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-dark-700 border border-dark-600/30 text-gray-300 hover:text-white">
              <Linkedin className="w-3.5 h-3.5" /> LinkedIn
            </a>
          )}
          {data.selected_role?.slug && (
            <Link to={`/skill-tree/${data.selected_role.slug}`} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 hover:text-purple-200">
              <TreePine className="w-3.5 h-3.5" />
              {data.selected_role.name}
            </Link>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Badges</h2>
          {data.badges?.length ? (
            <div className="flex flex-wrap gap-2">
              {data.badges.map((badge) => (
                <span key={badge.id} className="text-xs px-2.5 py-1 rounded-md bg-dark-700 border border-dark-600/30 text-gray-300">
                  {badge.icon ? `${badge.icon} ` : ''}
                  {badge.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No badges yet.</p>
          )}
        </section>

        <section className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Completed Quests</h2>
          {data.completed_quests?.length ? (
            <div className="space-y-2">
              {data.completed_quests.slice(0, 6).map((quest) => (
                <div key={quest.id} className="flex items-center justify-between rounded-lg bg-dark-700/40 border border-dark-600/20 px-3 py-2">
                  <span className="text-sm text-gray-200">{quest.name}</span>
                  <span className={`text-xs font-medium capitalize ${diffColor[quest.difficulty] || 'text-gray-400'}`}>
                    {quest.difficulty}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No quests completed yet.</p>
          )}
        </section>
      </div>

      <section className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 mt-6">
        <h2 className="text-lg font-bold text-white mb-4">Recent Submissions</h2>
        {data.recent_submissions?.length ? (
          <div className="space-y-2">
            {data.recent_submissions.map((sub) => (
              <Link
                key={sub.id}
                to={`/problems/${sub.problem_slug}`}
                className="flex items-center justify-between rounded-lg bg-dark-700/40 border border-dark-600/20 px-3 py-2 hover:border-accent-cyan/30"
              >
                <span className="text-sm text-gray-200 truncate pr-3">{sub.problem_title}</span>
                <span className={`text-xs font-medium capitalize ${sub.status === 'solved' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                  {sub.status}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No submissions yet.</p>
        )}
      </section>

      <div className="mt-6 text-right">
        <Link to="/problems" className="inline-flex items-center gap-1 text-sm text-accent-cyan hover:underline">
          Explore Problem Library
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-dark-700/40 border border-dark-600/20 p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-500">{label}</span>
        <Icon className="w-4 h-4 text-accent-cyan" />
      </div>
      <div className="text-lg font-bold text-white">{value}</div>
    </div>
  );
}
