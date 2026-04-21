from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/me/', views.me, name='auth-me'),
    path('auth/logout/', views.logout_view, name='auth-logout'),

    # Avatars
    path('avatars/', views.avatar_list, name='avatar-list'),
    path('avatars/select/', views.select_avatar, name='avatar-select'),

    # Topics
    path('topics/', views.topic_list, name='topic-list'),
    path('topics/<str:slug>/', views.topic_detail, name='topic-detail'),

    # Resources
    path('channels/', views.channel_list, name='channel-list'),
    path('projects/', views.project_list, name='project-list'),
    path('roles/', views.role_list, name='role-list'),

    # Skill Trees
    path('skill-trees/<str:role_slug>/', views.skill_tree, name='skill-tree'),
    path('skill-nodes/<int:node_id>/complete/', views.complete_skill_node, name='complete-skill-node'),

    # Problems (core)
    path('problems/', views.problem_list, name='problem-list'),
    path('problems/submit/', views.submit_problem, name='submit-problem'),
    path('submissions/', views.my_submissions, name='my-submissions'),
    path('problems/<str:slug>/', views.problem_detail, name='problem-detail'),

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

    # Search
    path('search/', views.global_search, name='global-search'),

    # Portfolio
    path('portfolio/<str:username>/', views.public_portfolio, name='public-portfolio'),

    # Recommendations
    path('recommendations/', views.recommendations, name='recommendations'),

    # Gamification & Profile
    path('profile/', views.profile_detail, name='profile-detail'),
    path('badges/', views.badge_list, name='badge-list'),
    path('quests/', views.quest_list, name='quest-list'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    path('stats/', views.stats, name='stats'),
    path('dashboard/', views.dashboard_stats, name='dashboard-stats'),
    path('visit/', views.visit_resource, name='visit-resource'),
]
    path('parts/', views.part_list, name='part-list'),
    path('orders/', views.order_list_create, name='order-list-create'),
    path('orders/<int:pk>/webhook/', views.payment_webhook, name='payment-webhook'),
