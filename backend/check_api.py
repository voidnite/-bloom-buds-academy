"""One-off verification script for the enrolment enquiry API.

Run from the backend directory:  python check_api.py

It performs, in order:
  1. Django system checks (`manage.py check` equivalent).
  2. A real POST to /api/registrations/enquiries/ through DRF's test client
     (bypassing nothing — serializer validation, view permissions, routing and
     the model's reference generation all execute).
  3. Reads the saved row back from the database to confirm persistence and
     prints its unique registration reference.

Results (including HTTP status and response JSON) are written to
backend/api-check-report.txt so they survive flaky terminal sessions.
"""

import os
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import django  # noqa: E402

django.setup()

from django.core.checks import run_checks  # noqa: E402
from rest_framework.test import APIClient  # noqa: E402

from apps.registrations.models import Enquiry  # noqa: E402

REPORT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'api-check-report.txt')

SAMPLE_PAYLOAD = {
    'parent_name': 'Sample Parent',
    'email': 'sample.parent@example.com',
    'whatsapp_number': '+234 706 219 1221',
    'student_name': 'Sample Student',
    'child_age': 8,
    'child_grade': 'Year 4',
    'country': 'Nigeria',
    'subject': 'Literacy',
    'curriculum': 'British',
    'support_goals': 'Improve reading fluency and comprehension.',
    'preferred_schedule': 'Weekday evenings',
}

lines = []

try:
    checks = run_checks(include_deployment_checks=True)
    if checks:
        lines.append('DJANGO CHECKS: ISSUES')
        for check in checks:
            lines.append(f'  - {check.id}: {check.msg}')
    else:
        lines.append('DJANGO CHECKS: OK (no issues)')

    client = APIClient()
    before = Enquiry.objects.count()
    response = client.post(
        '/api/registrations/enquiries/',
        data=SAMPLE_PAYLOAD,
        format='json',
    )
    lines.append(f'API POST STATUS: {response.status_code}')
    lines.append(f'API POST BODY: {response.content.decode("utf-8")}')
    after = Enquiry.objects.count()
    lines.append(f'DB ROW COUNT: before={before} after={after}')

    if response.status_code in (200, 201):
        saved_reference = response.data.get('reference', '')
        lines.append(f'RESPONSE REFERENCE: {saved_reference}')
        row = Enquiry.objects.order_by('-pk').first()
        lines.append(
            'DB ROW VERIFIED: '
            f'reference={row.reference}, parent={row.parent_name}, '
            f'student={row.student_name}, status={row.status}'
        )
        # Keep the test row out of the live enquiry list.
        row.delete()
        lines.append('TEST ROW CLEANUP: deleted (verification only)')
    else:
        lines.append('TEST ROW CLEANUP: none created (non-2xx response)')
except Exception as error:  # noqa: BLE001 — deliberate broad capture for the report
    lines.append(f'CHECK SCRIPT ERROR: {type(error).__name__}: {error}')

with open(REPORT_PATH, 'w', encoding='utf-8') as handle:
    handle.write('\n'.join(lines))

print('\n'.join(lines))
