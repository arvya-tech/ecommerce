FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt gunicorn

# Copy backend files
COPY . .

# Expose backend port
EXPOSE 5010


# Convert CRLF to LF for Unix script compatibility (prevents Windows-editing line crashes)
RUN sed -i 's/\r$//' entrypoint.sh && chmod +x entrypoint.sh

# Entrypoint bootstraps tables and launches app
ENTRYPOINT ["./entrypoint.sh"]
