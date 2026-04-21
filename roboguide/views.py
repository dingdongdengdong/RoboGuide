import os
import mimetypes
from datetime import date, timedelta
from django.http import HttpResponse, FileResponse
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import (
    Avatar, Topic, YouTubeChannel, GitHubProject, RolePath, SkillNode, UserSkillNode,
    Problem, Submission, Discussion, Note, Bookmark, StudyPlan, StudyPlanItem,
    DailyChallenge, StudySession, Streak, Badge, Quest, UserProfile, LeaderboardEntry
)
from .serializers import (
    AvatarSerializer, TopicSerializer, YouTubeChannelSerializer, GitHubProjectSerializer,
    RolePathSerializer, SkillNodeSerializer, ProblemListSerializer, ProblemDetailSerializer,
    SubmissionSerializer, DiscussionSerializer, NoteSerializer, BookmarkSerializer,
    StudyPlanSerializer, DailyChallengeSerializer, StudySessionSerializer, StreakSerializer,
    BadgeSerializer, QuestSerializer, UserProfileSerializer, PublicPortfolioSerializer,
    LeaderboardEntrySerializer, UserSerializer, SearchResultSerializer
)

DIST_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'frontend', 'dist')


def serve_spa(request):
    """Serve the React SPA index.html for all non-API routes."""
    path = request.path.lstrip('/')
    file_path = os.path.join(DIST_DIR, path)

    if path and os.path.exists(file_path) and os.path.isfile(file_path):
        content_type, _ = mimetypes.guess_type(file_path)
        return FileResponse(open(file_path, 'rb'), content_type=content_type)

    index_path = os.path.join(DIST_DIR, 'index.html')
    try:
        with open(index_path, 'r', encoding='utf-8') as f:
            content = f.read()
        return HttpResponse(content, content_type='text/html')
    except FileNotFoundError:
        return HttpResponse(
            '<h1>Frontend not built</h1><p>Run <code>npm run build</code> in the frontend directory.</p>',
            content_type='text/html',
            status=500
        )


# ─── Helpers ─────────────────────────────────────────────────────────────

def get_or_create_profile(request):
    """Get or create profile for the current user (authenticated or anonymous)."""
    # Authenticated user
    if request.user.is_authenticated:
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={
                'username': request.user.username,
                'display_name': request.user.get_full_name() or request.user.username,
                'xp': 0,
                'level': 1,
            }
        )
        request._profile = profile
        return profile

    # Anonymous user via session
    if not request.session.session_key:
        request.session.create()
    session_id = request.session.session_key
    profile, _ = UserProfile.objects.get_or_create(
        username=f'user_{session_id[:8]}',
        defaults={'xp': 0, 'level': 1}
    )
    request._profile = profile
    Streak.objects.get_or_create(user=profile)
    return profile


def record_activity(profile):
    streak, _ = Streak.objects.get_or_create(user=profile)
    streak.record_activity()


# ─── Auth ────────────────────────────────────────────────────────────────

@api_view(['GET'])
def me(request):
    """Get current user info and profile."""
    profile = get_or_create_profile(request)
    data = {
        'is_authenticated': request.user.is_authenticated,
        'user': UserSerializer(request.user).data if request.user.is_authenticated else None,
        'profile': UserProfileSerializer(profile).data,
    }
    return Response(data)


@api_view(['POST'])
def logout_view(request):
    from django.contrib.auth import logout
    logout(request)
    return Response({'status': 'logged_out'})


# ─── Avatars ─────────────────────────────────────────────────────────────

@api_view(['GET'])
def avatar_list(request):
    avatars = Avatar.objects.all()
    get_or_create_profile(request)  # ensure profile exists for unlock check
    serializer = AvatarSerializer(avatars, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
def select_avatar(request):
    profile = get_or_create_profile(request)
    avatar_id = request.data.get('avatar_id')
    avatar = get_object_or_404(Avatar, id=avatar_id)
    # Check unlock requirements
    if avatar.unlock_level > profile.level or avatar.unlock_xp > profile.xp:
        return Response({'detail': 'Avatar not unlocked yet'}, status=403)
    profile.avatar = avatar
    profile.save()
    return Response(UserProfileSerializer(profile).data)


# ─── Topics ──────────────────────────────────────────────────────────────

@api_view(['GET'])
def topic_list(request):
    topics = Topic.objects.filter(parent=None).prefetch_related('children')
    serializer = TopicSerializer(topics, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def topic_detail(request, slug):
    topic = get_object_or_404(Topic, slug=slug)
    serializer = TopicSerializer(topic)
    return Response(serializer.data)


# ─── Channels & Projects ─────────────────────────────────────────────────

@api_view(['GET'])
def channel_list(request):
    category = request.query_params.get('category')
    topic = request.query_params.get('topic')
    search = request.query_params.get('search')
    channels = YouTubeChannel.objects.all()
    if category:
        channels = channels.filter(category=category)
    if topic:
        channels = channels.filter(topics__slug=topic)
    if search:
        channels = channels.filter(Q(name__icontains=search) | Q(description__icontains=search))
    serializer = YouTubeChannelSerializer(channels, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def project_list(request):
    category = request.query_params.get('category')
    topic = request.query_params.get('topic')
    search = request.query_params.get('search')
    projects = GitHubProject.objects.all()
    if category:
        projects = projects.filter(category=category)
    if topic:
        projects = projects.filter(topics__slug=topic)
    if search:
        projects = projects.filter(Q(name__icontains=search) | Q(description__icontains=search) | Q(tags__icontains=search))
    serializer = GitHubProjectSerializer(projects, many=True)
    return Response(serializer.data)


# ─── Roles ───────────────────────────────────────────────────────────────

@api_view(['GET'])
def role_list(request):
    roles = RolePath.objects.all()
    serializer = RolePathSerializer(roles, many=True)
    return Response(serializer.data)


# ─── Skill Trees ─────────────────────────────────────────────────────────

@api_view(['GET'])
def skill_tree(request, role_slug):
    """Get the full skill tree for a role path."""
    get_or_create_profile(request)  # ensure profile exists for user_status
    role = get_object_or_404(RolePath, slug=role_slug)
    nodes = SkillNode.objects.filter(role_path=role).select_related('parent')
    serializer = SkillNodeSerializer(nodes, many=True, context={'request': request})
    return Response({
        'role': RolePathSerializer(role).data,
        'nodes': serializer.data,
    })


@api_view(['POST'])
def complete_skill_node(request, node_id):
    """Mark a skill node as completed. Validates linked resources."""
    profile = get_or_create_profile(request)
    node = get_object_or_404(SkillNode, id=node_id)

    # Check prerequisites
    prereq_ids = list(node.prerequisites.values_list('id', flat=True))
    if prereq_ids:
        completed = UserSkillNode.objects.filter(
            user=profile, node_id__in=prereq_ids, status='completed'
        ).count()
        if completed < len(prereq_ids):
            return Response({'detail': 'Prerequisites not completed'}, status=400)

    # Validate linked resources
    missing = []

    linked_problem_ids = list(node.linked_problems.values_list('id', flat=True))
    if linked_problem_ids:
        solved_count = Submission.objects.filter(
            user=profile, problem_id__in=linked_problem_ids, status='solved'
        ).count()
        if solved_count < len(linked_problem_ids):
            missing.append(f'Solve all linked problems ({solved_count}/{len(linked_problem_ids)} done)')

    linked_quest_ids = list(node.linked_quests.values_list('id', flat=True))
    if linked_quest_ids:
        completed_quest_count = profile.completed_quests.filter(id__in=linked_quest_ids).count()
        if completed_quest_count < len(linked_quest_ids):
            missing.append(f'Complete all linked quests ({completed_quest_count}/{len(linked_quest_ids)} done)')

    linked_channel_ids = list(node.linked_channels.values_list('id', flat=True))
    if linked_channel_ids:
        visited_channel_count = profile.visited_channels.filter(id__in=linked_channel_ids).count()
        if visited_channel_count < len(linked_channel_ids):
            missing.append(f'Visit all linked channels ({visited_channel_count}/{len(linked_channel_ids)} done)')

    linked_project_ids = list(node.linked_projects.values_list('id', flat=True))
    if linked_project_ids:
        visited_project_count = profile.visited_projects.filter(id__in=linked_project_ids).count()
        if visited_project_count < len(linked_project_ids):
            missing.append(f'Visit all linked projects ({visited_project_count}/{len(linked_project_ids)} done)')

    if missing:
        return Response({
            'detail': 'Complete the linked resources before finishing this node',
            'missing': missing,
        }, status=400)

    progress, _ = UserSkillNode.objects.update_or_create(
        user=profile,
        node=node,
        defaults={
            'status': 'completed',
            'completed_at': timezone.now(),
            'xp_earned': node.xp_reward,
        }
    )
    profile.add_xp(node.xp_reward)
    record_activity(profile)
    return Response({'status': 'completed', 'xp_earned': node.xp_reward})


# ─── Problems (core study feature) ───────────────────────────────────────

@api_view(['GET'])
def problem_list(request):
    difficulty = request.query_params.get('difficulty')
    topic = request.query_params.get('topic')
    search = request.query_params.get('search')
    status = request.query_params.get('status')

    problems = Problem.objects.all().annotate(discussions_count=Count('discussions'))

    if difficulty:
        problems = problems.filter(difficulty=difficulty)
    if topic:
        problems = problems.filter(topics__slug=topic)
    if search:
        problems = problems.filter(Q(title__icontains=search) | Q(description__icontains=search))

    profile = None
    if status:
        profile = get_or_create_profile(request)
        problem_ids = profile.submissions.filter(status=status).values_list('problem_id', flat=True)
        problems = problems.filter(id__in=problem_ids)

    serializer = ProblemListSerializer(problems.distinct(), many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def problem_detail(request, slug):
    problem = get_object_or_404(Problem, slug=slug)
    serializer = ProblemDetailSerializer(problem, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
def submit_problem(request):
    profile = get_or_create_profile(request)
    data = request.data
    problem = get_object_or_404(Problem, id=data.get('problem_id'))
    status_val = data.get('status', 'attempted')

    existing = Submission.objects.filter(user=profile, problem=problem).first()
    was_solved = existing.status == 'solved' if existing else False

    submission, created = Submission.objects.update_or_create(
        user=profile,
        problem=problem,
        defaults={
            'status': status_val,
            'notes': data.get('notes', ''),
            'time_spent_minutes': data.get('time_spent_minutes', 0),
        }
    )

    if created:
        problem.total_submissions += 1
        if status_val == 'solved':
            problem.total_accepted += 1
            profile.add_xp(problem.xp_reward)
    elif status_val == 'solved' and not was_solved:
        problem.total_accepted += 1
        profile.add_xp(problem.xp_reward)

    problem.update_acceptance()
    record_activity(profile)
    return Response(SubmissionSerializer(submission).data)


# ─── Submissions ─────────────────────────────────────────────────────────

@api_view(['GET'])
def my_submissions(request):
    profile = get_or_create_profile(request)
    subs = profile.submissions.select_related('problem')
    serializer = SubmissionSerializer(subs, many=True)
    return Response(serializer.data)


# ─── Discussions ─────────────────────────────────────────────────────────

@api_view(['GET'])
def discussion_list(request):
    problem_id = request.query_params.get('problem_id')
    channel_id = request.query_params.get('channel_id')
    project_id = request.query_params.get('project_id')

    discussions = Discussion.objects.filter(parent=None)
    if problem_id:
        discussions = discussions.filter(problem_id=problem_id)
    if channel_id:
        discussions = discussions.filter(channel_id=channel_id)
    if project_id:
        discussions = discussions.filter(project_id=project_id)

    serializer = DiscussionSerializer(discussions.select_related('user').prefetch_related('replies'), many=True)
    return Response(serializer.data)


@api_view(['POST'])
def create_discussion(request):
    profile = get_or_create_profile(request)
    data = request.data
    discussion = Discussion.objects.create(
        user=profile,
        content=data.get('content'),
        problem_id=data.get('problem_id') or None,
        channel_id=data.get('channel_id') or None,
        project_id=data.get('project_id') or None,
        parent_id=data.get('parent_id') or None,
    )
    record_activity(profile)
    return Response(DiscussionSerializer(discussion).data)


@api_view(['POST'])
def upvote_discussion(request, id):
    discussion = get_object_or_404(Discussion, id=id)
    discussion.upvotes += 1
    discussion.save()
    return Response({'upvotes': discussion.upvotes})


# ─── Notes ───────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
def my_notes(request):
    profile = get_or_create_profile(request)
    if request.method == 'GET':
        problem_id = request.query_params.get('problem_id')
        notes = profile.notes.all()
        if problem_id:
            notes = notes.filter(problem_id=problem_id)
        serializer = NoteSerializer(notes, many=True)
        return Response(serializer.data)

    data = request.data
    note, _ = Note.objects.update_or_create(
        user=profile,
        problem_id=data.get('problem_id') or None,
        channel_id=data.get('channel_id') or None,
        project_id=data.get('project_id') or None,
        defaults={'content': data.get('content', '')}
    )
    return Response(NoteSerializer(note).data)


# ─── Bookmarks ───────────────────────────────────────────────────────────

@api_view(['GET', 'POST', 'DELETE'])
def my_bookmarks(request):
    profile = get_or_create_profile(request)
    if request.method == 'GET':
        bookmarks = profile.bookmarks.all()
        result = []
        for b in bookmarks:
            item = {'id': b.id, 'type': b.item_type, 'item_id': b.item_id, 'created_at': b.created_at}
            if b.item_type == 'problem':
                p = Problem.objects.filter(id=b.item_id).first()
                if p:
                    item['title'] = p.title
                    item['slug'] = p.slug
                    item['difficulty'] = p.difficulty
            elif b.item_type == 'channel':
                c = YouTubeChannel.objects.filter(id=b.item_id).first()
                if c:
                    item['title'] = c.name
                    item['url'] = c.url
            elif b.item_type == 'project':
                p = GitHubProject.objects.filter(id=b.item_id).first()
                if p:
                    item['title'] = p.name
                    item['url'] = p.url
            result.append(item)
        return Response(result)

    if request.method == 'POST':
        data = request.data
        Bookmark.objects.get_or_create(
            user=profile,
            item_type=data.get('item_type'),
            item_id=data.get('item_id')
        )
        return Response({'status': 'bookmarked'})

    if request.method == 'DELETE':
        data = request.data
        Bookmark.objects.filter(user=profile, item_type=data.get('item_type'), item_id=data.get('item_id')).delete()
        return Response({'status': 'removed'})


# ─── Study Plans ─────────────────────────────────────────────────────────

@api_view(['GET'])
def study_plan_list(request):
    plans = StudyPlan.objects.all()
    serializer = StudyPlanSerializer(plans, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def study_plan_detail(request, slug):
    plan = get_object_or_404(StudyPlan, slug=slug)
    serializer = StudyPlanSerializer(plan, context={'request': request})
    return Response(serializer.data)


# ─── Daily Challenge ─────────────────────────────────────────────────────

@api_view(['GET'])
def daily_challenge(request):
    today = date.today()
    daily = DailyChallenge.objects.filter(date=today).first()

    if not daily:
        problems = Problem.objects.all()
        if problems.exists():
            problem = random.choice(list(problems))
            daily, _ = DailyChallenge.objects.get_or_create(date=today, defaults={'problem': problem, 'bonus_xp': 25})

    if daily:
        serializer = DailyChallengeSerializer(daily, context={'request': request})
        return Response(serializer.data)
    return Response({'detail': 'No daily challenge available'}, status=404)


# ─── Study Sessions ──────────────────────────────────────────────────────

@api_view(['POST'])
def start_study_session(request):
    profile = get_or_create_profile(request)
    data = request.data
    session = StudySession.objects.create(
        user=profile,
        problem_id=data.get('problem_id') or None,
        topic_id=data.get('topic_id') or None,
    )
    return Response(StudySessionSerializer(session).data)


@api_view(['POST'])
def end_study_session(request, id):
    profile = get_or_create_profile(request)
    session = get_object_or_404(StudySession, id=id, user=profile)
    session.end_session()
    record_activity(profile)
    return Response(StudySessionSerializer(session).data)


@api_view(['GET'])
def my_study_sessions(request):
    profile = get_or_create_profile(request)
    sessions = profile.study_sessions.all()[:50]
    serializer = StudySessionSerializer(sessions, many=True)
    return Response(serializer.data)


# ─── Search ──────────────────────────────────────────────────────────────

@api_view(['GET'])
def global_search(request):
    query = request.query_params.get('q', '').strip()
    if not query or len(query) < 2:
        return Response([])

    results = []

    # Problems
    for p in Problem.objects.filter(Q(title__icontains=query) | Q(description__icontains=query))[:5]:
        results.append({
            'type': 'problem',
            'id': p.id,
            'title': p.title,
            'slug': p.slug,
            'description': p.description[:120] + '...',
            'difficulty': p.difficulty,
            'match_reason': 'Problem',
        })

    # Channels
    for c in YouTubeChannel.objects.filter(Q(name__icontains=query) | Q(description__icontains=query) | Q(featured_topics__icontains=query))[:5]:
        results.append({
            'type': 'channel',
            'id': c.id,
            'title': c.name,
            'slug': c.id,
            'description': c.description[:120] + '...',
            'category': c.category,
            'match_reason': 'YouTube Channel',
        })

    # Projects
    for p in GitHubProject.objects.filter(Q(name__icontains=query) | Q(description__icontains=query) | Q(tags__icontains=query))[:5]:
        results.append({
            'type': 'project',
            'id': p.id,
            'title': p.name,
            'slug': p.id,
            'description': p.description[:120] + '...',
            'category': p.category,
            'tags': p.tags[:3],
            'match_reason': 'GitHub Project',
        })

    # Topics
    for t in Topic.objects.filter(Q(name__icontains=query) | Q(description__icontains=query))[:3]:
        results.append({
            'type': 'topic',
            'id': t.id,
            'title': t.name,
            'slug': t.slug,
            'description': t.description[:120] + '...',
            'match_reason': 'Topic',
        })

    # Quests
    for q in Quest.objects.filter(Q(name__icontains=query) | Q(description__icontains=query))[:3]:
        results.append({
            'type': 'quest',
            'id': q.id,
            'title': q.name,
            'slug': q.id,
            'description': q.description[:120] + '...',
            'difficulty': q.difficulty,
            'match_reason': 'Quest',
        })

    return Response(results)


# ─── Portfolio ───────────────────────────────────────────────────────────

@api_view(['GET'])
def public_portfolio(request, username):
    profile = get_object_or_404(UserProfile, username=username)
    if not profile.portfolio_public:
        return Response({'detail': 'Portfolio is private'}, status=403)
    serializer = PublicPortfolioSerializer(profile)
    return Response(serializer.data)


# ─── Recommendations (Personalization) ───────────────────────────────────

@api_view(['GET'])
def recommendations(request):
    """Personalized recommendations based on user history."""
    profile = get_or_create_profile(request)
    recs = []

    # 1. Problems in topics the user has visited but not solved
    visited_topic_ids = list(profile.visited_channels.values_list('topics__id', flat=True)) + \
                        list(profile.visited_projects.values_list('topics__id', flat=True))
    solved_problem_ids = list(profile.submissions.filter(status='solved').values_list('problem_id', flat=True))

    for p in Problem.objects.filter(topics__id__in=visited_topic_ids).exclude(id__in=solved_problem_ids).distinct()[:5]:
        recs.append({
            'type': 'problem',
            'reason': f'Because you explored {p.topics.first().name if p.topics.exists() else "robotics"}',
            'data': ProblemListSerializer(p, context={'request': request}).data,
        })

    # 2. Next quest based on completed quests
    completed_quest_ids = list(profile.completed_quests.values_list('id', flat=True))
    for q in Quest.objects.exclude(id__in=completed_quest_ids)[:3]:
        recs.append({
            'type': 'quest',
            'reason': 'Recommended next quest',
            'data': QuestSerializer(q).data,
        })

    # 3. Skill nodes available to unlock
    if profile.selected_role:
        for node in SkillNode.objects.filter(role_path=profile.selected_role)[:5]:
            prereq_ids = list(node.prerequisites.values_list('id', flat=True))
            completed = UserSkillNode.objects.filter(user=profile, node_id__in=prereq_ids, status='completed').count()
            if (not prereq_ids or completed >= len(prereq_ids)) and not UserSkillNode.objects.filter(user=profile, node=node, status='completed').exists():
                recs.append({
                    'type': 'skill_node',
                    'reason': f'Next skill in {profile.selected_role.name} path',
                    'data': SkillNodeSerializer(node, context={'request': request}).data,
                })

    return Response(recs)


# ─── Profile & Gamification ──────────────────────────────────────────────

@api_view(['GET', 'POST'])
def profile_detail(request):
    profile = get_or_create_profile(request)

    if request.method == 'POST':
        data = request.data
        if 'role_id' in data:
            role = get_object_or_404(RolePath, id=data['role_id'])
            profile.selected_role = role
            profile.add_xp(50)
        if 'badge_id' in data:
            badge = get_object_or_404(Badge, id=data['badge_id'])
            profile.badges.add(badge)
            profile.add_xp(badge.xp_reward)
        if 'quest_id' in data:
            quest = get_object_or_404(Quest, id=data['quest_id'])
            profile.completed_quests.add(quest)
            profile.add_xp(quest.xp_reward)
        if 'channel_id' in data:
            channel = get_object_or_404(YouTubeChannel, id=data['channel_id'])
            profile.visited_channels.add(channel)
            profile.add_xp(10)
        if 'project_id' in data:
            project = get_object_or_404(GitHubProject, id=data['project_id'])
            profile.visited_projects.add(project)
            profile.add_xp(10)
        if 'display_name' in data:
            profile.display_name = data['display_name']
        if 'bio' in data:
            profile.bio = data['bio']
        if 'github_url' in data:
            profile.github_url = data['github_url']
        if 'linkedin_url' in data:
            profile.linkedin_url = data['linkedin_url']
        if 'portfolio_public' in data:
            profile.portfolio_public = data['portfolio_public']
        profile.save()

    serializer = UserProfileSerializer(profile)
    return Response(serializer.data)


@api_view(['GET'])
def badge_list(request):
    badges = Badge.objects.all()
    serializer = BadgeSerializer(badges, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def quest_list(request):
    quests = Quest.objects.all()
    serializer = QuestSerializer(quests, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def leaderboard(request):
    for profile in UserProfile.objects.all():
        LeaderboardEntry.objects.get_or_create(profile=profile)

    entries = LeaderboardEntry.objects.all()[:20]
    for idx, entry in enumerate(entries, 1):
        entry.rank = idx
        entry.save()
    serializer = LeaderboardEntrySerializer(entries, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def stats(request):
    return Response({
        'total_channels': YouTubeChannel.objects.count(),
        'total_projects': GitHubProject.objects.count(),
        'total_roles': RolePath.objects.count(),
        'total_quests': Quest.objects.count(),
        'total_problems': Problem.objects.count(),
        'total_topics': Topic.objects.count(),
        'total_study_plans': StudyPlan.objects.count(),
        'total_skill_nodes': SkillNode.objects.count(),
        'active_users': UserProfile.objects.count(),
    })


@api_view(['GET'])
def dashboard_stats(request):
    """Rich dashboard stats for the current user."""
    profile = get_or_create_profile(request)
    streak, _ = Streak.objects.get_or_create(user=profile)

    today = date.today()
    activity_data = {}
    for i in range(365):
        day = today - timedelta(days=i)
        count = profile.submissions.filter(updated_at__date=day).count()
        count += profile.study_sessions.filter(started_at__date=day).count()
        count += profile.visited_channels.filter(visitors=profile, created_at__date=day).count()
        if count > 0:
            activity_data[day.isoformat()] = min(count, 5)

    recent_submissions = SubmissionSerializer(
        profile.submissions.select_related('problem').order_by('-updated_at')[:5],
        many=True
    ).data

    topic_progress = []
    for topic in Topic.objects.filter(parent=None):
        total_problems = topic.problems.count()
        solved = profile.submissions.filter(problem__topics=topic, status='solved').count()
        topic_progress.append({
            'id': topic.id,
            'name': topic.name,
            'slug': topic.slug,
            'total': total_problems,
            'solved': solved,
            'percentage': round(solved / total_problems * 100, 1) if total_problems > 0 else 0,
        })

    # Skill tree progress
    skill_progress = {}
    if profile.selected_role:
        nodes = SkillNode.objects.filter(role_path=profile.selected_role)
        total_nodes = nodes.count()
        completed_nodes = UserSkillNode.objects.filter(user=profile, node__in=nodes, status='completed').count()
        skill_progress = {
            'role_name': profile.selected_role.name,
            'total_nodes': total_nodes,
            'completed_nodes': completed_nodes,
            'percentage': round(completed_nodes / total_nodes * 100, 1) if total_nodes > 0 else 0,
        }

    return Response({
        'profile': UserProfileSerializer(profile).data,
        'streak': StreakSerializer(streak).data,
        'activity_heatmap': activity_data,
        'recent_submissions': recent_submissions,
        'topic_progress': topic_progress,
        'skill_progress': skill_progress,
        'solved_by_difficulty': {
            'beginner': profile.submissions.filter(problem__difficulty='beginner', status='solved').count(),
            'easy': profile.submissions.filter(problem__difficulty='easy', status='solved').count(),
            'medium': profile.submissions.filter(problem__difficulty='medium', status='solved').count(),
            'hard': profile.submissions.filter(problem__difficulty='hard', status='solved').count(),
            'expert': profile.submissions.filter(problem__difficulty='expert', status='solved').count(),
        },
    })


@api_view(['POST'])
def visit_resource(request):
    profile = get_or_create_profile(request)
    data = request.data
    if 'channel_id' in data:
        channel = get_object_or_404(YouTubeChannel, id=data['channel_id'])
        if channel not in profile.visited_channels.all():
            profile.visited_channels.add(channel)
            profile.add_xp(10)
    if 'project_id' in data:
        project = get_object_or_404(GitHubProject, id=data['project_id'])
        if project not in profile.visited_projects.all():
            profile.visited_projects.add(project)
            profile.add_xp(10)
    profile.save()
    record_activity(profile)
    serializer = UserProfileSerializer(profile)
    return Response(serializer.data)


@api_view(['GET'])
def part_list(request):
    parts = Part.objects.filter(stock_qty__gt=0)
    serializer = PartSerializer(parts, many=True)
    return Response(serializer.data)


@api_view(['GET', 'POST'])
def order_list_create(request):
    profile = get_or_create_profile(request)
    if request.method == 'POST':
        items_data = request.data.pop('items', [])
        subtotal = Decimal('0')
        for item_data in items_data:
            part = get_object_or_404(Part, id=item_data['part'])
            if part.margin < Decimal('0.25'):
                return Response({'error': f"Part {part.sku} below 25% margin ({part.margin:.1%})"}, status=status.HTTP_400_BAD_REQUEST)
            qty = item_data['qty']
            subtotal += part.sell_price * qty
        order = Order.objects.create(
            user=profile,
            subtotal=subtotal,
            tax=subtotal * Decimal('0.1'),  # example 10% tax
            total=subtotal * Decimal('1.1')
        )
        for item_data in items_data:
            part = get_object_or_404(Part, id=item_data['part'])
            OrderItem.objects.create(
                order=order,
                part=part,
                qty=item_data['qty'],
                unit_price=part.sell_price
            )
        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    orders = Order.objects.filter(user=profile).order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def payment_webhook(request, pk):
    order = get_object_or_404(Order, pk=pk)
    data = request.data
    # TODO: verify signature
    if data.get('status') == 'succeeded':
        order.status = 'paid'
        order.payment_intent_id = data.get('payment_intent')
        order.save()
    return Response({'status': 'processed'})
