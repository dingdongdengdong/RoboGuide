# RoboGuide — Backend Developer Handbook

> Version: 3.0 (OAuth + Skill Trees + Avatars)  
> Maintainers: Backend Team  
> Audience: Django/Python Backend Engineers

---

## 1. Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│   React SPA │ ──── │  Django API  │ ──── │  PostgreSQL 14  │
│  (frontend) │      │  (roboguide) │      │  (production)   │
└─────────────┘      └──────────────┘      └─────────────────┘
       │                    │
       └───── Static ───────┘
```

**Environment-based DB switching:** Set `DATABASE_URL=postgres://...` for PostgreSQL. Unset for SQLite fallback.

---

## 2. Data Models (v3)

### Gamification & Personalization

#### Avatar
| Field | Type | Notes |
|-------|------|-------|
| name | CharField(100) | Display name |
| slug | SlugField(unique) | URL identifier |
| style | CharField(50) | e.g. 'robot', 'ninja', 'astronaut' |
| color_primary | CharField(20) | Hex color |
| color_secondary | CharField(20) | Hex color |
| svg_data | TextField | Inline SVG or emoji |
| unlock_xp | PositiveIntegerField | XP required to unlock |
| unlock_level | PositiveIntegerField | Level required |
| is_default | BooleanField | Given to all new users |
| rarity | CharField(10) | common/rare/epic/legendary |

#### SkillNode
| Field | Type | Notes |
|-------|------|-------|
| name | CharField(200) | Node label |
| slug | SlugField(unique) | URL identifier |
| node_type | Choices | root/skill/micro_topic/quest_gate/project |
| role_path | FK → RolePath | Which career path |
| parent | FK → self (null) | Tree parent |
| prerequisites | M2M → self | Nodes that must be completed first |
| x_position | FloatField | Visual X coord |
| y_position | FloatField | Visual Y coord |
| xp_reward | PositiveIntegerField | XP on completion |
| linked_channels | M2M → YouTubeChannel | Related videos |
| linked_projects | M2M → GitHubProject | Related repos |
| linked_problems | M2M → Problem | Related exercises |
| linked_quests | M2M → Quest | Related quests |

#### UserSkillNode (junction)
| Field | Type | Notes |
|-------|------|-------|
| user | FK → UserProfile | Who |
| node | FK → SkillNode | Which node |
| status | Choices | locked/available/in_progress/completed |
| completed_at | DateTimeField | When finished |
| xp_earned | PositiveIntegerField | XP awarded |

### Core Study Models

#### Problem
| Field | Type | Notes |
|-------|------|-------|
| title | CharField(200) | Problem name |
| slug | SlugField(unique) | URL identifier |
| description | TextField | Full problem statement |
| difficulty | Choices | beginner/easy/medium/hard/expert |
| xp_reward | PositiveIntegerField | XP for solving |
| hints | JSONField | List of hint strings |
| solution | TextField | Detailed solution |
| resources | JSONField | [{title, url, type}] |
| prerequisites | M2M → Problem | Required prior problems |
| topics | M2M → Topic | Categorization |
| acceptance_rate | FloatField | Computed from submissions |

#### Submission
| Field | Type | Notes |
|-------|------|-------|
| user | FK → UserProfile | Who submitted |
| problem | FK → Problem | Which problem |
| status | Choices | solved / attempted / bookmarked |
| notes | TextField | User's notes |
| time_spent_minutes | PositiveIntegerField | Time tracked |

#### StudyPlan / StudyPlanItem
Structured learning paths with problems mapped to specific weeks and days.

#### DailyChallenge
| Field | Type | Notes |
|-------|------|-------|
| date | DateField(unique) | One per day |
| problem | FK → Problem | Today's problem |
| bonus_xp | PositiveIntegerField | Extra reward |

#### Streak
| Field | Type | Notes |
|-------|------|-------|
| current_streak | PositiveIntegerField | Consecutive days |
| longest_streak | PositiveIntegerField | All-time best |
| last_activity_date | DateField | Last activity |

### Community Models
- **Discussion** — Comments on problems/resources with upvotes and replies
- **Note** — Private user notes per problem/resource
- **Bookmark** — Saved items (problems, channels, projects)

### RolePath (Enhanced)
| Field | Type | Notes |
|-------|------|-------|
| name | CharField(100) | Role name |
| slug | SlugField(unique) | URL identifier |
| description | TextField | What this role does |
| skills | JSONField | List of core skills |
| color | CharField(20) | Theme color |
| difficulty | CharField(20) | beginner/intermediate/advanced |
| job_titles | JSONField | Real-world job titles |
| salary_range | CharField(100) | e.g. "$110K - $180K" |

---

## 3. API Endpoints (v3)

All endpoints prefixed with `/api/`.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/me/` | Current user + profile |
| POST | `/auth/logout/` | Log out |

### Avatars
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/avatars/` | All avatars with `is_unlocked` flag |
| POST | `/avatars/select/` | Equip avatar (validates unlock) |

### Skill Trees
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/skill-trees/:role_slug/` | Full tree for a role |
| POST | `/skill-nodes/:id/complete/` | Mark node complete |

### Problems
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/problems/?search=&difficulty=&topic=&status=` | Filterable problem list |
| GET | `/problems/:slug/` | Problem detail with user submission |
| POST | `/problems/submit/` | Submit attempt (solved/attempted) |

### Study
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/study-plans/` | All study plans with progress |
| GET | `/study-plans/:slug/` | Plan detail |
| GET | `/daily-challenge/` | Today's challenge |
| POST | `/study-sessions/start/` | Start a study timer |
| POST | `/study-sessions/:id/end/` | End study timer |

### Community
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/discussions/?problem_id=` | Discussion list |
| POST | `/discussions/create/` | Post discussion |
| POST | `/discussions/:id/upvote/` | Upvote |
| GET/POST | `/notes/` | User notes |
| GET/POST/DELETE | `/bookmarks/` | Bookmarks |

### Discovery
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/search/?q=` | Global search across all content |
| GET | `/recommendations/` | Personalized suggestions |

### Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/portfolio/:username/` | Public profile page data |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/` | Rich user dashboard stats |
| GET | `/submissions/` | User's submission history |
| GET | `/stats/` | Global platform counts |
| GET | `/leaderboard/` | XP rankings |

---

## 4. Key Business Logic

### XP System
- Select role: +50 XP
- Solve problem: +problem.xp_reward
- Visit resource: +10 XP (once per resource)
- Complete quest: +quest.xp_reward
- Complete skill node: +node.xp_reward
- Level up: Every 500 XP

### Streak System
```python
def record_activity(self):
    today = date.today()
    if self.last_activity_date == today: return
    if yesterday: self.current_streak += 1
    else: self.current_streak = 1
    self.longest_streak = max(self.longest_streak, self.current_streak)
```

### Acceptance Rate
```python
def update_acceptance(self):
    self.acceptance_rate = round(
        self.total_accepted / self.total_submissions * 100, 1
    )
```

### Anonymous → Auth Migration
On first OAuth login, `roboguide/pipeline.py::migrate_anonymous_profile()`:
1. Finds anonymous profile by session key
2. Creates/updates authenticated user's profile
3. Migrates: XP, level, badges, quests, channels, projects, submissions, streak, bookmarks, notes
4. Deletes anonymous profile after migration

---

## 5. Setup Commands

```bash
# Virtual environment
source .venv/bin/activate

# Migrations
python manage.py makemigrations roboguide
python manage.py migrate

# Seed all data (avatars, skill trees, roles, problems, etc.)
python manage.py seed_roboguide

# Create superuser
python manage.py createsuperuser

# Run server (PostgreSQL via env var)
DATABASE_URL="postgres://roboguide:roboguide_dev@localhost:5432/roboguide" python manage.py runserver

# Run server (SQLite fallback)
python manage.py runserver
```

---

## 6. OAuth Setup (Required for Production)

Set these environment variables:
```bash
export SOCIAL_AUTH_GITHUB_KEY="your_github_oauth_app_id"
export SOCIAL_AUTH_GITHUB_SECRET="your_github_oauth_app_secret"
export SOCIAL_AUTH_GOOGLE_OAUTH2_KEY="your_google_client_id"
export SOCIAL_AUTH_GOOGLE_OAUTH2_SECRET="your_google_client_secret"
```

GitHub OAuth app callback URL: `http://your-domain/auth/complete/github/`  
Google OAuth callback URL: `http://your-domain/auth/complete/google-oauth2/`

---

## 7. Performance Notes

- Problem list uses `select_related` + pagination-ready queryset
- Dashboard aggregates with `Count` and `Sum` — consider caching for >1K users
- Heatmap data returns 365 days — frontend renders efficiently
- Leaderboard updates on read (not write) to avoid write amplification
- Skill tree queries use `select_related('parent')` for tree traversal
