# RoboGuide — QA Engineer Handbook

> Version: 2.0 (LeetCode-style Study Platform)  
> Maintainers: QA Team  
> Audience: QA Engineers, Test Automation Engineers

---

## 1. Testing Strategy

### Testing Pyramid
```
       ┌─────────┐
       │   E2E   │  ← Playwright (15%)
       ├─────────┤
       │  API    │  ← pytest (25%)
       ├─────────┤
       │  Unit   │  ← Jest / pytest (60%)
       └─────────┘
```

---

## 2. Manual Test Cases by Page

### Dashboard (`/`)
| ID | Test Case | Expected |
|----|-----------|----------|
| TC-001 | Load dashboard | Heatmap renders, stats visible, daily challenge shown |
| TC-002 | Daily challenge click | Navigates to problem detail |
| TC-003 | Topic progress bars | Accurate percentages, clickable |
| TC-004 | Recent activity | Shows last 5 submissions |

### Problem Library (`/problems`)
| ID | Test Case | Expected |
|----|-----------|----------|
| TC-010 | Search by title | Results filter in real-time |
| TC-011 | Filter by difficulty | Only matching problems shown |
| TC-012 | Filter by topic | Only problems in topic shown |
| TC-013 | Filter by status | "Solved" shows only solved problems |
| TC-014 | Bookmark toggle | Icon fills, persists on refresh |
| TC-015 | Click problem row | Navigates to `/problems/:slug` |

### Problem Detail (`/problems/:slug`)
| ID | Test Case | Expected |
|----|-----------|----------|
| TC-020 | Mark as solved | Button changes, XP added, toast appears |
| TC-021 | Expand hints | Hint content reveals, multiple hints work |
| TC-022 | Reveal solution | Solution text appears after click |
| TC-023 | Post discussion | Comment appears in list |
| TC-024 | Upvote discussion | Count increases by 1 |
| TC-025 | Save notes | Notes persist on refresh |
| TC-026 | Prerequisites links | Navigate to prerequisite problems |

### Study Plans (`/study-plans`)
| ID | Test Case | Expected |
|----|-----------|----------|
| TC-030 | View plan | Week/day breakdown visible |
| TC-031 | Progress bar | Accurate solved/total percentage |
| TC-032 | Solved checkmarks | Appear next to completed problems |

### Community (`/community`)
| ID | Test Case | Expected |
|----|-----------|----------|
| TC-040 | Post discussion | Appears at top of feed |
| TC-041 | Upvote | Count increments |
| TC-042 | Empty state | Friendly message when no posts |

---

## 3. API Test Cases

```python
# test_problems.py
@pytest.mark.django_db
def test_problem_list_filters(client):
    response = client.get('/api/problems/?difficulty=medium')
    assert response.status_code == 200
    for p in response.data:
        assert p['difficulty'] == 'medium'

@pytest.mark.django_db
def test_submit_problem_awards_xp(client):
    profile = UserProfile.objects.create(username='test', xp=0)
    problem = Problem.objects.create(title='Test', slug='test', xp_reward=50)
    response = client.post('/api/problems/submit/', {
        'problem_id': problem.id,
        'status': 'solved'
    })
    profile.refresh_from_db()
    assert profile.xp == 50
```

---

## 4. Performance Targets

| Metric | Target |
|--------|--------|
| Problem list load | < 300ms |
| Problem detail load | < 200ms |
| Dashboard load | < 500ms |
| Search response | < 100ms |
| LCP | < 2.5s |
| TTI | < 3.5s |

---

## 5. Regression Checklist (Pre-Release)

- [ ] All 22 problems load and render correctly
- [ ] Problem submission updates XP and status
- [ ] Daily challenge rotates daily
- [ ] Streak increments on activity
- [ ] Heatmap shows activity for last 365 days
- [ ] Leaderboard sorts by XP descending
- [ ] Study plans show correct week/day mapping
- [ ] Bookmarks persist across sessions
- [ ] Notes save and load per problem
- [ ] Discussions post and upvote correctly
- [ ] Mobile responsive on all 7 pages
- [ ] No console errors on any page load
