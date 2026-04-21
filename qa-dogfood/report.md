# Dogfood QA Report

**Target:** http://127.0.0.1:5173 (frontend dev) and http://127.0.0.1:8000 (Django serving build)
**Date:** April 22, 2026
**Scope:** Regression checklist for role cards, public portfolio, global search, recommendations, auth/profile flows. Full site exploratory where possible.
**Tester:** QA Engineer (Hermes Agent)

---

## Executive Summary

| Severity | Count |
|----------|-------|
| 🔴 Critical | 1 |
| 🟠 High | 0 |
| 🟡 Medium | 0 |
| 🔵 Low | 0 |
| **Total** | **1** |

**Overall Assessment:** Application home page renders completely blank, blocking all user flows and features. NO-GO for release.

---

## Issues

### Issue #1: Home page completely blank

| Field | Value |
|-------|-------|
| **Severity** | 🔴 Critical |
| **Category** | Functional / Visual |
| **URL** | http://127.0.0.1:5173/ (also http://127.0.0.1:8000/) |

**Description:**
The page loads successfully (title "RoboGuide — Robotics Software Engineer Path", HTML with #root div and assets), but no content renders. React app fails to populate the DOM. No JavaScript errors in console. Affects both dev server (vite:5173) and production build (Django:8000).

**Steps to Reproduce:**
1. Start frontend dev server: cd frontend && npm run dev -- --host --port 5173
2. Start backend: cd .. && uv run python manage.py runserver 0.0.0.0:8000
3. Navigate to http://127.0.0.1:5173/

**Expected Behavior:**
Home page loads with navigation bar, hero section, role cards or featured content, search bar, etc.

**Actual Behavior:**
Blank white page. DOM shows empty <div id="root"></div>. No interactive elements, text, or images.

**Screenshot:**
MEDIA:/Users/dong/.hermes/cache/screenshots/browser_screenshot_20c513d40a394a54bbcb66294a918f93.png

**Console Errors** (if applicable):
```
No errors or warnings.
```

---

## Issues Summary Table

| # | Title | Severity | Category | URL |
|---|-------|----------|----------|-----|
| 1 | Home page completely blank | 🔴 Critical | Functional/Visual | http://127.0.0.1:5173/ |

## Testing Coverage

### Pages Tested
- Home page (both dev and prod builds)

### Features Tested
- Page load and render

### Not Tested / Out of Scope
- Role cards, public portfolio, global search, recommendations, auth/profile flows — impossible due to blank page (no navigation or elements to interact with).
- API endpoints — not explored as UI blocked.

### Blockers
- Blank home page prevents access to all features.

---

## Notes

Recent git changes: modified App.jsx, Navbar.jsx, Resources.jsx, api.js; new untracked PublicPortfolio.jsx. Likely incomplete sprint work causing render failure.
No JS console errors, suggesting silent failure in React component tree or data fetching.
Recommendation: **NO-GO**. Fix blank page before regression QA. Investigate App.jsx render logic, API connectivity (CORS/proxy?), initial data state.
Kill servers after fix: process kill proc_266e6a3529fa (frontend), proc_6188450e5ed8 (backend).