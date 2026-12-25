from rest_framework import viewsets
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Enquiry
from .serializers import EnquirySerializer


class EnquiryViewSet(viewsets.ModelViewSet):
    """
    Website enrolment enquiries.

    - create: public (AllowAny) and unauthenticated — parents submit without
      an account. Session authentication is deliberately excluded for this
      API: when a staff browser holds the Django admin session cookie, a
      same-origin (Vite-proxied) POST would otherwise be authenticated as a
      session user and rejected by DRF's CSRF enforcement with 403
      "CSRF Failed". JWT authentication is kept for the future staff
      dashboard; the Django admin continues to use its own session.
    - every other action (list/retrieve/update/destroy): admin-only.
    """

    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer
    authentication_classes = [JWTAuthentication]

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAdminUser()]
