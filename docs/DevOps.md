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
