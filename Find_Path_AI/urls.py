from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from roboguide.views import serve_spa

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('roboguide.urls')),
    path('auth/', include('social_django.urls', namespace='social')),
    re_path(r'^assets/(?P<path>.*)$', serve, {'document_root': settings.STATICFILES_DIRS[0] / 'assets'}),
    path('', serve_spa),
    re_path(r'^.*$', serve_spa),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
