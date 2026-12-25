from django.urls import path, include
from rest_framework.routers import DefaultRouter

app_name = 'tutors'

router = DefaultRouter()
# router.register(r'', views.TutorViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
