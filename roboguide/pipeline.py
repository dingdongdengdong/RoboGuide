from django.contrib.auth.models import User
from .models import UserProfile


def migrate_anonymous_profile(backend, user, response, *args, **kwargs):
    """Migrate anonymous session profile to authenticated user on first login."""
    request = backend.strategy.request
    session_key = request.session.session_key

    if not session_key:
        return

    # Find anonymous profile from this session
    anon_username = f'user_{session_key[:8]}'
    try:
        anon_profile = UserProfile.objects.get(username=anon_username)
    except UserProfile.DoesNotExist:
        # No anonymous profile to migrate
        return

    # Check if user already has a profile
    profile, created = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            'username': user.username,
            'display_name': user.get_full_name() or user.username,
            'xp': anon_profile.xp,
            'level': anon_profile.level,
        }
    )

    if not created:
        # User already had a profile, keep the higher XP
        if anon_profile.xp > profile.xp:
            profile.xp = anon_profile.xp
            profile.level = anon_profile.level
            profile.save()
    else:
        # Migrate all relations from anonymous profile
        profile.badges.set(anon_profile.badges.all())
        profile.completed_quests.set(anon_profile.completed_quests.all())
        profile.visited_channels.set(anon_profile.visited_channels.all())
        profile.visited_projects.set(anon_profile.visited_projects.all())
        profile.selected_role = anon_profile.selected_role
        profile.save()

        # Migrate submissions
        from .models import Submission
        for sub in anon_profile.submissions.all():
            Submission.objects.update_or_create(
                user=profile,
                problem=sub.problem,
                defaults={
                    'status': sub.status,
                    'notes': sub.notes,
                    'time_spent_minutes': sub.time_spent_minutes,
                }
            )

        # Migrate streak
        from .models import Streak
        try:
            anon_streak = anon_profile.streak
            Streak.objects.update_or_create(
                user=profile,
                defaults={
                    'current_streak': anon_streak.current_streak,
                    'longest_streak': anon_streak.longest_streak,
                    'last_activity_date': anon_streak.last_activity_date,
                    'total_active_days': anon_streak.total_active_days,
                }
            )
        except Streak.DoesNotExist:
            pass

        # Migrate bookmarks
        from .models import Bookmark
        for bm in anon_profile.bookmarks.all():
            Bookmark.objects.get_or_create(
                user=profile,
                item_type=bm.item_type,
                item_id=bm.item_id,
            )

        # Migrate notes
        from .models import Note
        for note in anon_profile.notes.all():
            Note.objects.create(
                user=profile,
                problem=note.problem,
                channel=note.channel,
                project=note.project,
                content=note.content,
            )

    # Delete anonymous profile after migration
    anon_profile.delete()
