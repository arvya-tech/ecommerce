import sys
import os

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app import create_app

app = create_app()

if __name__ == "__main__":
    print("Starting Enterprise Multi-Tenant E-Commerce REST API Server on port 5010...")
    app.run(host="0.0.0.0", port=5010, debug=True)

