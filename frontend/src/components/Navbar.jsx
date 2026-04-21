import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bot, Menu, X, Zap, Trophy, Search, User, BookOpen, Map, LayoutGrid,
  MessageSquare, BarChart3, TreePine, Settings, PlayCircle, Github, Tags, ScrollText,
  Box, Wrench
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { api } from '../api';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const { profile, xpProgress, topics, isAuthenticated } = useGame();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Dashboard', href: '/', icon: LayoutGrid },
    { label: 'Problems', href: '/problems', icon: BookOpen },
    { label: 'Study Plans', href: '/study-plans', icon: Map },
    { label: 'Resources', href: '/resources', icon: Zap },
    { label: 'Community', href: '/community', icon: MessageSquare },
    { label: 'Leaderboard', href: '/leaderboard', icon: BarChart3 },\n    { label: 'Parts', href: '/parts', icon: Package },\n    { label: 'Repair', href: '/repair', icon: Wrench },\n  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/problems?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  useEffect(() => {
    if (!searchOpen) return;

    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearchError('');
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError('');
      try {
        const results = await api.search(q);
        if (!cancelled) {
          setSearchResults(results);
        }
      } catch (_err) {
        if (!cancelled) {
          setSearchError('Search failed. Try again.');
          setSearchResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, searchOpen]);

  const groupedResults = searchResults.reduce((acc, item) => {
    const key = item.type || 'other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const searchGroups = [
    { key: 'problem', label: 'Problems', icon: BookOpen },
    { key: 'topic', label: 'Topics', icon: Tags },
    { key: 'channel', label: 'YouTube Channels', icon: PlayCircle },
    { key: 'project', label: 'GitHub Projects', icon: Github },
    { label: 'Leaderboard', href: '/leaderboard', icon: BarChart3 },
    { label: 'Rent Parts', href: '/rent', icon: Box },
    { label: 'Repair', href: '/repair', icon: Wrench },
  ];

  const getResultLink = (item) => {
    if (item.type === 'problem') return `/problems/${item.slug}`;
    if (item.type === 'topic') return `/problems?topic=${encodeURIComponent(item.slug)}`;
    if (item.type === 'channel') return `/resources?tab=youtube&search=${encodeURIComponent(item.title)}`;
    if (item.type === 'project') return `/resources?tab=github&search=${encodeURIComponent(item.title)}`;
    if (item.type === 'quest') return `/community?search=${encodeURIComponent(item.title)}`;
    return '/';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-dark-900/90 backdrop-blur-md border-b border-dark-600/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <Bot className="w-7 h-7 text-accent-cyan group-hover:rotate-12 transition-transform" />
            <span className="text-xl font-bold tracking-tight">
              Robo<span className="text-accent-cyan">Guide</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href || (link.href !== '/' && location.pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'text-accent-cyan bg-accent-cyan/10'
                      : 'text-gray-400 hover:text-white hover:bg-dark-700/50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-8 h-8 rounded-lg bg-dark-700/50 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-all"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              to="/avatars"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                location.pathname === '/avatars' ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-dark-700/50 text-gray-400 hover:text-white hover:bg-dark-600'
              }`}
              title="Avatars"
            >
              <User className="w-4 h-4" />
            </Link>

            {profile?.selected_role && (
              <Link
                to={`/skill-tree/${profile.selected_role.slug}`}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  location.pathname.startsWith('/skill-tree') ? 'bg-purple-500/20 text-purple-400' : 'bg-dark-700/50 text-gray-400 hover:text-white hover:bg-dark-600'
                }`}
                title="Skill Tree"
              >
                <TreePine className="w-4 h-4" />
              </Link>
            )}

            <Link
              to="/profile"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                location.pathname === '/profile' ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-dark-700/50 text-gray-400 hover:text-white hover:bg-dark-600'
              }`}
              title="Profile"
            >
              <Settings className="w-4 h-4" />
            </Link>

            {profile && (
              <div className="flex items-center gap-3 bg-dark-700/50 rounded-full pl-3 pr-4 py-1.5 border border-dark-600/30">
                <User className="w-4 h-4 text-accent-cyan" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">Lv.{profile.level}</span>
                  <div className="w-16 h-1 bg-dark-600 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full" style={{ width: `${xpProgress}%` }} />
                  </div>
                </div>
                <Zap className="w-4 h-4 text-accent-gold" />
                <span className="text-xs font-bold text-accent-gold">{profile.xp} XP</span>
              </div>
            )}
          </div>

          <button className="md:hidden text-gray-300" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className="absolute top-16 left-0 right-0 bg-dark-800 border-b border-dark-600/30 p-4">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems, topics, resources..."
              className="w-full bg-dark-900 border border-dark-600 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-accent-cyan text-dark-900 text-xs font-bold rounded-lg">
              Search
            </button>
          </form>
          <div className="max-w-2xl mx-auto mt-3">
            {searchQuery.trim().length < 2 && topics.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {topics.slice(0, 8).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { navigate(`/problems?topic=${t.slug}`); setSearchOpen(false); }}
                    className="text-xs px-2 py-1 rounded-md bg-dark-700 text-gray-400 hover:text-white border border-dark-600/30 transition-colors"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}

            {searchQuery.trim().length >= 2 && (
              <div className="mt-1 rounded-xl border border-dark-600/30 bg-dark-900/60 overflow-hidden">
                {searching && (
                  <div className="px-3 py-2 text-xs text-gray-500">Searching...</div>
                )}
                {!searching && searchError && (
                  <div className="px-3 py-2 text-xs text-red-400">{searchError}</div>
                )}
                {!searching && !searchError && searchResults.length === 0 && (
                  <div className="px-3 py-2 text-xs text-gray-500">No results found.</div>
                )}

                {!searching && !searchError && searchResults.length > 0 && (
                  <div className="max-h-80 overflow-y-auto">
                    {searchGroups.map((group) => {
                      const rows = groupedResults[group.key] || [];
                      if (!rows.length) return null;
                      return (
                        <div key={group.key} className="border-b border-dark-600/20 last:border-b-0">
                          <div className="px-3 py-2 text-[11px] uppercase tracking-wider text-gray-500 flex items-center gap-1.5 bg-dark-800/40">
                            <group.icon className="w-3.5 h-3.5" />
                            {group.label}
                          </div>
                          {rows.map((item) => (
                            <Link
                              key={`${item.type}-${item.id}`}
                              to={getResultLink(item)}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery('');
                                setSearchResults([]);
                              }}
                              className="block px-3 py-2 hover:bg-dark-700/40 transition-colors border-t border-dark-600/10"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-sm text-white truncate">{item.title}</p>
                                  <p className="text-xs text-gray-500 truncate">{item.match_reason}</p>
                                </div>
                                {item.difficulty && (
                                  <span className="text-[11px] capitalize text-gray-400">{item.difficulty}</span>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {open && (
        <div className="md:hidden bg-dark-800 border-b border-dark-600/30 px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                location.pathname === link.href ? 'text-accent-cyan bg-accent-cyan/10' : 'text-gray-300'
              }`}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          ))}
          <Link to="/avatars" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300">
            <User className="w-4 h-4" /> Avatars
          </Link>
          {profile?.selected_role && (
            <Link to={`/skill-tree/${profile.selected_role.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300">
              <TreePine className="w-4 h-4" /> Skill Tree
            </Link>
          )}
          <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300">
            <Settings className="w-4 h-4" /> Profile
          </Link>
          {profile && (
            <div className="flex items-center gap-2 pt-2 border-t border-dark-600/30 mt-2">
              <Trophy className="w-4 h-4 text-accent-gold" />
              <span className="text-sm text-gray-300">Lv.{profile.level} · {profile.xp} XP</span>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
