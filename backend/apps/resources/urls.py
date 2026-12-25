from django.urls import path, include
from rest_framework.routers import DefaultRouter

app_name = 'resources'

router = DefaultRouter()
# router.register(r'', views.ResourceViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
