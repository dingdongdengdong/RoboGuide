import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bot, Menu, X, Zap, Trophy, Search, User, BookOpen, Map, LayoutGrid,
  MessageSquare, BarChart3, TreePine, Settings
} from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { profile, xpProgress, topics, isAuthenticated } = useGame();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Dashboard', href: '/', icon: LayoutGrid },
    { label: 'Problems', href: '/problems', icon: BookOpen },
    { label: 'Study Plans', href: '/study-plans', icon: Map },
    { label: 'Resources', href: '/resources', icon: Zap },
    { label: 'Community', href: '/community', icon: MessageSquare },
    { label: 'Leaderboard', href: '/leaderboard', icon: BarChart3 },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/problems?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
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
          {topics.length > 0 && (
            <div className="max-w-2xl mx-auto mt-3 flex flex-wrap gap-2">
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
