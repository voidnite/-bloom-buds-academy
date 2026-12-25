"""
ASGI entry point for Bloom Buds Academy.

Used by ASGI servers (uvicorn, daphne) for async or WebSocket support.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_asgi_application()
