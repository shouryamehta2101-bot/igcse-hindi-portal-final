FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1 \
    DEBIAN_FRONTEND=noninteractive \
    PORT=5000

WORKDIR /app

# Install system dependencies & Devanagari fonts for Cambridge PDF rendering
RUN apt-get update && apt-get install -y --no-install-recommends \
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

# Install Playwright Chromium headless browser with system dependencies
RUN playwright install --with-deps chromium

# Copy application code
COPY . .

EXPOSE 5000

CMD ["gunicorn", "app:app", "--workers", "2", "--bind", "0.0.0.0:5000", "--timeout", "120"]
