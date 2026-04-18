from django.urls import path
from . import views

urlpatterns = [
    # Topics
    path('topics/', views.topic_list, name='topic-list'),
    path('topics/<str:slug>/', views.topic_detail, name='topic-detail'),

    # Resources
    path('channels/', views.channel_list, name='channel-list'),
    path('projects/', views.project_list, name='project-list'),
    path('roles/', views.role_list, name='role-list'),

    # Problems (core study feature)
    path('problems/', views.problem_list, name='problem-list'),
    path('problems/<str:slug>/', views.problem_detail, name='problem-detail'),
    path('problems/submit/', views.submit_problem, name='submit-problem'),
    path('submissions/', views.my_submissions, name='my-submissions'),

    # Discussions
    path('discussions/', views.discussion_list, name='discussion-list'),
    path('discussions/create/', views.create_discussion, name='create-discussion'),
    path('discussions/<int:id>/upvote/', views.upvote_discussion, name='upvote-discussion'),

    # Notes
    path('notes/', views.my_notes, name='my-notes'),

    # Bookmarks
    path('bookmarks/', views.my_bookmarks, name='my-bookmarks'),

    # Study Plans
    path('study-plans/', views.study_plan_list, name='study-plan-list'),
    path('study-plans/<str:slug>/', views.study_plan_detail, name='study-plan-detail'),

    # Daily Challenge
    path('daily-challenge/', views.daily_challenge, name='daily-challenge'),

    # Study Sessions
    path('study-sessions/start/', views.start_study_session, name='start-study-session'),
    path('study-sessions/<int:id>/end/', views.end_study_session, name='end-study-session'),
    path('study-sessions/', views.my_study_sessions, name='my-study-sessions'),

    # Gamification & Profile
    path('profile/', views.profile_detail, name='profile-detail'),
    path('badges/', views.badge_list, name='badge-list'),
    path('quests/', views.quest_list, name='quest-list'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    path('stats/', views.stats, name='stats'),
    path('dashboard/', views.dashboard_stats, name='dashboard-stats'),
    path('visit/', views.visit_resource, name='visit-resource'),
]
