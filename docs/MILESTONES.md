# RoboGuide — Dev Milestones & Handoff Notes

> **Last Updated:** 2026-04-19  
> **Sprint:** Q2 Foundation (OAuth + Skill Trees + Avatars)  
> **Status:** Partially Complete — Several features have backend scaffolding but incomplete frontend integration.  
> **Next Owner:** Successor backend/frontend engineer taking over from here.

---

## 1. What Was Completed in This Sprint

### Backend — Fully Done
| Feature | Status | Notes |
|---------|--------|-------|
| OAuth 2.0 (GitHub + Google) | ✅ | `social-auth-app-django` installed, migrations applied, `AUTHENTICATION_BACKENDS` configured, pipeline includes anonymous profile migration |
| Anonymous → Auth Profile Migration | ✅ | `roboguide/pipeline.py` migrates XP, submissions, streaks, bookmarks, notes, badges, quests on first OAuth login |
| `Avatar` Model + API | ✅ | 8 avatars seeded with unlock_level/unlock_xp. Endpoints: `GET /api/avatars/`, `POST /api/avatars/select/` |
| `SkillNode` + `UserSkillNode` Models | ✅ | 40 skill nodes across 6 role paths. Prerequisite graph, linked resources, position coordinates |
| `SkillNode` API | ✅ | `GET /api/skill-trees/<role_slug>/`, `POST /api/skill-nodes/<id>/complete/` |
| Enhanced `RolePath` | ✅ | `job_titles` (JSON) and `salary_range` fields added, seeded with real data |
| Seed Script Update | ✅ | `seed_roboguide.py` populates avatars + skill trees + enhanced role data |
| Settings.py OAuth Config | ✅ | `SOCIAL_AUTH_*` keys read from env vars. Pipeline includes `migrate_anonymous_profile` |

### Frontend — Fully Done
| Feature | Status | Notes |
|---------|--------|-------|
| Avatar Selector Page (`/avatars`) | ✅ | Grid view with lock/unlock states, rarity badges, SVG/emoji previews, selection |
| Skill Tree Page (`/skill-tree/:roleSlug`) | ✅ | Row-based layout, node cards with status (locked/available/completed), progress bar, linked resources, completion button |
| Profile Page (`/profile`) | ✅ | Editable display name/bio/social URLs, stat cards, OAuth login buttons, logout, quick links to avatars & skill tree |
| Navbar Updates | ✅ | Avatars, Skill Tree, Profile icons added. Mobile menu updated |
| GameContext Auth State | ✅ | Fetches `/api/auth/me/`, tracks `isAuthenticated` + `user`, exposes `logout()` + `selectAvatar()` |
| API Layer Expansion | ✅ | All new endpoints wired in `api.js` |

---

## 2. What Was NOT Completed (With Exact Blockers)

### 🔴 High Priority — Incomplete

#### 2.1 OAuth Frontend Callback Flow
- **What's Missing:** The frontend has login buttons linking to `/auth/login/github/` and `/auth/login/google-oauth2/`, but there is **no handling for the redirect back** after OAuth completes. Django redirects to `/` (SOCIAL_AUTH_LOGIN_REDIRECT_URL), but the SPA doesn't know auth state changed until the next GameContext poll (30s interval).
- **Blocker:** Need a post-login handler — either:
  1. Django redirects to `/?auth=success` and frontend intercepts it to immediately refetch `me`, OR
  2. Use a small popup window for OAuth that posts a message back to the parent window.
- **File to Touch:** `frontend/src/context/GameContext.jsx` (add mount-time auth check), `frontend/src/pages/Profile.jsx` (login button behavior)
- **Risk:** Users see stale anonymous state after login; may refresh manually and lose the "migration succeeded" toast.

#### 2.2 Skill Tree Visual Connections
- **What's Missing:** Nodes are laid out in rows but there are **no SVG connecting lines** between parents/children or prerequisites. The `TreeConnections` component in `SkillTreePage.jsx` returns `null`.
- **Blocker:** Need to measure DOM positions after render and draw SVG `<path>` elements (bezier curves) between nodes. This requires `useRef` + `useLayoutEffect` + `getBoundingClientRect` math.
- **Alternative:** Use a library like `react-flow` or `@xyflow/react` instead of the hand-rolled layout.
- **File to Touch:** `frontend/src/pages/SkillTreePage.jsx`

#### 2.3 Skill Node Completion Tied to Real Progress
- **What's Missing:** Clicking "Mark Complete" on a skill node instantly marks it complete with **no validation** against actual problem solving, resource visiting, or quest completion. The backend `complete_skill_node` view checks prerequisites but doesn't verify the user actually did the linked work.
- **Blocker:** Need to define what "completing" a node means:
  - For `linked_problems`: check if user has `status='solved'` submissions for ALL linked problems
  - For `linked_quests`: check if user has completed the linked quest
  - For `linked_channels`/`linked_projects`: check if user has visited them
- **File to Touch:** `roboguide/views.py` → `complete_skill_node()`
- **Risk:** Users can game the system by clicking through all nodes.

#### 2.4 RolePath Job/Salary Display on Main Pages
- **What's Missing:** `job_titles` and `salary_range` are seeded and returned by API but **never rendered** on the Dashboard, Resources page, or RolePath component (`frontend/src/components/RolePath.jsx`).
- **Blocker:** Pure UI work — add badge chips for job titles and a salary badge to the role cards.
- **File to Touch:** `frontend/src/components/RolePath.jsx`, `frontend/src/pages/Dashboard.jsx`

---

### 🟡 Medium Priority — Incomplete

#### 2.5 Public Portfolio Page (`/u/:username`)
- **What's Missing:** Backend endpoint `GET /api/portfolio/<username>/` exists and serializer `PublicPortfolioSerializer` is ready, but **there is no frontend page** for it.
- **Blocker:** Needs a new route + page component that shows public profile data (solved problems, badges, skill tree progress, avatar). Also needs link-sharing UI (copy URL button).
- **File to Touch:** `frontend/src/App.jsx` (new route), `frontend/src/pages/PublicPortfolio.jsx` (new)

#### 2.6 Global Search Frontend Integration
- **What's Missing:** Backend `GET /api/search/?q=` works and returns mixed results (problems, channels, projects, topics, quests). The Navbar search overlay **only navigates to `/problems?search=`** — it doesn't call the global search API or show live results.
- **Blocker:** Need a search results dropdown/modal that calls `/api/search/` and renders grouped results with icons + deep links.
- **File to Touch:** `frontend/src/components/Navbar.jsx`

#### 2.7 Recommendations Engine Frontend
- **What's Missing:** Backend `GET /api/recommendations/` returns personalized suggestions based on user history. **No frontend component consumes it.**
- **Blocker:** Add a "Recommended for You" section to Dashboard or a dedicated sidebar on ProblemSet.
- **File to Touch:** `frontend/src/pages/Dashboard.jsx`

#### 2.8 Real Customizable Avatars (2D Character System)
- **What's Missing:** Current avatars are emoji placeholders (`🤖`, `🥷`, `👨‍🚀`) with color swatches. The model has `svg_data` but there's **no actual SVG template system** with customizable parts (head, body, accessories).
- **Blocker:** Need designed SVG assets with placeholder slots (`{{primary}}`, `{{secondary}}`) and a color picker UI. Or switch to a library like `@dicebear` for procedurally generated robot avatars.
- **File to Touch:** `frontend/src/pages/Avatars.jsx`, `roboguide/models.py` (Avatar fields)

---

### 🔵 Lower Priority — Backlog

#### 2.9 Study Session Timer UI
- **What's Missing:** Backend supports `StudySession` with `start_session()` / `end_session()`, but frontend has **no active timer** when a user is solving a problem. Users can't track study time.
- **File to Touch:** `frontend/src/pages/ProblemDetail.jsx` (add start/stop timer buttons)

#### 2.10 Discussion Threading & Rich Text
- **What's Missing:** Discussions support `parent_id` for replies but the frontend **renders all comments flat**. No markdown, no code syntax highlighting, no nested indentation.
- **File to Touch:** `frontend/src/pages/Community.jsx`, `frontend/src/pages/ProblemDetail.jsx`

#### 2.11 Portfolio Public/Private Toggle in UI
- **What's Missing:** `UserProfile.portfolio_public` exists but the Profile page has **no toggle** for it.
- **File to Touch:** `frontend/src/pages/Profile.jsx`

#### 2.12 OAuth Environment Variables in Production
- **What's Missing:** `SOCIAL_AUTH_GITHUB_KEY` and `SOCIAL_AUTH_GOOGLE_OAUTH2_KEY` are empty unless env vars are set. **No documentation** on how to create GitHub/Google OAuth apps and configure them.
- **File to Touch:** `docs/DevOps.md` or create `docs/OAUTH_SETUP.md`

---

## 3. Known Issues & Technical Debt

| Issue | Severity | Details |
|-------|----------|---------|
| **Session persistence on mobile Safari** | 🔴 High | iOS Safari aggressively clears cookies. Anonymous users may lose progress. The `request.session.create()` fix helps but isn't bulletproof. OAuth login is the real fix. |
| **Skill tree `y_position` collision** | 🟡 Medium | Nodes with same `y_position` round to the same row and may overlap if too many. The seed script spaces them at 0, 100, 200 but doesn't handle >3 nodes per row gracefully. |
| **`UserSkillNode` unique constraint edge case** | 🟡 Medium | If a user completes a node, then the node gets edited (prerequisites changed), the user's `UserSkillNode` row may become logically inconsistent (completed a node they no longer qualify for). No reconciliation job exists. |
| **Leaderboard recalculation is O(n)** | 🟡 Medium | `leaderboard()` view loops over ALL `UserProfile` objects and updates ranks. With >1000 users this will be slow. Should use a materialized view or periodic celery task. |
| **Frontend `TreeConnections` TODO** | 🟡 Medium | `SkillTreePage.jsx` has a placeholder `TreeConnections` component that returns `null`. This was left as a known gap. |
| **No avatar rarity colors in seed** | 🟢 Low | `Avatar.rarity` field exists but the seed script doesn't set it for most avatars. Frontend handles default `common` gracefully. |
| **CORS in production** | 🟢 Low | `CORS_ALLOWED_ORIGINS` only includes `localhost:5173`. For deployed domain, add the production URL. |

---

## 4. Recommended Next Sprint Priority

### Sprint 1 (Successor's First 2 Weeks) — "Close the OAuth Loop"
1. **OAuth callback handling** — Make auth feel instant after redirect
2. **Skill tree connections** — Add SVG bezier lines between nodes (or adopt `react-flow`)
3. **Node completion validation** — Tie `complete_skill_node` to actual problem/quest/visit status
4. **RolePath job/salary badges** — Surface career data on Dashboard and Resources

### Sprint 2 — "Social & Discovery"
1. **Public portfolio page** (`/u/:username`) — Shareable profile for Career Bridge scenario
2. **Global search UI** — Replace the nav search with real `/api/search/` integration
3. **Recommendations widget** — Add to Dashboard sidebar
4. **Portfolio privacy toggle** — Let users control visibility

### Sprint 3 — "Polish & Depth"
1. **Real avatar SVGs** — Commission or generate proper robot avatar assets
2. **Study session timer** — Active timer in ProblemDetail
3. **Discussion threading** — Nested replies + markdown
4. **OAuth setup docs** — Step-by-step for GitHub/Google app creation

---

## 5. Quick Reference: Files You Will Touch

### If working on OAuth
- `Find_Path_AI/settings.py` — keys, redirect URLs
- `Find_Path_AI/urls.py` — auth routes
- `roboguide/pipeline.py` — migration logic
- `frontend/src/context/GameContext.jsx` — auth state
- `frontend/src/pages/Profile.jsx` — login/logout UI

### If working on Skill Trees
- `roboguide/models.py` — `SkillNode`, `UserSkillNode`
- `roboguide/views.py` — `skill_tree()`, `complete_skill_node()`
- `roboguide/serializers.py` — `SkillNodeSerializer`
- `frontend/src/pages/SkillTreePage.jsx` — visualization
- `roboguide/management/commands/seed_roboguide.py` — tree data

### If working on Avatars
- `roboguide/models.py` — `Avatar`
- `frontend/src/pages/Avatars.jsx` — selector UI
- `roboguide/management/commands/seed_roboguide.py` — avatar data

### If working on Portfolio / Career Bridge
- `roboguide/views.py` — `public_portfolio()`
- `roboguide/serializers.py` — `PublicPortfolioSerializer`
- `frontend/src/App.jsx` — add `/u/:username` route
- `frontend/src/pages/PublicPortfolio.jsx` — new page

---

## 6. Testing Checklist for Successor

Before marking any feature "done," verify:

- [ ] **OAuth:** Log in via GitHub → anonymous XP/level/submissions migrate to authenticated user → `/api/auth/me/` returns `is_authenticated: true`
- [ ] **OAuth:** Log out → `is_authenticated: false` → page refreshes → new anonymous profile created
- [ ] **Skill Tree:** Select a role → visit `/skill-tree/:slug` → root nodes show "available" → complete a root node → child nodes unlock → progress bar updates
- [ ] **Avatars:** Visit `/avatars` → unlocked avatars are selectable → locked avatars show requirements → selection updates navbar/profile
- [ ] **Portfolio:** Visit `/u/<username>` for a public profile → see badges, solved count, skill progress
- [ ] **Search:** Type in navbar search → global search results appear → clicking result navigates correctly

---

*End of Milestone Document*
