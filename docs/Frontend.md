# RoboGuide — Frontend Developer Handbook

> Version: 3.0 (OAuth + Skill Trees + Avatars)  
> Maintainers: Frontend Team  
> Audience: React Engineers, UI Developers

---

## 1. Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | React | 19.x |
| Router | React Router DOM | 6.x |
| Build Tool | Vite | 5.4.x |
| Styling | Tailwind CSS | 4.2.x |
| Icons | Lucide React | latest |

---

## 2. Project Structure

```
frontend/src/
├── api.js                  # All API helpers
├── main.jsx                # Entry point with BrowserRouter
├── App.jsx                 # Route definitions
├── index.css               # Global styles + Tailwind
├── context/
│   └── GameContext.jsx     # Global state (profile, auth, avatars, bookmarks, etc.)
├── components/
│   ├── Layout.jsx          # App shell (navbar + footer)
│   ├── Navbar.jsx          # Top nav with search + auth icons
│   ├── Footer.jsx          # Site footer
│   ├── LoadingScreen.jsx
│   ├── Heatmap.jsx         # GitHub-style activity calendar
│   ├── RolePath.jsx        # Career path cards (fetches from API)
│   ├── Hero.jsx            # Landing hero section
│   ├── Quests.jsx          # Quest list component
│   ├── YouTubeSection.jsx  # YouTube channel grid
│   ├── GitHubSection.jsx   # GitHub project grid
│   └── Leaderboard.jsx     # Leaderboard table
└── pages/
    ├── Dashboard.jsx       # User hub with stats, heatmap, skill progress
    ├── ProblemSet.jsx      # Filterable problem list
    ├── ProblemDetail.jsx   # Full problem page with tabs
    ├── StudyPlans.jsx      # Learning paths
    ├── Resources.jsx       # YouTube + GitHub with filters
    ├── Community.jsx       # Discussions
    ├── LeaderboardPage.jsx # Rankings
    ├── Avatars.jsx         # Avatar collection & selector
    ├── SkillTreePage.jsx   # Visual skill tree per role
    └── Profile.jsx         # User profile, OAuth, settings
```

---

## 3. Routing

| Route | Page | Description |
|-------|------|-------------|
| `/` | Dashboard | Stats, heatmap, daily challenge, topic progress, skill tree progress |
| `/problems` | ProblemSet | Filterable table with difficulty/topic/status |
| `/problems/:slug` | ProblemDetail | Description, hints, solution, discussions, notes |
| `/study-plans` | StudyPlans | Structured paths with week/day breakdown |
| `/resources` | Resources | Tabbed YouTube + GitHub with filters |
| `/community` | Community | Discussion board with upvotes |
| `/leaderboard` | LeaderboardPage | XP rankings |
| `/avatars` | Avatars | Unlock and equip character avatars |
| `/skill-tree/:roleSlug` | SkillTreePage | Visual progression tree for a role |
| `/profile` | Profile | Edit profile, OAuth login/logout, stats |

---

## 4. State Management (GameContext)

```jsx
const {
  profile,          // User profile + streak + counts + selected_role + avatar
  user,             // Django auth user object (null if anonymous)
  isAuthenticated,  // Boolean
  stats,            // Global counts
  badges,           // All badges
  quests,           // All quests
  leaderboard,      // Top 20 entries
  topics,           // All topic categories
  dashboard,        // Heatmap, topic progress, skill_progress, recent submissions
  dailyChallenge,   // Today's problem
  bookmarks,        // Saved items
  avatars,          // All avatars with is_unlocked
  selectRole,       // (roleId) => void
  selectAvatar,     // (avatarId) => void
  submitProblem,    // (problemId, status, notes, time) => void
  toggleBookmark,   // (itemType, itemId) => void
  isBookmarked,     // (itemType, itemId) => boolean
  logout,           // () => void
  showToast,        // (message, type) => void
  refresh,          // () => void — refetch all data
} = useGame();
```

---

## 5. Component Patterns

### Problem List Row
```jsx
<div className="grid grid-cols-12 gap-4 px-6 py-4 items-center">
  <div className="col-span-1">{statusIcon}</div>
  <div className="col-span-5">
    <Link to={`/problems/${slug}`}>{title}</Link>
  </div>
  <div className="col-span-2">
    <DifficultyBadge difficulty={difficulty} />
  </div>
  {/* ... */}
</div>
```

### Tabs (Problem Detail)
```jsx
<div className="flex items-center gap-1 bg-dark-800 border rounded-xl p-1 w-fit">
  {tabs.map(tab => (
    <button
      className={activeTab === tab.key ? 'bg-dark-700 text-white' : 'text-gray-400'}
      onClick={() => setActiveTab(tab.key)}
    >
      {tab.label}
    </button>
  ))}
</div>
```

### Auth-Aware Render
```jsx
const { isAuthenticated, user } = useGame();

{isAuthenticated ? (
  <span>Signed in as {user?.username}</span>
) : (
  <a href="/auth/login/github/">Login with GitHub</a>
)}
```

---

## 6. Common Tasks

### Add a New Page
1. Create `src/pages/NewPage.jsx`
2. Add route in `App.jsx`
3. Add nav link in `Navbar.jsx`

### Add a New API Endpoint
1. Add helper in `src/api.js`
2. Use in component or GameContext

### Style a Difficulty Badge
```jsx
const diffColors = {
  beginner: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  easy: 'text-green-400 ...',
  medium: 'text-yellow-400 ...',
  hard: 'text-red-400 ...',
  expert: 'text-purple-400 ...',
};
```

---

## 7. Build & Dev

```bash
# Development (with API proxy to :8000)
cd frontend && npm run dev

# Production build
cd frontend && npm run build
```

Vite proxy config (in `vite.config.js`):
```javascript
server: {
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true },
    '/auth': { target: 'http://localhost:8000', changeOrigin: true },
  },
}
```

**Important:** The frontend `dist/` folder is served by Django. Run `npm run build` before testing production mode.
