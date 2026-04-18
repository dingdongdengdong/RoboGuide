from rest_framework import serializers
from .models import (
    Topic, YouTubeChannel, GitHubProject, RolePath, Problem, Submission,
    Discussion, Note, Bookmark, StudyPlan, StudyPlanItem, DailyChallenge,
    StudySession, Streak, Badge, Quest, UserProfile, LeaderboardEntry
)


class TopicSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = '__all__'

    def get_children(self, obj):
        return TopicSerializer(obj.children.all(), many=True).data


class YouTubeChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = YouTubeChannel
        fields = '__all__'


class GitHubProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = GitHubProject
        fields = '__all__'


class RolePathSerializer(serializers.ModelSerializer):
    class Meta:
        model = RolePath
        fields = '__all__'


class ProblemListSerializer(serializers.ModelSerializer):
    topics_list = serializers.SerializerMethodField()
    user_status = serializers.SerializerMethodField()

    class Meta:
        model = Problem
        fields = ['id', 'title', 'slug', 'difficulty', 'xp_reward', 'topics_list',
                  'acceptance_rate', 'estimated_minutes', 'user_status', 'is_daily']

    def get_topics_list(self, obj):
        return [{'id': t.id, 'name': t.name, 'slug': t.slug} for t in obj.topics.all()]

    def get_user_status(self, obj):
        request = self.context.get('request')
        if not request:
            return None
        from .models import UserProfile
        session_id = request.session.session_key
        if not session_id:
            return None
        try:
            profile = UserProfile.objects.get(username=f'user_{session_id[:8]}')
            sub = profile.submissions.filter(problem=obj).first()
            if sub:
                return {'status': sub.status, 'updated_at': sub.updated_at}
        except UserProfile.DoesNotExist:
            pass
        return None


class ProblemDetailSerializer(serializers.ModelSerializer):
    topics_list = serializers.SerializerMethodField()
    user_submission = serializers.SerializerMethodField()
    discussions_count = serializers.SerializerMethodField()
    prerequisites_list = serializers.SerializerMethodField()

    class Meta:
        model = Problem
        fields = '__all__'
        extra_fields = ['topics_list', 'user_submission', 'discussions_count', 'prerequisites_list']

    def get_topics_list(self, obj):
        return [{'id': t.id, 'name': t.name, 'slug': t.slug} for t in obj.topics.all()]

    def get_user_submission(self, obj):
        request = self.context.get('request')
        if not request:
            return None
        from .models import UserProfile
        session_id = request.session.session_key
        if not session_id:
            return None
        try:
            profile = UserProfile.objects.get(username=f'user_{session_id[:8]}')
            sub = profile.submissions.filter(problem=obj).first()
            if sub:
                return SubmissionSerializer(sub).data
        except UserProfile.DoesNotExist:
            pass
        return None

    def get_discussions_count(self, obj):
        return obj.discussions.count()

    def get_prerequisites_list(self, obj):
        return [{'id': p.id, 'title': p.title, 'slug': p.slug, 'difficulty': p.difficulty} for p in obj.prerequisites.all()]


class SubmissionSerializer(serializers.ModelSerializer):
    problem_title = serializers.CharField(source='problem.title', read_only=True)
    problem_slug = serializers.CharField(source='problem.slug', read_only=True)

    class Meta:
        model = Submission
        fields = '__all__'


class DiscussionSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Discussion
        fields = '__all__'

    def get_replies_count(self, obj):
        return obj.replies.count()


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = '__all__'


class BookmarkSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bookmark
        fields = '__all__'


class StudyPlanItemSerializer(serializers.ModelSerializer):
    problem = ProblemListSerializer(read_only=True)

    class Meta:
        model = StudyPlanItem
        fields = '__all__'


class StudyPlanSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()

    class Meta:
        model = StudyPlan
        fields = '__all__'

    def get_items(self, obj):
        items = StudyPlanItem.objects.filter(study_plan=obj).select_related('problem')
        return StudyPlanItemSerializer(items, many=True).data

    def get_progress(self, obj):
        request = self.context.get('request')
        if not request:
            return None
        from .models import UserProfile
        session_id = request.session.session_key
        if not session_id:
            return None
        try:
            profile = UserProfile.objects.get(username=f'user_{session_id[:8]}')
            total = obj.problems.count()
            solved = Submission.objects.filter(user=profile, problem__in=obj.problems.all(), status='solved').count()
            return {'total': total, 'solved': solved, 'percentage': round(solved / total * 100, 1) if total > 0 else 0}
        except UserProfile.DoesNotExist:
            return None


class DailyChallengeSerializer(serializers.ModelSerializer):
    problem = ProblemListSerializer(read_only=True)
    user_solved = serializers.SerializerMethodField()

    class Meta:
        model = DailyChallenge
        fields = '__all__'

    def get_user_solved(self, obj):
        request = self.context.get('request')
        if not request:
            return False
        from .models import UserProfile
        session_id = request.session.session_key
        if not session_id:
            return False
        try:
            profile = UserProfile.objects.get(username=f'user_{session_id[:8]}')
            return profile.submissions.filter(problem=obj.problem, status='solved').exists()
        except UserProfile.DoesNotExist:
            return False


class StudySessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudySession
        fields = '__all__'


class StreakSerializer(serializers.ModelSerializer):
    class Meta:
        model = Streak
        fields = '__all__'


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = '__all__'


class QuestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quest
        fields = '__all__'


class UserProfileSerializer(serializers.ModelSerializer):
    badges = BadgeSerializer(many=True, read_only=True)
    completed_quests = QuestSerializer(many=True, read_only=True)
    streak = StreakSerializer(read_only=True)
    solved_count = serializers.SerializerMethodField()
    attempted_count = serializers.SerializerMethodField()
    total_study_minutes = serializers.SerializerMethodField()
    bookmarks_count = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = '__all__'
        extra_fields = ['solved_count', 'attempted_count', 'total_study_minutes', 'bookmarks_count']

    def get_solved_count(self, obj):
        return obj.get_solved_count()

    def get_attempted_count(self, obj):
        return obj.get_attempted_count()

    def get_total_study_minutes(self, obj):
        return obj.get_study_time_total()

    def get_bookmarks_count(self, obj):
        return obj.bookmarks.count()


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='profile.username', read_only=True)
    level = serializers.IntegerField(source='profile.level', read_only=True)
    xp = serializers.IntegerField(source='profile.xp', read_only=True)
    solved_count = serializers.IntegerField(source='profile.get_solved_count', read_only=True)

    class Meta:
        model = LeaderboardEntry
        fields = ['id', 'rank', 'username', 'level', 'xp', 'solved_count', 'updated_at']
