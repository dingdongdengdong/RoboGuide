from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import date, timedelta
import random


class Avatar(models.Model):
    """2D character avatars that users can select."""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    style = models.CharField(max_length=50, default='robot')
    color_primary = models.CharField(max_length=20, default='#00f0ff')
    color_secondary = models.CharField(max_length=20, default='#b829f7')
    svg_data = models.TextField(blank=True, help_text='Inline SVG or emoji identifier')
    unlock_xp = models.PositiveIntegerField(default=0)
    unlock_level = models.PositiveIntegerField(default=1)
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ['unlock_level', 'unlock_xp', 'name']

    def __str__(self):
        return self.name


class Topic(models.Model):
    """Granular robotics topics for categorizing problems and resources."""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    parent = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='children')
    icon = models.CharField(max_length=50, default='book-open')
    color = models.CharField(max_length=20, default='cyan')
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class YouTubeChannel(models.Model):
    CATEGORY_CHOICES = [
        ('ros', 'ROS'),
        ('slam', 'SLAM'),
        ('ai_dl', 'AI & Deep Learning'),
        ('cv', 'Computer Vision'),
        ('aerial', 'Aerial'),
        ('build', 'Build & Projects'),
    ]

    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    subscriber_count = models.CharField(max_length=50, blank=True)
    featured_topics = models.JSONField(default=list)
    url = models.URLField()
    description = models.TextField(blank=True)
    image_url = models.URLField(blank=True)
    topics = models.ManyToManyField(Topic, blank=True, related_name='channels')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return self.name


class GitHubProject(models.Model):
    CATEGORY_CHOICES = [
        ('ros_middleware', 'ROS & Middleware'),
        ('simulation', 'Simulation'),
        ('slam_nav', 'SLAM & Navigation'),
        ('manipulation', 'Manipulation'),
        ('ai_learning', 'AI & Learning'),
        ('aerial', 'Aerial'),
    ]

    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    stars = models.CharField(max_length=50, blank=True)
    description = models.TextField()
    url = models.URLField()
    tags = models.JSONField(default=list)
    language = models.CharField(max_length=50, blank=True)
    topics = models.ManyToManyField(Topic, blank=True, related_name='projects')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return self.name


class RolePath(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='cpu')
    skills = models.JSONField(default=list)
    recommended_channels = models.ManyToManyField(YouTubeChannel, blank=True)
    recommended_projects = models.ManyToManyField(GitHubProject, blank=True)
    recommended_topics = models.ManyToManyField(Topic, blank=True)
    color = models.CharField(max_length=20, default='blue')
    difficulty = models.CharField(max_length=20, default='beginner')
    job_titles = models.JSONField(default=list, help_text='Real job titles for this role')
    salary_range = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.name


class SkillNode(models.Model):
    """Visual skill tree nodes with prerequisites."""
    NODE_TYPES = [
        ('root', 'Root'),
        ('skill', 'Skill'),
        ('micro_topic', 'Micro Topic'),
        ('quest_gate', 'Quest Gate'),
        ('project', 'Project'),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    node_type = models.CharField(max_length=20, choices=NODE_TYPES, default='skill')
    role_path = models.ForeignKey(RolePath, on_delete=models.CASCADE, related_name='skill_nodes')
    parent = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='children')
    prerequisites = models.ManyToManyField('self', blank=True, symmetrical=False, related_name='unlocks')
    x_position = models.FloatField(default=0, help_text='X coordinate in the skill tree')
    y_position = models.FloatField(default=0, help_text='Y coordinate in the skill tree')
    xp_reward = models.PositiveIntegerField(default=25)
    estimated_minutes = models.PositiveIntegerField(default=30)
    color = models.CharField(max_length=20, default='cyan')
    icon = models.CharField(max_length=50, default='circle')
    # Linked resources
    linked_channels = models.ManyToManyField(YouTubeChannel, blank=True)
    linked_projects = models.ManyToManyField(GitHubProject, blank=True)
    linked_problems = models.ManyToManyField('Problem', blank=True)
    linked_quests = models.ManyToManyField('Quest', blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['role_path', 'order', 'y_position', 'x_position']

    def __str__(self):
        return f"{self.role_path.name} > {self.name}"


class Problem(models.Model):
    DIFFICULTY_CHOICES = [
        ('beginner', 'Beginner'),
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
        ('expert', 'Expert'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    topics = models.ManyToManyField(Topic, related_name='problems')
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='easy')
    xp_reward = models.PositiveIntegerField(default=50)
    hints = models.JSONField(default=list, help_text="List of hint strings")
    solution = models.TextField(blank=True, help_text="Detailed solution/explanation")
    resources = models.JSONField(default=list, help_text="List of {title, url, type} objects")
    prerequisites = models.ManyToManyField('self', blank=True, symmetrical=False, related_name='unlocks')
    estimated_minutes = models.PositiveIntegerField(default=30)
    acceptance_rate = models.FloatField(default=0.0)
    total_submissions = models.PositiveIntegerField(default=0)
    total_accepted = models.PositiveIntegerField(default=0)
    is_daily = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['difficulty', 'title']

    def __str__(self):
        return self.title

    def update_acceptance(self):
        if self.total_submissions > 0:
            self.acceptance_rate = round(self.total_accepted / self.total_submissions * 100, 1)
        self.save()


class Submission(models.Model):
    STATUS_CHOICES = [
        ('attempted', 'Attempted'),
        ('solved', 'Solved'),
        ('bookmarked', 'Bookmarked'),
    ]

    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='submissions')
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE, related_name='submissions')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    notes = models.TextField(blank=True)
    time_spent_minutes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'problem']
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.user.username} - {self.problem.title} ({self.status})"


class Discussion(models.Model):
    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='discussions')
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE, related_name='discussions', null=True, blank=True)
    channel = models.ForeignKey(YouTubeChannel, on_delete=models.CASCADE, related_name='discussions', null=True, blank=True)
    project = models.ForeignKey(GitHubProject, on_delete=models.CASCADE, related_name='discussions', null=True, blank=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    content = models.TextField()
    upvotes = models.PositiveIntegerField(default=0)
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return f"Discussion by {self.user.username}"


class Note(models.Model):
    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='notes')
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE, related_name='user_notes', null=True, blank=True)
    channel = models.ForeignKey(YouTubeChannel, on_delete=models.CASCADE, related_name='user_notes', null=True, blank=True)
    project = models.ForeignKey(GitHubProject, on_delete=models.CASCADE, related_name='user_notes', null=True, blank=True)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']


class Bookmark(models.Model):
    TYPE_CHOICES = [
        ('channel', 'Channel'),
        ('project', 'Project'),
        ('problem', 'Problem'),
    ]
    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='bookmarks')
    item_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    item_id = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'item_type', 'item_id']
        ordering = ['-created_at']


class StudyPlan(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='map')
    color = models.CharField(max_length=20, default='cyan')
    problems = models.ManyToManyField(Problem, through='StudyPlanItem', related_name='study_plans')
    estimated_weeks = models.PositiveIntegerField(default=4)
    difficulty = models.CharField(max_length=20, default='beginner')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['difficulty', 'name']

    def __str__(self):
        return self.name


class StudyPlanItem(models.Model):
    study_plan = models.ForeignKey(StudyPlan, on_delete=models.CASCADE)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    day_number = models.PositiveIntegerField(default=1)
    week_number = models.PositiveIntegerField(default=1)
    note = models.TextField(blank=True)

    class Meta:
        ordering = ['week_number', 'day_number']


class DailyChallenge(models.Model):
    date = models.DateField(unique=True)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    bonus_xp = models.PositiveIntegerField(default=25)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"Daily {self.date}: {self.problem.title}"


class StudySession(models.Model):
    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='study_sessions')
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE, null=True, blank=True)
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(default=0)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-started_at']

    def end_session(self):
        self.ended_at = timezone.now()
        delta = self.ended_at - self.started_at
        self.duration_minutes = max(1, int(delta.total_seconds() / 60))
        self.save()


class Streak(models.Model):
    user = models.OneToOneField('UserProfile', on_delete=models.CASCADE, related_name='streak')
    current_streak = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    total_active_days = models.PositiveIntegerField(default=0)

    def record_activity(self):
        today = date.today()
        if self.last_activity_date == today:
            return
        if self.last_activity_date and (today - self.last_activity_date).days == 1:
            self.current_streak += 1
        else:
            self.current_streak = 1
        if self.current_streak > self.longest_streak:
            self.longest_streak = self.current_streak
        self.last_activity_date = today
        self.total_active_days += 1
        self.save()


class Badge(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='award')
    color = models.CharField(max_length=20, default='yellow')
    condition = models.CharField(max_length=200)
    xp_reward = models.PositiveIntegerField(default=50)

    def __str__(self):
        return self.name


class Quest(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    xp_reward = models.PositiveIntegerField(default=100)
    related_channels = models.ManyToManyField(YouTubeChannel, blank=True)
    related_projects = models.ManyToManyField(GitHubProject, blank=True)
    related_problems = models.ManyToManyField(Problem, blank=True)
    steps = models.JSONField(default=list)
    difficulty = models.CharField(max_length=20, default='beginner')
    estimated_hours = models.PositiveIntegerField(default=1)

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='roboguide_profile')
    username = models.CharField(max_length=100, unique=True)
    display_name = models.CharField(max_length=100, blank=True)
    email = models.EmailField(blank=True)
    avatar = models.ForeignKey(Avatar, on_delete=models.SET_NULL, null=True, blank=True)
    selected_role = models.ForeignKey(RolePath, on_delete=models.SET_NULL, null=True, blank=True)
    bio = models.TextField(blank=True)
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    portfolio_public = models.BooleanField(default=True)
    xp = models.PositiveIntegerField(default=0)
    level = models.PositiveIntegerField(default=1)
    badges = models.ManyToManyField(Badge, blank=True)
    completed_quests = models.ManyToManyField(Quest, blank=True)
    visited_channels = models.ManyToManyField(YouTubeChannel, blank=True, related_name='visitors')
    visited_projects = models.ManyToManyField(GitHubProject, blank=True, related_name='visitors')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.display_name or self.username

    def add_xp(self, amount):
        self.xp += amount
        new_level = (self.xp // 500) + 1
        if new_level > self.level:
            self.level = new_level
        self.save()

    def get_solved_count(self):
        return self.submissions.filter(status='solved').count()

    def get_attempted_count(self):
        return self.submissions.filter(status='attempted').count()

    def get_study_time_total(self):
        from django.db.models import Sum
        total = self.study_sessions.aggregate(total=Sum('duration_minutes'))['total']
        return total or 0

    def get_unlocked_avatars(self):
        return Avatar.objects.filter(
            models.Q(unlock_level__lte=self.level) & models.Q(unlock_xp__lte=self.xp)
        )


class UserSkillNode(models.Model):
    """Tracks user progress on skill tree nodes."""
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='skill_progress')
    node = models.ForeignKey(SkillNode, on_delete=models.CASCADE, related_name='user_progress')
    status = models.CharField(max_length=20, choices=[
        ('locked', 'Locked'),
        ('available', 'Available'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ], default='locked')
    completed_at = models.DateTimeField(null=True, blank=True)
    xp_earned = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ['user', 'node']
        ordering = ['-completed_at', 'node__order']

    def __str__(self):
        return f"{self.user.username} - {self.node.name} ({self.status})"


class LeaderboardEntry(models.Model):
    profile = models.OneToOneField(UserProfile, on_delete=models.CASCADE)
    rank = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-profile__xp']

    def __str__(self):
        return f"{self.profile.username} - Rank {self.rank}"
from decimal import Decimal


class Part(models.Model):
    sku = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    cost_price = models.DecimalField(max_digits=10, decimal_places=2)
    sell_price = models.DecimalField(max_digits=10, decimal_places=2)
    stock_qty = models.PositiveIntegerField(default=0)
    supplier_fallback = models.CharField(max_length=200, blank=True)

    @property
    def margin(self):
        if self.sell_price <= 0:
            return Decimal('0.00')
        return ((self.sell_price - self.cost_price) / self.sell_price).quantize(Decimal('0.01'))


class OrderItem(models.Model):
    order = models.ForeignKey('Order', on_delete=models.CASCADE, related_name='items')
    part = models.ForeignKey('Part', on_delete=models.CASCADE)
    qty = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)  # snapshot

    @property
    def line_total(self):
        return self.qty * self.unit_price


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    user = models.ForeignKey('UserProfile', on_delete=models.CASCADE, related_name='orders')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_intent_id = models.CharField(max_length=100, blank=True)
    shipping_address = models.JSONField(blank=True, null=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
