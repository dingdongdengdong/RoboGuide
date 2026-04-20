import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useGame } from '../context/GameContext';
import { Search, Filter, CheckCircle, Circle, Bookmark, Clock, BarChart3, Zap, BookOpen } from 'lucide-react';

const diffColors = {
  beginner: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  easy: 'text-green-400 bg-green-500/10 border-green-500/20',
  medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  hard: 'text-red-400 bg-red-500/10 border-red-500/20',
  expert: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
};

const statusIcons = {
  solved: <CheckCircle className="w-5 h-5 text-emerald-400" />,
  attempted: <Circle className="w-5 h-5 text-yellow-400" />,
  bookmarked: <Bookmark className="w-5 h-5 text-accent-cyan fill-accent-cyan" />,
};

export default function ProblemSet() {
  const [problems, setProblems] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const { topics, isBookmarked, toggleBookmark } = useGame();

  const search = searchParams.get('search') || '';
  const difficulty = searchParams.get('difficulty') || '';
  const topic = searchParams.get('topic') || '';
  const status = searchParams.get('status') || '';

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (difficulty) params.set('difficulty', difficulty);
    if (topic) params.set('topic', topic);
    if (status) params.set('status', status);
    api.getProblems(params.toString() ? `?${params.toString()}` : '').then(setProblems);
  }, [search, difficulty, topic, status]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Problem Library</h1>
          <p className="text-gray-400 text-sm">Practice robotics concepts hands-on. {problems.length} problems available.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setFilter('search', e.target.value)}
            placeholder="Search problems..."
            className="bg-dark-800 border border-dark-600/30 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan w-64"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <Filter className="w-4 h-4 text-gray-500 mr-1" />
        <FilterPill label="All" active={!difficulty} onClick={() => setFilter('difficulty', '')} />
        {['beginner', 'easy', 'medium', 'hard', 'expert'].map((d) => (
          <FilterPill key={d} label={d} active={difficulty === d} onClick={() => setFilter('difficulty', d)} />
        ))}
        <div className="w-px h-5 bg-dark-600 mx-1" />
        <FilterPill label="All Topics" active={!topic} onClick={() => setFilter('topic', '')} />
        {topics.slice(0, 6).map((t) => (
          <FilterPill key={t.id} label={t.name} active={topic === t.slug} onClick={() => setFilter('topic', t.slug)} />
        ))}
        <div className="w-px h-5 bg-dark-600 mx-1" />
        <FilterPill label="All Status" active={!status} onClick={() => setFilter('status', '')} />
        {['solved', 'attempted', 'bookmarked'].map((s) => (
          <FilterPill key={s} label={s} active={status === s} onClick={() => setFilter('status', s)} />
        ))}
      </div>

      {/* Problem Table */}
      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-dark-700/30 border-b border-dark-600/20 text-xs font-medium text-gray-500 uppercase tracking-wider">
          <div className="col-span-1">Status</div>
          <div className="col-span-5">Title</div>
          <div className="col-span-2">Difficulty</div>
          <div className="col-span-2">Topics</div>
          <div className="col-span-1 text-right">Acceptance</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        <div className="divide-y divide-dark-600/20">
          {problems.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-500">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>No problems match your filters.</p>
            </div>
          )}
          {problems.map((p) => (
            <div key={p.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-dark-700/20 transition-colors">
              <div className="col-span-1 flex items-center gap-2">
                {p.user_status?.status === 'solved' ? statusIcons.solved :
                 p.user_status?.status === 'attempted' ? statusIcons.attempted :
                 <Circle className="w-5 h-5 text-dark-600" />}
              </div>
              <div className="col-span-5">
                <Link to={`/problems/${p.slug}`} className="text-sm font-medium text-white hover:text-accent-cyan transition-colors">
                  {p.title}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-accent-gold" />
                    {p.xp_reward} XP
                  </span>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {p.estimated_minutes}m
                  </span>
                </div>
              </div>
              <div className="col-span-2">
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border capitalize ${diffColors[p.difficulty] || ''}`}>
                  {p.difficulty}
                </span>
              </div>
              <div className="col-span-2">
                <div className="flex flex-wrap gap-1">
                  {p.topics_list?.slice(0, 2).map((t) => (
                    <span key={t.id} className="text-xs px-1.5 py-0.5 rounded bg-dark-700 text-gray-400 border border-dark-600/20">
                      {t.name}
                    </span>
                  ))}
                  {(p.topics_list?.length || 0) > 2 && (
                    <span className="text-xs text-gray-500">+{p.topics_list.length - 2}</span>
                  )}
                </div>
              </div>
              <div className="col-span-1 text-right">
                <span className="text-sm text-gray-400 flex items-center justify-end gap-1">
                  <BarChart3 className="w-3.5 h-3.5" />
                  {p.acceptance_rate}%
                </span>
              </div>
              <div className="col-span-1 text-right">
                <button
                  onClick={() => toggleBookmark('problem', p.id)}
                  className="text-gray-500 hover:text-accent-cyan transition-colors"
                >
                  {isBookmarked('problem', p.id)
                    ? <Bookmark className="w-4 h-4 fill-accent-cyan text-accent-cyan" />
                    : <Bookmark className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
        active
          ? 'bg-accent-cyan/10 border-accent-cyan/40 text-accent-cyan'
          : 'bg-dark-700/30 border-dark-600/30 text-gray-400 hover:text-white hover:border-dark-500'
      }`}
    >
      {label}
    </button>
  );
}
