import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Link } from 'react-router-dom';
import { api } from '../api';
import {
  User, Github, LogOut, Globe, BookOpen, Trophy,
  Zap, Map, Award, Flame, Edit2, Check, X, Settings
} from 'lucide-react';

function OAuthButton({ provider, icon: Icon, label, color }) {
  return (
    <a
      href={`/auth/login/${provider}/`}
      className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border font-medium text-sm transition-all ${color}`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </a>
  );
}

export default function Profile() {
  const { profile, user, isAuthenticated, logout, xpProgress, avatars, stats } = useGame();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ display_name: '', bio: '', github_url: '', linkedin_url: '' });

  if (!profile) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-gray-400">Loading profile...</div>
      </div>
    );
  }

  const startEdit = () => {
    setForm({
      display_name: profile.display_name || '',
      bio: profile.bio || '',
      github_url: profile.github_url || '',
      linkedin_url: profile.linkedin_url || '',
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    try {
      await api.updateProfile(form);
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  const currentAvatar = avatars.find(a => a.id === profile.avatar?.id);

  return (
    <div className="min-h-screen pt-24 px-4 pb-12">
      <div className="max-w-3xl mx-auto">
        {/* Profile Card */}
        <div className="bg-dark-800 border border-dark-600 rounded-2xl p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-dark-700 border border-dark-600 flex items-center justify-center overflow-hidden">
                {currentAvatar?.svg_data ? (
                  <div dangerouslySetInnerHTML={{ __html: currentAvatar.svg_data.replace(/width="[^"]*"/, 'width="48"').replace(/height="[^"]*"/, 'height="48"') }} />
                ) : (
                  <User className="w-8 h-8 text-gray-500" />
                )}
              </div>
              <div>
                {editing ? (
                  <input
                    value={form.display_name}
                    onChange={e => setForm({ ...form, display_name: e.target.value })}
                    className="bg-dark-900 border border-dark-600 rounded-lg px-3 py-1 text-white text-lg font-bold focus:outline-none focus:border-accent-cyan"
                    placeholder="Display name"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-white">{profile.display_name || profile.username}</h1>
                )}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-400">@{profile.username}</span>
                  {isAuthenticated && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Verified</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {editing ? (
                <>
                  <button onClick={saveEdit} className="p-2 rounded-lg bg-accent-cyan text-dark-900 hover:bg-accent-cyan/80">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditing(false)} className="p-2 rounded-lg bg-dark-700 text-gray-400 hover:bg-dark-600">
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button onClick={startEdit} className="p-2 rounded-lg bg-dark-700 text-gray-400 hover:bg-dark-600 hover:text-white transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Bio */}
          {editing ? (
            <textarea
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              className="w-full bg-dark-900 border border-dark-600 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-accent-cyan mb-4"
              rows={3}
              placeholder="Tell us about yourself..."
            />
          ) : (
            profile.bio && <p className="text-sm text-gray-400 mb-4">{profile.bio}</p>
          )}

          {/* Social Links */}
          <div className="flex flex-wrap gap-3 mb-4">
            {editing ? (
              <>
                <div className="flex items-center gap-2 bg-dark-900 border border-dark-600 rounded-lg px-3 py-2">
                  <Github className="w-4 h-4 text-gray-400" />
                  <input
                    value={form.github_url}
                    onChange={e => setForm({ ...form, github_url: e.target.value })}
                    className="bg-transparent text-sm text-gray-300 focus:outline-none w-48"
                    placeholder="GitHub URL"
                  />
                </div>
                <div className="flex items-center gap-2 bg-dark-900 border border-dark-600 rounded-lg px-3 py-2">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <input
                    value={form.linkedin_url}
                    onChange={e => setForm({ ...form, linkedin_url: e.target.value })}
                    className="bg-transparent text-sm text-gray-300 focus:outline-none w-48"
                    placeholder="LinkedIn URL"
                  />
                </div>
              </>
            ) : (
              <>
                {profile.github_url && (
                  <a href={profile.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-accent-cyan transition-colors">
                    <Github className="w-4 h-4" /> GitHub
                  </a>
                )}
                {profile.linkedin_url && (
                  <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-accent-cyan transition-colors">
                    <Globe className="w-4 h-4" /> LinkedIn
                  </a>
                )}
              </>
            )}
          </div>

          {/* XP Bar */}
          <div className="bg-dark-900 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent-gold" />
                <span className="text-sm font-bold text-white">Level {profile.level}</span>
              </div>
              <span className="text-xs text-gray-500">{profile.xp} XP</span>
            </div>
            <div className="w-full h-2.5 bg-dark-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full" style={{ width: `${xpProgress}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-1">{Math.ceil((profile.level * 500 - profile.xp) / 500 * 500)} XP to next level</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 text-center">
            <BookOpen className="w-5 h-5 text-accent-cyan mx-auto mb-1" />
            <div className="text-xl font-bold text-white">{profile.solved_count || 0}</div>
            <div className="text-xs text-gray-500">Solved</div>
          </div>
          <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 text-center">
            <Trophy className="w-5 h-5 text-accent-gold mx-auto mb-1" />
            <div className="text-xl font-bold text-white">{profile.badges?.length || 0}</div>
            <div className="text-xs text-gray-500">Badges</div>
          </div>
          <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 text-center">
            <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
            <div className="text-xl font-bold text-white">{profile.streak?.current_streak || 0}</div>
            <div className="text-xs text-gray-500">Day Streak</div>
          </div>
          <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 text-center">
            <Award className="w-5 h-5 text-purple-400 mx-auto mb-1" />
            <div className="text-xl font-bold text-white">{profile.completed_quests?.length || 0}</div>
            <div className="text-xs text-gray-500">Quests</div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Link
            to="/avatars"
            className="flex items-center gap-3 bg-dark-800 border border-dark-600 rounded-xl p-4 hover:border-accent-cyan/50 hover:bg-dark-700 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
              <User className="w-5 h-5 text-accent-cyan" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Change Avatar</h3>
              <p className="text-xs text-gray-500">Unlock and equip new avatars</p>
            </div>
          </Link>
          {profile.selected_role && (
            <Link
              to={`/skill-tree/${profile.selected_role.slug}`}
              className="flex items-center gap-3 bg-dark-800 border border-dark-600 rounded-xl p-4 hover:border-accent-cyan/50 hover:bg-dark-700 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Map className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{profile.selected_role.name} Skill Tree</h3>
                <p className="text-xs text-gray-500">View your progression path</p>
              </div>
            </Link>
          )}
        </div>

        {/* Auth Section */}
        <div className="bg-dark-800 border border-dark-600 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-400" />
            Account
          </h2>

          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Check className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Signed in as {user?.username}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-400">
                Sign in to save your progress across devices and access your profile permanently.
              </p>
              <div className="space-y-2">
                <OAuthButton
                  provider="github"
                  icon={Github}
                  label="Continue with GitHub"
                  color="border-dark-600 bg-dark-900 text-white hover:bg-dark-700"
                />
                <OAuthButton
                  provider="google-oauth2"
                  icon={Globe}
                  label="Continue with Google"
                  color="border-dark-600 bg-dark-900 text-white hover:bg-dark-700"
                />
              </div>
              <p className="text-xs text-gray-600">
                Your anonymous progress will be automatically migrated when you sign in.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
