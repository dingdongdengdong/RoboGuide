# RoboGuide — DevOps Engineer Handbook

> Version: 2.0 (LeetCode-style Study Platform)  
> Maintainers: DevOps / Platform Team  
> Audience: DevOps Engineers, SREs, Platform Engineers

---

## 1. Infrastructure Overview

```
┌─────────────────────────────────────────────┐
│                 Nginx / CDN                  │
│         (SSL termination, static cache)      │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────┴──────────────────────────┐
│              Django (Gunicorn)               │
│  ┌─────────────┐      ┌─────────────────┐  │
│  │  REST API   │      │  React SPA      │  │
│  │  /api/*     │      │  /* (fallback)  │  │
│  └─────────────┘      └─────────────────┘  │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────┴──────────────────────────┐
│              Data Layer                      │
│  ┌─────────────┐      ┌─────────────────┐  │
│  │ PostgreSQL  │      │ Redis (opt)     │  │
│  │ (primary)   │      │ Cache / Sessions│  │
│  └─────────────┘      └─────────────────┘  │
└─────────────────────────────────────────────┘
```

---

## 2. Static Files Strategy

The React SPA is built into `frontend/dist/` and served by Django:

```python
# urls.py
re_path(r'^assets/(?P<path>.*)$', serve, {'document_root': settings.STATICFILES_DIRS[0] / 'assets'})
path('', serve_spa)  # Serves index.html for all routes
```

Vite builds with `base: './'` for relative asset paths.

---

## 3. Docker Compose (Full Stack)

```yaml
version: '3.8'
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: roboguide
      POSTGRES_USER: roboguide
      POSTGRES_PASSWORD: devpassword
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

  backend:
    build: .
    command: gunicorn Find_Path_AI.wsgi:application -b 0.0.0.0:8000 -w 4
    volumes:
      - .:/app
    depends_on:
      - db
      - redis
    env_file:
      - .env

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
      - ./frontend/dist:/var/www/static
    depends_on:
      - backend

volumes:
  pgdata:
```

---

## 4. Scaling Considerations

### Current Load Profile
- ~22 problems, 12 topics, 3 study plans (small dataset)
- API is read-heavy (problem listing, dashboard)
- Write spikes on daily challenge hours

### Caching Strategy
```python
# Cache dashboard stats for 60 seconds
@cache_page(60)
def dashboard_stats(request): ...

# Cache leaderboard for 120 seconds
@cache_page(120)
def leaderboard(request): ...
```

### Database Indexes
```python
# Add to migration or model Meta
class Problem(models.Model):
    class Meta:
        indexes = [
            models.Index(fields=['difficulty']),
            models.Index(fields=['acceptance_rate']),
        ]
```

---

## 5. Monitoring

| Metric | Tool | Alert Threshold |
|--------|------|-----------------|
| API latency | Prometheus | p95 > 500ms |
| Error rate | Sentry | > 1% 5xx |
| Daily active users | Custom dashboard | Track trend |
| DB connections | PostgreSQL metrics | > 80% capacity |

---

## 6. Backup

```bash
# Daily backup cron
0 2 * * * pg_dump roboguide | gzip > /backups/roboguide-$(date +\%Y\%m\%d).sql.gz

# 30-day retention
find /backups -name "roboguide-*.sql.gz" -mtime +30 -delete
```

## 7. Production Environment & Secrets

| Var | Purpose | Example |
|----|---------|---------|
| DEBUG | Debug mode | False |
| SECRET_KEY | Django signing | django-insecure-... (generate new 50+ chars) |
| ALLOWED_HOSTS | Hosts | ['yourdomain.com', 'www.yourdomain.com'] |
| CORS_ALLOWED_ORIGINS | Frontend | ['https://yourdomain.com'] |
| DATABASE_URL | Postgres | postgres://user:pass@host:5432/roboguide |
| REDIS_URL | Cache/Sessions | redis://host:6379/0 |
| SOCIAL_AUTH_GITHUB_KEY | OAuth Client ID | ghapp_... |
| SOCIAL_AUTH_GITHUB_SECRET | OAuth Secret | ghapp_secret_... |
| SOCIAL_AUTH_GOOGLE_OAUTH2_KEY | Google Client ID | ...apps.googleusercontent.com |
| SOCIAL_AUTH_GOOGLE_OAUTH2_SECRET | Google Secret | GOCSPX-... |

**Secrets Management:** Use Railway/Render vars, Doppler, AWS SSM, or 1Password.

## 8. OAuth Setup Guide

### GitHub App
1. Visit https://github.com/settings/apps/new
2. App name: Find_Path_AI (or RoboGuide)
3. Homepage URL: `https://yourdomain.com`
4. User authorization callback URL: `https://yourdomain.com/auth/complete/github/`
5. Copy Client ID/Secret to .env

### Google OAuth
1. https://console.cloud.google.com/apis/credentials/consent
2. New OAuth consent screen → External
3. Create OAuth client (Web application)
4. Authorized redirect URIs: `https://yourdomain.com/auth/complete/google-oauth2/`
5. Copy Client ID/Secret to .env

**Redirect after login:** `SOCIAL_AUTH_LOGIN_REDIRECT_URL=https://yourdomain.com/?auth=success`

## 9. CORS & Security Headers

Update `Find_Path_AI/settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://yourdomain.com",  # Add prod domain
]

ALLOWED_HOSTS = [
    "localhost",
    "127.0.0.1",
    "yourdomain.com",
]

# Production
DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'
```

## 10. Minimal CI Pipeline

File: `.github/workflows/ci.yml`

```yaml
name: CI
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-python@v5
      with:
        python-version: '3.12'
    - run: pipx install black isort ruff
    - run: black --check .
    - run: isort --check .
    - run: ruff check .
  frontend-build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: 20
        cache: 'npm'
    - run: cd frontend && npm ci && CI=true npm run build
  docker-build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - run: docker build -t findpath-ai .
```

## 11. Rollback Procedures

1. `docker compose down --volumes --remove-orphans`
2. `git reset --hard HEAD~1` (dangerous; prefer `git revert <commit>`)
3. `docker compose up -d --build`
4. Verify health: `curl -f http://localhost/api/health/` (add endpoint if missing)
