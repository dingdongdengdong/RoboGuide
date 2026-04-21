     1|const API_BASE = '/api';
     2|
     3|async function fetchJSON(url, options = {}) {
     4|  const res = await fetch(url, {
     5|    credentials: 'include',
     6|    headers: { 'Content-Type': 'application/json', ...options.headers },
     7|    ...options,
     8|  });
     9|  if (!res.ok) {
    10|    const err = await res.text();
    11|    throw new Error(`HTTP ${res.status}: ${err}`);
    12|  }
    13|  return res.json();
    14|}
    15|
    16|export const api = {
    17|  // Auth
    18|  getMe: () => fetchJSON(`${API_BASE}/auth/me/`),
    19|  logout: () => fetchJSON(`${API_BASE}/auth/logout/`, { method: 'POST' }),
    20|
    21|  // Topics
    22|  getTopics: () => fetchJSON(`${API_BASE}/topics/`),
    23|  getTopic: (slug) => fetchJSON(`${API_BASE}/topics/${slug}/`),
    24|
    25|  // Resources
    26|  getChannels: (params = '') => fetchJSON(`${API_BASE}/channels/${params}`),
    27|  getProjects: (params = '') => fetchJSON(`${API_BASE}/projects/${params}`),
    28|  getRoles: () => fetchJSON(`${API_BASE}/roles/`),
    29|
    30|  // Avatars
    31|  getAvatars: () => fetchJSON(`${API_BASE}/avatars/`),
    32|  selectAvatar: (avatarId) => fetchJSON(`${API_BASE}/avatars/select/`, { method: 'POST', body: JSON.stringify({ avatar_id: avatarId }) }),
    33|
    34|  // Skill Trees
    35|  getSkillTree: (roleSlug) => fetchJSON(`${API_BASE}/skill-trees/${roleSlug}/`),
    36|  completeSkillNode: (nodeId) => fetchJSON(`${API_BASE}/skill-nodes/${nodeId}/complete/`, { method: 'POST' }),
    37|
    38|  // Problems (core)
    39|  getProblems: (params = '') => fetchJSON(`${API_BASE}/problems/${params}`),
    40|  getProblem: (slug) => fetchJSON(`${API_BASE}/problems/${slug}/`),
    41|  submitProblem: (data) => fetchJSON(`${API_BASE}/problems/submit/`, { method: 'POST', body: JSON.stringify(data) }),
    42|  getSubmissions: () => fetchJSON(`${API_BASE}/submissions/`),
    43|
    44|  // Discussions
    45|  getDiscussions: (params = '') => fetchJSON(`${API_BASE}/discussions/${params}`),
    46|  createDiscussion: (data) => fetchJSON(`${API_BASE}/discussions/create/`, { method: 'POST', body: JSON.stringify(data) }),
    47|  upvoteDiscussion: (id) => fetchJSON(`${API_BASE}/discussions/${id}/upvote/`, { method: 'POST' }),
    48|
    49|  // Notes
    50|  getNotes: (params = '') => fetchJSON(`${API_BASE}/notes/${params}`),
    51|  saveNote: (data) => fetchJSON(`${API_BASE}/notes/`, { method: 'POST', body: JSON.stringify(data) }),
    52|
    53|  // Bookmarks
    54|  getBookmarks: () => fetchJSON(`${API_BASE}/bookmarks/`),
    55|  addBookmark: (data) => fetchJSON(`${API_BASE}/bookmarks/`, { method: 'POST', body: JSON.stringify(data) }),
    56|  removeBookmark: (data) => fetchJSON(`${API_BASE}/bookmarks/`, { method: 'DELETE', body: JSON.stringify(data) }),
    57|
    58|  // Study Plans
    59|  getStudyPlans: () => fetchJSON(`${API_BASE}/study-plans/`),
    60|  getStudyPlan: (slug) => fetchJSON(`${API_BASE}/study-plans/${slug}/`),
    61|
    62|  // Daily Challenge
    63|  getDailyChallenge: () => fetchJSON(`${API_BASE}/daily-challenge/`),
    64|
    65|  // Study Sessions
    66|  startSession: (data) => fetchJSON(`${API_BASE}/study-sessions/start/`, { method: 'POST', body: JSON.stringify(data) }),
    67|  endSession: (id) => fetchJSON(`${API_BASE}/study-sessions/${id}/end/`, { method: 'POST' }),
    68|  getSessions: () => fetchJSON(`${API_BASE}/study-sessions/`),
    69|
    70|  // Gamification
    71|  getProfile: () => fetchJSON(`${API_BASE}/profile/`),
    72|  updateProfile: (data) => fetchJSON(`${API_BASE}/profile/`, { method: 'POST', body: JSON.stringify(data) }),
    73|  getPublicPortfolio: (username) => fetchJSON(`${API_BASE}/portfolio/${encodeURIComponent(username)}/`),
    74|  getBadges: () => fetchJSON(`${API_BASE}/badges/`),
    75|  getQuests: () => fetchJSON(`${API_BASE}/quests/`),
    76|  getLeaderboard: () => fetchJSON(`${API_BASE}/leaderboard/`),
    77|  getStats: () => fetchJSON(`${API_BASE}/stats/`),
    78|  getDashboard: () => fetchJSON(`${API_BASE}/dashboard/`),\n  getRecommendations: () => fetchJSON(`${API_BASE}/recommendations/`),
    79|  search: (query) => fetchJSON(`${API_BASE}/search/?q=${encodeURIComponent(query)}`),
    80|  visitResource: (data) => fetchJSON(`${API_BASE}/visit/`, { method: 'POST', body: JSON.stringify(data) }),
    81|};
    82|