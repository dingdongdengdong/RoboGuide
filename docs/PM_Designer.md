# RoboGuide — PM / Designer Handbook

> Version: 2.0 (LeetCode-style Study Platform)  
> Maintainers: PM & Design Team  
> Audience: Product Managers, UX/UI Designers, Brand Designers

---

## 1. Project Overview

RoboGuide is a **gamified robotics study platform** inspired by LeetCode. It helps robotics software engineers discover curated learning resources, solve hands-on study problems, follow structured study plans, and track progress with XP, streaks, and leaderboards.

### 1.1 Product Vision
"The LeetCode for Robotics — where engineers level up by solving real robotics problems."

### 1.2 Key User Flows

#### First-Time Visitor
1. Dashboard → See activity heatmap, daily challenge, stats
2. Problem Library → Browse 22+ problems by topic/difficulty
3. Problem Detail → Read description, attempt solution, check hints
4. Mark as Solved/Attempted → Earn XP
5. Study Plans → Enroll in structured paths (ROS2 Mastery, Perception, Autonomy)
6. Community → Post discussions, upvote

#### Daily Active User
1. Check Daily Challenge on Dashboard
2. Solve a problem or two
3. Track streak and heatmap
4. Climb leaderboard

---

## 2. Design System

### 2.1 Pages
| Page | Route | Purpose |
|------|-------|---------|
| Dashboard | `/` | Hub: stats, heatmap, daily challenge, recent activity |
| Problem Library | `/problems` | Filterable list of all study problems |
| Problem Detail | `/problems/:slug` | Full problem with hints, solution, discussions, notes |
| Study Plans | `/study-plans` | Structured learning paths with progress |
| Resources | `/resources` | YouTube channels + GitHub projects (tabbed) |
| Community | `/community` | Discussion board with upvotes |
| Leaderboard | `/leaderboard` | Rankings by XP and solved count |

### 2.2 Color Palette (unchanged from v1)
| Token | Hex | Usage |
|-------|-----|-------|
| Dark 900 | `#0a0a0f` | Page background |
| Dark 800 | `#12121a` | Card background |
| Accent Cyan | `#00f0ff` | Primary actions |
| Accent Gold | `#ffd700` | XP, streaks, daily challenge |
| Accent Emerald | `#00ff88` | Solved status, success |
| Accent Red | `#ff4757` | YouTube, hard difficulty |

### 2.3 Difficulty Colors
| Level | Color |
|-------|-------|
| Beginner | Emerald |
| Easy | Green |
| Medium | Yellow |
| Hard | Red |
| Expert | Purple |

---

## 3. Content Maintenance

### 3.1 Adding a Problem
1. Django Admin → **Roboguide → Problems**
2. Fill: Title, Slug, Description, Difficulty, XP reward, Hints (JSON list), Solution, Resources (JSON list)
3. Link Topics and Prerequisites
4. Save

### 3.2 Adding a Study Plan
1. Django Admin → **Roboguide → Study plans**
2. Fill: Name, Slug, Description, Icon, Color, Estimated weeks
3. Add Study Plan Items (problems mapped to week/day)
4. Save

### 3.3 Daily Challenge
- Auto-generated daily from random problem
- Can be overridden in admin at **Daily challenges**

---

## 4. Analytics Events

| Event | Trigger |
|-------|---------|
| `problem_solved` | Click "Mark as Solved" |
| `problem_attempted` | Click "Mark as Attempted" |
| `hint_revealed` | Expand hint accordion |
| `solution_revealed` | Click "Reveal Solution" |
| `discussion_posted` | Submit comment |
| `study_plan_started` | View study plan detail |
| `daily_challenge_clicked` | Click daily challenge card |

---

## 5. Release Checklist

- [ ] Problem descriptions are technically accurate
- [ ] All 22 problems have correct prerequisites
- [ ] Study plans have logical week/day ordering
- [ ] Mobile navigation works on all pages
- [ ] Dark mode consistent across all 7 pages
- [ ] Toast notifications appear correctly
- [ ] Bookmark toggle works on problems
