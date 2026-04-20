from django.contrib import admin
from .models import (
    Avatar, Topic, YouTubeChannel, GitHubProject, RolePath, SkillNode, UserSkillNode,
    Problem, Submission, Discussion, Note, Bookmark, StudyPlan, StudyPlanItem,
    DailyChallenge, StudySession, Streak, Badge, Quest, UserProfile, LeaderboardEntry
)


@admin.register(Avatar)
class AvatarAdmin(admin.ModelAdmin):
    list_display = ('name', 'style', 'unlock_level', 'unlock_xp', 'is_default')
    list_filter = ('style', 'is_default')
    search_fields = ('name',)


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'parent', 'order')
    list_filter = ('parent',)
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(YouTubeChannel)
class YouTubeChannelAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'subscriber_count')
    list_filter = ('category',)
    search_fields = ('name', 'description')
    filter_horizontal = ('topics',)


@admin.register(GitHubProject)
class GitHubProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'stars', 'language')
    list_filter = ('category',)
    search_fields = ('name', 'description')
    filter_horizontal = ('topics',)


@admin.register(RolePath)
class RolePathAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'difficulty', 'color')
    prepopulated_fields = {'slug': ('name',)}
    filter_horizontal = ('recommended_channels', 'recommended_projects', 'recommended_topics')


@admin.register(SkillNode)
class SkillNodeAdmin(admin.ModelAdmin):
    list_display = ('name', 'role_path', 'node_type', 'x_position', 'y_position')
    list_filter = ('role_path', 'node_type')
    search_fields = ('name', 'description')
    filter_horizontal = ('prerequisites', 'linked_channels', 'linked_projects', 'linked_problems', 'linked_quests')


@admin.register(UserSkillNode)
class UserSkillNodeAdmin(admin.ModelAdmin):
    list_display = ('user', 'node', 'status', 'completed_at')
    list_filter = ('status',)


@admin.register(Problem)
class ProblemAdmin(admin.ModelAdmin):
    list_display = ('title', 'difficulty', 'xp_reward', 'acceptance_rate', 'total_submissions')
    list_filter = ('difficulty', 'topics')
    search_fields = ('title', 'description')
    filter_horizontal = ('topics', 'prerequisites')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ('user', 'problem', 'status', 'time_spent_minutes', 'updated_at')
    list_filter = ('status',)
    search_fields = ('user__username', 'problem__title')


@admin.register(Discussion)
class DiscussionAdmin(admin.ModelAdmin):
    list_display = ('user', 'content_preview', 'upvotes', 'created_at')
    list_filter = ('is_pinned',)
    search_fields = ('content',)

    def content_preview(self, obj):
        return obj.content[:60] + '...' if len(obj.content) > 60 else obj.content


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ('user', 'problem', 'created_at')
    search_fields = ('content',)


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ('user', 'item_type', 'item_id', 'created_at')
    list_filter = ('item_type',)


@admin.register(StudyPlan)
class StudyPlanAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'difficulty', 'estimated_weeks')
    prepopulated_fields = {'slug': ('name',)}
    filter_horizontal = ('problems',)


@admin.register(StudyPlanItem)
class StudyPlanItemAdmin(admin.ModelAdmin):
    list_display = ('study_plan', 'problem', 'week_number', 'day_number')
    list_filter = ('study_plan',)


@admin.register(DailyChallenge)
class DailyChallengeAdmin(admin.ModelAdmin):
    list_display = ('date', 'problem', 'bonus_xp')
    date_hierarchy = 'date'


@admin.register(StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'problem', 'duration_minutes', 'started_at')
    list_filter = ('started_at',)


@admin.register(Streak)
class StreakAdmin(admin.ModelAdmin):
    list_display = ('user', 'current_streak', 'longest_streak', 'last_activity_date')


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ('name', 'xp_reward', 'color')


@admin.register(Quest)
class QuestAdmin(admin.ModelAdmin):
    list_display = ('name', 'difficulty', 'xp_reward', 'estimated_hours')
    filter_horizontal = ('related_channels', 'related_projects', 'related_problems')


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('username', 'display_name', 'user', 'selected_role', 'xp', 'level', 'get_solved_count')
    filter_horizontal = ('badges', 'completed_quests', 'visited_channels', 'visited_projects')

    def get_solved_count(self, obj):
        return obj.get_solved_count()
    get_solved_count.short_description = 'Solved'


@admin.register(LeaderboardEntry)
class LeaderboardEntryAdmin(admin.ModelAdmin):
    list_display = ('profile', 'rank', 'updated_at')
