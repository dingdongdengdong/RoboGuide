import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [stats, setStats] = useState(null);
  const [badges, setBadges] = useState([]);
  const [quests, setQuests] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [topics, setTopics] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [avatars, setAvatars] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const [me, p, s, b, q, l, t, d, dc, bm, av] = await Promise.all([
        api.getMe().catch(() => ({ is_authenticated: false })),
        api.getProfile(),
        api.getStats(),
        api.getBadges(),
        api.getQuests(),
        api.getLeaderboard(),
        api.getTopics(),
        api.getDashboard(),
        api.getDailyChallenge().catch(() => null),
        api.getBookmarks(),
        api.getAvatars().catch(() => []),
      ]);
      setIsAuthenticated(me.is_authenticated);
      setUser(me.user);
      setProfile(p);
      setStats(s);
      setBadges(b);
      setQuests(q);
      setLeaderboard(l);
      setTopics(t);
      setDashboard(d);
      setDailyChallenge(dc);
      setBookmarks(bm);
      setAvatars(av);
    } catch (e) {
      console.error('Failed to load game data', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Handle OAuth redirect instant refresh
    const url = new URL(window.location.href);
    if (url.searchParams.get('auth') === 'success') {
      url.searchParams.delete('auth');
      window.history.replaceState({}, '', url.toString());
      showToast('Welcome back! Syncing your progress...', 'success');
    }
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, [fetchAll, showToast]);

  const selectRole = useCallback(async (roleId) => {
    try {
      const p = await api.updateProfile({ role_id: roleId });
      setProfile(p);
      showToast('Role selected! +50 XP', 'success');
    } catch (e) {
      showToast('Failed to select role', 'error');
    }
  }, [showToast]);

  const selectAvatar = useCallback(async (avatarId) => {
    try {
      const p = await api.selectAvatar(avatarId);
      setProfile(p);
      showToast('Avatar updated!', 'success');
    } catch (e) {
      showToast('Failed to update avatar', 'error');
    }
  }, [showToast]);

  const completeQuest = useCallback(async (questId, xpReward) => {
    try {
      const p = await api.updateProfile({ quest_id: questId });
      setProfile(p);
      showToast(`Quest completed! +${xpReward} XP`, 'success');
    } catch (e) {
      showToast('Failed to complete quest', 'error');
    }
  }, [showToast]);

  const submitProblem = useCallback(async (problemId, status, notes = '', timeSpent = 0) => {
    try {
      const sub = await api.submitProblem({ problem_id: problemId, status, notes, time_spent_minutes: timeSpent });
      const [p, d] = await Promise.all([api.getProfile(), api.getDashboard()]);
      setProfile(p);
      setDashboard(d);
      if (status === 'solved') {
        showToast(`Problem solved! +${sub.problem?.xp_reward || 50} XP`, 'success');
      } else {
        showToast('Progress saved!', 'info');
      }
      return sub;
    } catch (e) {
      showToast('Failed to submit', 'error');
      throw e;
    }
  }, [showToast]);

  const visitChannel = useCallback(async (channelId) => {
    try {
      const p = await api.visitResource({ channel_id: channelId });
      setProfile(p);
    } catch (e) {}
  }, []);

  const visitProject = useCallback(async (projectId) => {
    try {
      const p = await api.visitResource({ project_id: projectId });
      setProfile(p);
    } catch (e) {}
  }, []);

  const toggleBookmark = useCallback(async (itemType, itemId) => {
    try {
      const isBookmarked = bookmarks.some(b => b.item_type === itemType && b.item_id === itemId);
      if (isBookmarked) {
        await api.removeBookmark({ item_type: itemType, item_id: itemId });
        showToast('Removed from bookmarks', 'info');
      } else {
        await api.addBookmark({ item_type: itemType, item_id: itemId });
        showToast('Added to bookmarks', 'success');
      }
      const bm = await api.getBookmarks();
      setBookmarks(bm);
    } catch (e) {
      showToast('Bookmark action failed', 'error');
    }
  }, [bookmarks, showToast]);

  const isBookmarked = useCallback((itemType, itemId) => {
    return bookmarks.some(b => b.item_type === itemType && b.item_id === itemId);
  }, [bookmarks]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
      setIsAuthenticated(false);
      setUser(null);
      showToast('Logged out', 'info');
      window.location.reload();
    } catch (e) {
      showToast('Logout failed', 'error');
    }
  }, [showToast]);

  const xpToNextLevel = profile ? (profile.level * 500) - profile.xp : 0;
  const xpProgress = profile ? ((profile.xp % 500) / 500) * 100 : 0;

  return (
    <GameContext.Provider value={{
      profile, user, isAuthenticated, stats, badges, quests, leaderboard, topics,
      dashboard, dailyChallenge, bookmarks, avatars,
      selectRole, selectAvatar, completeQuest, submitProblem,
      visitChannel, visitProject, toggleBookmark, isBookmarked, logout,
      xpToNextLevel, xpProgress, loading, showToast, refresh: fetchAll
    }}>
      {children}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-6 py-3 rounded-lg font-medium shadow-lg transform transition-all ${
          toast.type === 'success' ? 'bg-emerald-500/90 text-white' :
          toast.type === 'error' ? 'bg-red-500/90 text-white' :
          'bg-dark-700 text-white border border-dark-600'
        }`}>
          {toast.message}
        </div>
      )}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}
