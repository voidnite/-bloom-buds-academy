from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import EnquiryViewSet

app_name = 'registrations'

router = DefaultRouter()
router.register(r'enquiries', EnquiryViewSet, basename='enquiries')

urlpatterns = [
    path('', include(router.urls)),
]
