FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1 \
    DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# Install system dependencies and Devanagari fonts
RUN apt-get update && apt-get install -y --no-install-recommends \
    libatomic1 \
    fonts-dejavu \
    fonts-noto-core \
    fonts-noto-cjk \
    fonts-indic \
    wget \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python packages
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright Chromium and system dependencies
RUN playwright install --with-deps chromium

# Copy application code
COPY . .

# Render dynamically sets $PORT (defaults to 10000)
ENV PORT=10000
EXPOSE 10000

# Use sh -c to expand $PORT dynamically so Render's port probe always succeeds
CMD ["sh", "-c", "gunicorn app:app --workers 2 --bind 0.0.0.0:${PORT:-10000} --timeout 120"]
