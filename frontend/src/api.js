const API_BASE = '/api';

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err}`);
  }
  return res.json();
}

export const api = {
  // Auth
  getMe: () => fetchJSON(`${API_BASE}/auth/me/`),
  logout: () => fetchJSON(`${API_BASE}/auth/logout/`, { method: 'POST' }),

  // Topics
  getTopics: () => fetchJSON(`${API_BASE}/topics/`),
  getTopic: (slug) => fetchJSON(`${API_BASE}/topics/${slug}/`),

  // Resources
  getChannels: (params = '') => fetchJSON(`${API_BASE}/channels/${params}`),
  getProjects: (params = '') => fetchJSON(`${API_BASE}/projects/${params}`),
  getRoles: () => fetchJSON(`${API_BASE}/roles/`),

  // Avatars
  getAvatars: () => fetchJSON(`${API_BASE}/avatars/`),
  selectAvatar: (avatarId) => fetchJSON(`${API_BASE}/avatars/select/`, { method: 'POST', body: JSON.stringify({ avatar_id: avatarId }) }),

  // Skill Trees
  getSkillTree: (roleSlug) => fetchJSON(`${API_BASE}/skill-trees/${roleSlug}/`),
  completeSkillNode: (nodeId) => fetchJSON(`${API_BASE}/skill-nodes/${nodeId}/complete/`, { method: 'POST' }),

  // Problems (core)
  getProblems: (params = '') => fetchJSON(`${API_BASE}/problems/${params}`),
  getProblem: (slug) => fetchJSON(`${API_BASE}/problems/${slug}/`),
  submitProblem: (data) => fetchJSON(`${API_BASE}/problems/submit/`, { method: 'POST', body: JSON.stringify(data) }),
  getSubmissions: () => fetchJSON(`${API_BASE}/submissions/`),

  // Discussions
  getDiscussions: (params = '') => fetchJSON(`${API_BASE}/discussions/${params}`),
  createDiscussion: (data) => fetchJSON(`${API_BASE}/discussions/create/`, { method: 'POST', body: JSON.stringify(data) }),
  upvoteDiscussion: (id) => fetchJSON(`${API_BASE}/discussions/${id}/upvote/`, { method: 'POST' }),

  // Notes
  getNotes: (params = '') => fetchJSON(`${API_BASE}/notes/${params}`),
  saveNote: (data) => fetchJSON(`${API_BASE}/notes/`, { method: 'POST', body: JSON.stringify(data) }),

  // Bookmarks
  getBookmarks: () => fetchJSON(`${API_BASE}/bookmarks/`),
  addBookmark: (data) => fetchJSON(`${API_BASE}/bookmarks/`, { method: 'POST', body: JSON.stringify(data) }),
  removeBookmark: (data) => fetchJSON(`${API_BASE}/bookmarks/`, { method: 'DELETE', body: JSON.stringify(data) }),

  // Study Plans
  getStudyPlans: () => fetchJSON(`${API_BASE}/study-plans/`),
  getStudyPlan: (slug) => fetchJSON(`${API_BASE}/study-plans/${slug}/`),

  // Daily Challenge
  getDailyChallenge: () => fetchJSON(`${API_BASE}/daily-challenge/`),

  // Study Sessions
  startSession: (data) => fetchJSON(`${API_BASE}/study-sessions/start/`, { method: 'POST', body: JSON.stringify(data) }),
  endSession: (id) => fetchJSON(`${API_BASE}/study-sessions/${id}/end/`, { method: 'POST' }),
  getSessions: () => fetchJSON(`${API_BASE}/study-sessions/`),

  // Gamification
  getProfile: () => fetchJSON(`${API_BASE}/profile/`),
  updateProfile: (data) => fetchJSON(`${API_BASE}/profile/`, { method: 'POST', body: JSON.stringify(data) }),
  getPublicPortfolio: (username) => fetchJSON(`${API_BASE}/portfolio/${encodeURIComponent(username)}/`),
  getBadges: () => fetchJSON(`${API_BASE}/badges/`),
  getQuests: () => fetchJSON(`${API_BASE}/quests/`),
  getLeaderboard: () => fetchJSON(`${API_BASE}/leaderboard/`),
  getStats: () => fetchJSON(`${API_BASE}/stats/`),
  getDashboard: () => fetchJSON(`${API_BASE}/dashboard/`),
  getRecommendations: () => fetchJSON(`${API_BASE}/recommendations/`),\n  getKpis: () => fetchJSON(`${API_BASE}/ops/kpis/`),
  search: (query) => fetchJSON(`${API_BASE}/search/?q=${encodeURIComponent(query)}`),
  visitResource: (data) => fetchJSON(`${API_BASE}/visit/`, { method: 'POST', body: JSON.stringify(data) }),
};
