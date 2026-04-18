import os
import mimetypes
from datetime import date, timedelta
from django.http import HttpResponse, FileResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q, Count
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import (
    Topic, YouTubeChannel, GitHubProject, RolePath, Problem, Submission,
    Discussion, Note, Bookmark, StudyPlan, StudyPlanItem, DailyChallenge,
    StudySession, Streak, Badge, Quest, UserProfile, LeaderboardEntry
)
from .serializers import (
    TopicSerializer, YouTubeChannelSerializer, GitHubProjectSerializer, RolePathSerializer,
    ProblemListSerializer, ProblemDetailSerializer, SubmissionSerializer,
    DiscussionSerializer, NoteSerializer, BookmarkSerializer, StudyPlanSerializer,
    DailyChallengeSerializer, StudySessionSerializer, StreakSerializer,
    BadgeSerializer, QuestSerializer, UserProfileSerializer, LeaderboardEntrySerializer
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
    session_id = request.session.session_key or request.session._get_or_create_session_key()
    profile, _ = UserProfile.objects.get_or_create(
        username=f'user_{session_id[:8]}',
        defaults={'xp': 0, 'level': 1}
    )
    # Ensure streak exists
    Streak.objects.get_or_create(user=profile)
    return profile


def record_activity(profile):
    streak, _ = Streak.objects.get_or_create(user=profile)
    streak.record_activity()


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
    channels = YouTubeChannel.objects.all()
    if category:
        channels = channels.filter(category=category)
    if topic:
        channels = channels.filter(topics__slug=topic)
    serializer = YouTubeChannelSerializer(channels, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def project_list(request):
    category = request.query_params.get('category')
    topic = request.query_params.get('topic')
    projects = GitHubProject.objects.all()
    if category:
        projects = projects.filter(category=category)
    if topic:
        projects = projects.filter(topics__slug=topic)
    serializer = GitHubProjectSerializer(projects, many=True)
    return Response(serializer.data)


# ─── Roles ───────────────────────────────────────────────────────────────

@api_view(['GET'])
def role_list(request):
    roles = RolePath.objects.all()
    serializer = RolePathSerializer(roles, many=True)
    return Response(serializer.data)


# ─── Problems (The Core LeetCode-like Feature) ───────────────────────────

@api_view(['GET'])
def problem_list(request):
    difficulty = request.query_params.get('difficulty')
    topic = request.query_params.get('topic')
    search = request.query_params.get('search')
    status = request.query_params.get('status')  # solved, attempted, bookmarked

    problems = Problem.objects.all().annotate(discussions_count=Count('discussions'))

    if difficulty:
        problems = problems.filter(difficulty=difficulty)
    if topic:
        problems = problems.filter(topics__slug=topic)
    if search:
        problems = problems.filter(Q(title__icontains=search) | Q(description__icontains=search))

    # Filter by user status if provided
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
    """Submit a solution attempt for a problem."""
    profile = get_or_create_profile(request)
    data = request.data
    problem = get_object_or_404(Problem, id=data.get('problem_id'))
    status_val = data.get('status', 'attempted')

    submission, created = Submission.objects.update_or_create(
        user=profile,
        problem=problem,
        defaults={
            'status': status_val,
            'notes': data.get('notes', ''),
            'time_spent_minutes': data.get('time_spent_minutes', 0),
        }
    )

    # Update problem stats
    if created or status_val == 'solved':
        problem.total_submissions += 1
        if status_val == 'solved':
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
        # Pick a random problem for today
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
            profile.save()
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
        'active_users': UserProfile.objects.count(),
    })


@api_view(['GET'])
def dashboard_stats(request):
    """Rich dashboard stats for the current user."""
    profile = get_or_create_profile(request)
    streak, _ = Streak.objects.get_or_create(user=profile)

    # Activity heatmap data (last 365 days)
    today = date.today()
    activity_data = {}
    for i in range(365):
        day = today - timedelta(days=i)
        # Count submissions, visits, sessions on this day
        count = profile.submissions.filter(updated_at__date=day).count()
        count += profile.study_sessions.filter(started_at__date=day).count()
        count += profile.visited_channels.filter(visitors=profile, created_at__date=day).count()
        if count > 0:
            activity_data[day.isoformat()] = min(count, 5)  # cap at 5 for heatmap intensity

    # Recent activity
    recent_submissions = SubmissionSerializer(
        profile.submissions.select_related('problem').order_by('-updated_at')[:5],
        many=True
    ).data

    # Topic progress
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

    return Response({
        'profile': UserProfileSerializer(profile).data,
        'streak': StreakSerializer(streak).data,
        'activity_heatmap': activity_data,
        'recent_submissions': recent_submissions,
        'topic_progress': topic_progress,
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
