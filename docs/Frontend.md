# RoboGuide — Frontend Developer Handbook

> Version: 2.0 (LeetCode-style Study Platform)  
> Maintainers: Frontend Team  
> Audience: React Engineers, UI Developers

---

## 1. Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | React | 18.3.1 |
| Router | React Router DOM | 6.24.0 |
| Build Tool | Vite | 5.3.3 |
| Styling | Tailwind CSS | 3.4.6 |
| Icons | Lucide React | 0.400.0 |

---

## 2. Project Structure

```
frontend/src/
├── api.js              # All API helpers
├── main.jsx            # Entry point with BrowserRouter
├── App.jsx             # Route definitions
├── index.css           # Global styles + Tailwind
├── context/
│   └── GameContext.jsx # Global state (profile, problems, bookmarks, etc.)
├── components/
│   ├── Layout.jsx      # App shell (navbar + footer)
│   ├── Navbar.jsx      # Top nav with search
│   ├── Footer.jsx      # Site footer
│   ├── LoadingScreen.jsx
│   └── Heatmap.jsx     # GitHub-style activity calendar
└── pages/
    ├── Dashboard.jsx       # User hub
    ├── ProblemSet.jsx      # Filterable problem list
    ├── ProblemDetail.jsx   # Full problem page
    ├── StudyPlans.jsx      # Learning paths
    ├── Resources.jsx       # YouTube + GitHub
    ├── Community.jsx       # Discussions
    └── LeaderboardPage.jsx # Rankings
```

---

## 3. Routing

| Route | Page | Description |
|-------|------|-------------|
| `/` | Dashboard | Stats, heatmap, daily challenge, topic progress |
| `/problems` | ProblemSet | Filterable table with difficulty/topic/status |
| `/problems/:slug` | ProblemDetail | Description, hints, solution, discussions, notes |
| `/study-plans` | StudyPlans | Structured paths with week/day breakdown |
| `/resources` | Resources | Tabbed YouTube + GitHub with filters |
| `/community` | Community | Discussion board with upvotes |
| `/leaderboard` | LeaderboardPage | XP rankings |

---

## 4. State Management (GameContext)

```jsx
const {
  profile,          // User profile + streak + counts
  dashboard,        // Heatmap, topic progress, recent submissions
  dailyChallenge,   // Today's problem
  bookmarks,        // Saved items
  topics,           // All topic categories
  stats,            // Global counts
  submitProblem,    // (problemId, status, notes, time) => void
  toggleBookmark,   // (itemType, itemId) => void
  isBookmarked,     // (itemType, itemId) => boolean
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
npm run dev

# Production build
npm run build
```

Vite proxy config (in `vite.config.js`):
```javascript
server: {
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true },
  },
}
```
