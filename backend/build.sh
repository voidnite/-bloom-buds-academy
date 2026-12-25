#!/usr/bin/env bash
# Render build script for Bloom Buds Academy Django backend.
# Render runs this script before starting the web service.
set -o errexit

# Install Python dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Collect static files (WhiteNoise serves them from staticfiles/)
python manage.py collectstatic --no-input

# Apply database migrations
python manage.py migrate --no-input
