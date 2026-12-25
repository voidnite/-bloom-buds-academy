from django.urls import path, include
from rest_framework.routers import DefaultRouter

app_name = 'testimonials'

router = DefaultRouter()
# router.register(r'', views.TestimonialViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
