# RoboGuide — Improvement Scenarios & Virtual Customer Validation

> **Doc Version:** 2.0  
> **Role:** Acting Product Manager  
> **Date:** 2026-04-19  
> **Goal:** Identify high-impact improvement scenarios for RoboGuide and validate them against virtual customer personas representing aspiring robotics engineers.

---

## 1. Executive Summary

RoboGuide has evolved from a **gamified content directory** into a **structured learning platform** with OAuth accounts, visual skill trees, and collectible avatars. While the foundation is solid, several critical gaps remain that block users from fully realizing the platform's value.

**What changed since v1.0:**
- ✅ Skill Trees backend + frontend MVP deployed
- ✅ OAuth 2.0 (GitHub/Google) with anonymous profile migration
- ✅ Avatar system with unlock requirements
- ✅ Career data (`job_titles`, `salary_range`) seeded for all 6 roles
- ⚠️ OAuth callback UX is janky (no instant auth state refresh)
- ⚠️ Skill tree lacks visual connections between nodes
- ⚠️ Node completion is not validated against real progress
- ⚠️ Public portfolio page does not exist yet

---

## 2. Improvement Scenarios

### Scenario 1: Structured Skill-Tree Roadmaps
**Status:** 🟡 Partially Complete

**What's Built:**
- `SkillNode` model with prerequisites, linked resources (problems, quests, channels, projects), and position coordinates
- `UserSkillNode` junction tracking completion status
- Frontend page `/skill-tree/:roleSlug` with node cards, status indicators, progress bar
- 40 nodes seeded across 6 role paths

**What's Missing:**
- ❌ SVG connecting lines between parent/child nodes and prerequisites
- ❌ Node completion is a single button click with **no validation** against linked problems/quests/visits
- ❌ No "skip prerequisite" option for experienced users (Carlos's need)
- ❌ Mobile layout is untested and likely breaks with many nodes per row

**Impact:** ↑ Role selection conversion, ↑ Session duration, ↓ Bounce rate  
**Priority:** 🔴 High (finish the UX polish)

---

### Scenario 2: Unified Smart Search & Tag Cross-Reference
**Status:** 🟡 Partially Complete

**What's Built:**
- Backend `GET /api/search/?q=` returns mixed results (problems, channels, projects, topics, quests)

**What's Missing:**
- ❌ Navbar search overlay only navigates to `/problems?search=` — does not call global search
- ❌ No faceted results UI (grouped by type with icons)
- ❌ No search history or suggestions

**Impact:** ↑ Resource click-through rate, ↑ Quest completion  
**Priority:** 🟡 Medium-High

---

### Scenario 3: Community Hub — Study Groups & Peer Q&A
**Status:** 🔵 Not Started

**Current State:** Discussions exist on problems but are rendered flat. No threading, no markdown, no code highlighting. No study squads or mentor badges.

**Impact:** ↑ Retention (7-day), ↑ NPS, organic content generation  
**Priority:** 🟡 Medium (start with Discord bridge or embedded comment system MVP)

---

### Scenario 4: Embedded "Micro-Labs" (Hands-On Validation)
**Status:** 🔵 Not Started

**Current State:** All learning is still passive (watch video → click link). Problem submissions are self-reported status ("solved"/"attempted") with no verification.

**Impact:** ↑ Quest integrity, ↑ Employer trust in RoboGuide certificates, ↑ User skill confidence  
**Priority:** 🔵 Medium (pilot with 1–2 coding quizzes first)

---

### Scenario 5: Personalization Engine — "My Robotics DNA"
**Status:** 🟡 Partially Complete

**What's Built:**
- Backend `GET /api/recommendations/` returns personalized suggestions based on visited channels, solved problems, selected role

**What's Missing:**
- ❌ No frontend component consumes recommendations
- ❌ Dashboard shows generic content; no "Because you studied X, try Y" section
- ❌ No difficulty calibration per skill branch

**Impact:** ↑ Average XP per session, ↑ Long-term retention  
**Priority:** 🔴 High

---

### Scenario 6: Persistent Accounts & Cross-Device Sync
**Status:** 🟡 Partially Complete

**What's Built:**
- ✅ OAuth 2.0 (GitHub + Google) via `social-auth-app-django`
- ✅ Anonymous profile migration on first login (XP, submissions, streaks, bookmarks, notes, badges, quests)
- ✅ Frontend auth state tracking (`isAuthenticated`, `user`)

**What's Missing:**
- ❌ No instant auth state refresh after OAuth redirect (users see stale anonymous state until next 30s poll)
- ❌ No "Continue as Guest" / "Link Account Later" explicit flow
- ❌ OAuth env setup not documented for new developers

**Impact:** ↑ Retention, ↑ Cross-device usage, enables social features  
**Priority:** 🔴 High (close the loop)

---

### Scenario 7: Career Bridge — From Learning to Employment
**Status:** 🟡 Partially Complete

**What's Built:**
- ✅ `RolePath` has `job_titles` and `salary_range` fields, seeded with real data
- ✅ Backend `GET /api/portfolio/<username>/` with `PublicPortfolioSerializer`

**What's Missing:**
- ❌ No frontend public portfolio page (`/u/:username`)
- ❌ Job titles and salary ranges not displayed on RolePath cards or Dashboard
- ❌ No mock interview quests
- ❌ No portfolio privacy toggle in UI (field exists but hidden)

**Impact:** ↑ User motivation, potential B2B revenue, viral sharing  
**Priority:** 🟡 Medium

---

## 3. Virtual Customer Personas

### Persona A: Alex — The Overwhelmed CS Student
- **Background:** 3rd-year Computer Science, knows Python/C++, never touched ROS.
- **Goal:** Land a robotics internship in 6 months.
- **Pain Point:** "There are 500 GitHub repos for SLAM. I don't know which one is for *me*."
- **Device Usage:** Laptop for coding, phone for watching videos.
- **How RoboGuide serves Alex today:**
  - ✅ Skill trees give him a ordered checklist ("learn Linux → ROS2 → SLAM")
  - ✅ Job titles on roles show him "Robotics Software Engineer" is a real title
  - ❌ No public portfolio to share with recruiters
  - ❌ OAuth redirect feels broken on mobile Safari

### Persona B: Bella — The Transitioning Software Engineer
- **Background:** 2 years as a backend web developer. Wants to switch to autonomous vehicles.
- **Goal:** Build a credible project portfolio and understand the hiring bar.
- **Pain Point:** "I can follow tutorials, but I don't know if my project is 'industry-grade' enough."
- **Device Usage:** Desktop only.
- **How RoboGuide serves Bella today:**
  - ✅ Skill trees act as a transition checklist
  - ✅ Salary ranges give her confidence ($120K–$200K for CV roles)
  - ❌ Cannot share her RoboGuide progress as a portfolio supplement
  - ❌ No recommendations pushing her to the next level automatically

### Persona C: Carlos — The Self-Taught Maker
- **Background:** Built drones from kits, knows soldering and PID tuning. Weak in AI/Deep Learning.
- **Goal:** Add computer vision to his drone for obstacle avoidance.
- **Pain Point:** "Videos are great, but I learn by crashing hardware. I need exercises, not just links."
- **Device Usage:** Tablet in the workshop, laptop for coding.
- **How RoboGuide serves Carlos today:**
  - ✅ "Mechatronics & Hardware Builder" role respects his background
  - ❌ Cannot skip theory prerequisites he already knows
  - ❌ No hands-on labs or simulation previews
  - ❌ Cross-device sync only works if he logs in (OAuth UX is rough)

### Persona D: Diana — The Hardware-First Electronic Engineer
- **Background:** 4 years in PCB design and embedded C. Intimidated by Linux, Docker, and modern ML frameworks.
- **Goal:** Transition to robotics software without losing her hardware edge.
- **Pain Point:** "I feel lost in the software ecosystem. I need a roadmap that respects my hardware background."
- **Device Usage:** Phone during commute, laptop in the evening.
- **How RoboGuide serves Diana today:**
  - ✅ Skill trees show a path from embedded → ROS2 → CV
  - ✅ Role cards show she can become an "Embedded Systems Engineer"
  - ❌ Dashboard doesn't adapt to her hardware background
  - ❌ No personalized "remedial" suggestions when she gets stuck

---

## 4. Validation Matrix: Personas vs. Scenarios (Updated)

| Scenario | Alex (CS Student) | Bella (SWE Transition) | Carlos (Maker) | Diana (Hardware Eng) |
|----------|-------------------|------------------------|----------------|----------------------|
| **1. Skill-Tree Roadmaps** | ✅ Helps, but needs connections | ✅ Great checklist | ⚠️ Needs skip-prereq | ✅ Perfect path |
| **2. Smart Search** | ✅ Backend ready, UI missing | ✅ Backend ready, UI missing | ✅ Backend ready, UI missing | ⚠️ Needs consistent tags |
| **3. Community Hub** | 🔵 Not started | 🔵 Not started | 🔵 Not started | 🔵 Not started |
| **4. Micro-Labs** | 🔵 Not started | 🔵 Not started | 🔵 Not started | 🔵 Not started |
| **5. Personalization** | ⚠️ Backend ready, UI missing | ⚠️ Backend ready, UI missing | ⚠️ Backend ready, UI missing | ⚠️ Backend ready, UI missing |
| **6. Persistent Accounts** | ⚠️ OAuth works, UX is janky | ⚠️ OAuth works, UX is janky | ⚠️ OAuth works, UX is janky | ⚠️ OAuth works, UX is janky |
| **7. Career Bridge** | ⚠️ Data seeded, UI missing | ⚠️ Data seeded, UI missing | ⚠️ Data seeded, UI missing | ⚠️ Data seeded, UI missing |

---

## 5. Synthesis & Prioritized Roadmap

### 5.1 What the Virtual Customers Agreed On
1. **Skill Trees (#1)** and **Persistent Accounts (#6)** have working backends but **need frontend polish** to feel complete.
2. **Career Bridge (#7)** data is in the database but **invisible to users** — the quickest win is surfacing job titles and salary on role cards.
3. **Personalization (#5)** has a working backend endpoint but **zero frontend integration** — another quick win.
4. **Community (#3)** and **Micro-Labs (#4)** are still purely conceptual. Do not start until the above are polished.

### 5.2 Recommended Roadmap (Next 3 Sprints)

#### Sprint 1 — "Polish the Foundation"
- [ ] **OAuth instant refresh** — Fix redirect-to-SPA auth state sync
- [ ] **Skill tree SVG connections** — Draw lines between nodes (or adopt `react-flow`)
- [ ] **Node completion validation** — Tie completion to linked problems/quests/visits
- [ ] **Surface career data** — Show job titles + salary on RolePath cards and Dashboard

#### Sprint 2 — "Discovery & Sharing"
- [ ] **Global search UI** — Replace nav search with real `/api/search/` integration
- [ ] **Recommendations widget** — Add "Recommended for You" to Dashboard
- [ ] **Public portfolio page** (`/u/:username`) — Shareable profile
- [ ] **Portfolio privacy toggle** — Let users control visibility

#### Sprint 3 — "Community & Labs MVP"
- [ ] **Discussion threading** — Nested replies + markdown support
- [ ] **Study session timer** — Active timer in ProblemDetail
- [ ] **Micro-Lab Pilot** — 1 browser-based ROS 2 code quiz (Pyodide)
- [ ] **Discord webhook bridge** — Post quest completions to community channel

---

## 6. Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| **Skill Tree becomes too rigid** | Allow "skip prerequisites" button for experienced users (Carlos) with a warning. |
| **Micro-Labs are too expensive to host** | Use client-side WebAssembly (e.g., Pyodide) for Python quizzes; avoid cloud containers for MVP. |
| **Community becomes toxic/low-quality** | Seed with moderated Discord first; upvote/downvote system before building custom forum. |
| **OAuth scares privacy-conscious makers** | Offer "Continue as Guest" with explicit "Link Account Later" flow. |
| **Job data becomes stale** | Partner with 2–3 robotics hiring managers for quarterly updates rather than scraping. |

---

## 7. Next Steps for the Team

1. **Fix OAuth UX** — The backend is done; the frontend just needs to detect `?auth=success` or use a popup postMessage flow.
2. **Skill Tree Polish** — Either hand-roll SVG connections or adopt `@xyflow/react` for a robust graph UI.
3. **Surface Hidden Data** — `job_titles`, `salary_range`, and `/api/recommendations/` exist but are invisible. Pure UI work.
4. **QA Focus** — Test on mobile Safari (session persistence) and verify anonymous → OAuth migration doesn't lose data.

---

*End of Document*
