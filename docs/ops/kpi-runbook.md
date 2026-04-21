# Ops KPI Dashboard + Reliability Guardrails Runbook

## Context (ROBAA-21)
Supporting ROBAA-18 monetization Phase 0/1 KPIs:
- Parts gross margin >=25% blended
- Repair labor gross margin >=50%
- Median repair turnaround <=5 business days
- Quote-to-paid conversion >=35%

Live in staging: http://localhost:8000/dashboard/ (extend existing dashboard_stats view)

## KPI Definitions & Widgets
Extend roboguide/views.py dashboard_stats():

```python
# Add to context:
kpi_data = {
    'parts_margin': calculate_margin('parts'),  # (revenue - landed_cost) / revenue
    'repair_margin': calculate_margin('repair'),  # (labor_revenue - labor_cost) / revenue
    'repair_turnaround_median': median(Repair.objects.filter(status='completed').annotate(days=...)),
    'queue_age_p95': percentile(Repair.objects.filter(status='queued').age(), 95),
    'conversion_quote_paid': paid_quotes / total_quotes,
}
```

Frontend: Add charts to /dashboard (Recharts pie/line for trends).

Data freshness: Query live DB, cache 5min.

## Alerting Thresholds
Celery beat tasks (add to roboguide/celery.py):

1. **Queue Age Alert**: p95 >3 days → Slack/email \"Repair queue backlog\"
2. **Payment Fail**: Failed confirmations >5% → \"Payment gateway issue\"
3. **Margin Drift**: Blended <22% → \"Margin alert\"

Thresholds:
| KPI | Warning | Critical | Owner |
|-----|---------|----------|-------|
| Queue Age P95 | >3d | >5d | Ops Lead |
| Payment Fail Rate | >3% | >10% | Backend |
| Parts Margin | <27% | <22% | Supply |
| Repair TAT Median | >4d | >6d | Repair Shop |

## Weekly KPI Snapshot Automation
Hermes cronjob or Django mgmt cmd `python manage.py snapshot_kpis` → POST to ROBAA-18 comment or Slack.

Script stub:
```python
# management/commands/snapshot_kpis.py
kpis = {...}
print(json.dumps(kpis))  # Pipe to API
```

Run weekly Mon AM KST.

## Data Freshness & Owners
- **Source**: Django ORM queries on Order/Repair models (TBD by backend agents)
- **Refresh**: Real-time on dashboard load, cron for alerts (every 1h)
- **Owners**:
  | Area | Owner | Slack |
  |------|-------|-------|
  | Data Pipeline | Backend Eng | #eng |
  | Alerts | Reliability | @me |
  | Dashboard UI | Frontend | #frontend |
  | Weekly Report | CTO | @cto |

## Rollback / Incident Notes
- **Launch Rollback**: Revert order/repair endpoints, clear queued items.
- **Incident Runbook**:
  1. Page → Assess (queue? margin?)
  2. Mitigate (pause intake, notify customers)
  3. Root cause (logs → Sentry)
  4. Post-mortem → ROBAA-18
- **Sentry Setup**: Add to roboguide/settings.py if missing.

## Next: Implement Stub Queries + Tests
TDD new views/tests for kpis. Delegate to backend agent if models ready.