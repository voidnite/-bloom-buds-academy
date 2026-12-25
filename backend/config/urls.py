"""
Root URL configuration for Bloom Buds Academy.

All app-level URLs are namespaced under /api/ so the frontend can proxy
requests to a single predictable prefix.
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # ── API routes (add each app's urls.py here as they are built out) ────────
    path('api/accounts/',      include('apps.accounts.urls',      namespace='accounts')),
    path('api/registrations/', include('apps.registrations.urls', namespace='registrations')),
    path('api/tutors/',        include('apps.tutors.urls',        namespace='tutors')),
    path('api/testimonials/',  include('apps.testimonials.urls',  namespace='testimonials')),
    path('api/resources/',     include('apps.resources.urls',     namespace='resources')),
]
