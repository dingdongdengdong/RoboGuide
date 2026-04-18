# RoboGuide — Backend Developer Handbook

> Version: 2.0 (LeetCode-style Study Platform)  
> Maintainers: Backend Team  
> Audience: Django/Python Backend Engineers

---

## 1. Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React SPA │ ──── │  Django API  │ ──── │  SQLite DB  │
│  (frontend) │      │  (roboguide) │      │  (default)  │
└─────────────┘      └──────────────┘      └─────────────┘
       │                    │
       └───── Static ───────┘
```

---

## 2. Data Models (v2)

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

---

## 3. API Endpoints (v2)

All endpoints prefixed with `/api/`.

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

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/` | Rich user dashboard stats |
| GET | `/submissions/` | User's submission history |

---

## 4. Key Business Logic

### XP System
- Select role: +50 XP
- Solve problem: +problem.xp_reward
- Visit resource: +10 XP (once per resource)
- Complete quest: +quest.xp_reward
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

---

## 5. Setup Commands

```bash
# Migrations
python manage.py makemigrations roboguide
python manage.py migrate

# Seed all data
python manage.py seed_roboguide

# Create superuser
python manage.py createsuperuser

# Run server
python manage.py runserver
```

---

## 6. Performance Notes

- Problem list uses `select_related` + pagination-ready queryset
- Dashboard aggregates with `Count` and `Sum` — consider caching for >1K users
- Heatmap data returns 365 days — frontend renders efficiently
- Leaderboard updates on read (not write) to avoid write amplification
