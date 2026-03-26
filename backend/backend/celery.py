import os
from celery import Celery
import sys

# ONLY patch if we are running a celery command
if 'celery' in sys.argv[0]:
    import eventlet
    eventlet.monkey_patch()

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

app = Celery('backend')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()