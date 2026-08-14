#!/bin/sh

# Exit immediately if a command exits with a non-zero status
set -e

echo "Waiting for the database to be reachable..."
python -c "
import time
import sys
from sqlalchemy import create_engine
from app.config import Config

db_url = Config.DATABASE_URL
print(f'Checking database connection...')
for i in range(30):
    try:
        engine = create_engine(db_url)
        with engine.connect() as conn:
            print('Database connection established successfully!')
            sys.exit(0)
    except Exception as e:
        print(f'Database not ready yet... ({e}). Waiting 2s... ({i}/30)')
        time.sleep(2)
sys.exit(1)
"

echo "Initializing database schema and seed data (non-destructive)..."
python docker_bootstrap.py

echo "Running migrations..."
python migrate_db.py

echo "Starting Flask Backend Server with Gunicorn..."
exec gunicorn -w 1 --threads 4 -b 0.0.0.0:5010 "run:app"

