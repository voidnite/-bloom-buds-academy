"""
WSGI entry point for Bloom Buds Academy.

Used by traditional WSGI servers (gunicorn, uWSGI) for deployment.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()
