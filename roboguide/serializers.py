from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    Avatar, Topic, YouTubeChannel, GitHubProject, RolePath, SkillNode, Problem, Submission,
    Discussion, Note, Bookmark, StudyPlan, StudyPlanItem, DailyChallenge,
    StudySession, Streak, Badge, Quest, UserProfile, LeaderboardEntry, UserSkillNode
)


class AvatarSerializer(serializers.ModelSerializer):
    is_unlocked = serializers.SerializerMethodField()

    class Meta:
        model = Avatar
        fields = '__all__'

    def get_is_unlocked(self, obj):
        request = self.context.get('request')
        if not request:
            return False
        profile = getattr(request, '_profile', None)
        if not profile:
            return obj.is_default
        return obj.unlock_level <= profile.level and obj.unlock_xp <= profile.xp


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


class SkillNodeSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    user_status = serializers.SerializerMethodField()
    linked_resources = serializers.SerializerMethodField()

    class Meta:
        model = SkillNode
        fields = '__all__'
        extra_fields = ['children', 'user_status', 'linked_resources']

    def get_children(self, obj):
        return SkillNodeSerializer(obj.children.all(), many=True, context=self.context).data

    def get_user_status(self, obj):
        request = self.context.get('request')
        if not request:
            return None
        profile = getattr(request, '_profile', None)
        if not profile:
            return None
        progress = UserSkillNode.objects.filter(user=profile, node=obj).first()
        if progress:
            return {'status': progress.status, 'completed_at': progress.completed_at, 'xp_earned': progress.xp_earned}
        # Auto-determine if available based on prerequisites
        prereq_ids = obj.prerequisites.values_list('id', flat=True)
        if not prereq_ids:
            return {'status': 'available'}
        completed_count = UserSkillNode.objects.filter(user=profile, node_id__in=prereq_ids, status='completed').count()
        if completed_count >= len(prereq_ids):
            return {'status': 'available'}
        return {'status': 'locked'}

    def get_linked_resources(self, obj):
        return {
            'channels': [{'id': c.id, 'name': c.name} for c in obj.linked_channels.all()],
            'projects': [{'id': p.id, 'name': p.name} for p in obj.linked_projects.all()],
            'problems': [{'id': p.id, 'title': p.title, 'slug': p.slug} for p in obj.linked_problems.all()],
            'quests': [{'id': q.id, 'name': q.name} for q in obj.linked_quests.all()],
        }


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
        profile = getattr(request, '_profile', None)
        if not profile:
            return None
        sub = profile.submissions.filter(problem=obj).first()
        if sub:
            return {'status': sub.status, 'updated_at': sub.updated_at}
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
        profile = getattr(request, '_profile', None)
        if not profile:
            return None
        sub = profile.submissions.filter(problem=obj).first()
        if sub:
            return SubmissionSerializer(sub).data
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
    user_avatar = serializers.SerializerMethodField()
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Discussion
        fields = '__all__'

    def get_user_avatar(self, obj):
        if obj.user.avatar:
            return AvatarSerializer(obj.user.avatar).data
        return None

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
        profile = getattr(request, '_profile', None)
        if not profile:
            return None
        total = obj.problems.count()
        solved = Submission.objects.filter(user=profile, problem__in=obj.problems.all(), status='solved').count()
        return {'total': total, 'solved': solved, 'percentage': round(solved / total * 100, 1) if total > 0 else 0}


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
        profile = getattr(request, '_profile', None)
        if not profile:
            return False
        return profile.submissions.filter(problem=obj.problem, status='solved').exists()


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


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']


class UserProfileSerializer(serializers.ModelSerializer):
    badges = BadgeSerializer(many=True, read_only=True)
    completed_quests = QuestSerializer(many=True, read_only=True)
    streak = StreakSerializer(read_only=True)
    avatar = AvatarSerializer(read_only=True)
    user = UserSerializer(read_only=True)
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


class PublicPortfolioSerializer(serializers.ModelSerializer):
    badges = BadgeSerializer(many=True, read_only=True)
    completed_quests = QuestSerializer(many=True, read_only=True)
    streak = StreakSerializer(read_only=True)
    avatar = AvatarSerializer(read_only=True)
    selected_role = RolePathSerializer(read_only=True)
    solved_count = serializers.SerializerMethodField()
    total_study_minutes = serializers.SerializerMethodField()
    recent_submissions = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = ['id', 'username', 'display_name', 'bio', 'avatar', 'selected_role',
                  'github_url', 'linkedin_url', 'xp', 'level', 'badges',
                  'completed_quests', 'streak', 'solved_count', 'total_study_minutes',
                  'recent_submissions', 'created_at']

    def get_solved_count(self, obj):
        return obj.get_solved_count()

    def get_total_study_minutes(self, obj):
        return obj.get_study_time_total()

    def get_recent_submissions(self, obj):
        subs = obj.submissions.select_related('problem').order_by('-updated_at')[:10]
        return SubmissionSerializer(subs, many=True).data


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='profile.username', read_only=True)
    display_name = serializers.CharField(source='profile.display_name', read_only=True)
    avatar = AvatarSerializer(source='profile.avatar', read_only=True)
    level = serializers.IntegerField(source='profile.level', read_only=True)
    xp = serializers.IntegerField(source='profile.xp', read_only=True)
    solved_count = serializers.IntegerField(source='profile.get_solved_count', read_only=True)

    class Meta:
        model = LeaderboardEntry
        fields = ['id', 'rank', 'username', 'display_name', 'avatar', 'level', 'xp', 'solved_count', 'updated_at']


class SearchResultSerializer(serializers.Serializer):
    type = serializers.CharField()
    id = serializers.IntegerField()
    title = serializers.CharField()
    slug = serializers.CharField()
    description = serializers.CharField()
    difficulty = serializers.CharField(required=False)
    category = serializers.CharField(required=False)
    tags = serializers.ListField(required=False)
    match_reason = serializers.CharField()


class PartSerializer(serializers.ModelSerializer):
    margin = serializers.SerializerMethodField()

    class Meta:
        model = Part
        fields = '__all__'

    def get_margin(self, obj):
        return f"{obj.margin:.1%}"


class OrderItemSerializer(serializers.ModelSerializer):
    part_name = serializers.CharField(source='part.name', read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ['part', 'part_name', 'qty', 'unit_price', 'line_total']

    def get_line_total(self, obj):
        return obj.line_total


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Order
        fields = '__all__'
