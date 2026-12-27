# Production Deployment Guide: Cambridge IGCSE Hindi 0549 Portal

This project is a complete, production-ready Flask application with Playwright automated PDF compilation, SQLite/JSON persistence, and Devanagari font support.

---

## 1. Fast, Free 1-Click Deployment on Render.com (Recommended)

Render gives you a free URL (e.g. `https://igcse-hindi-0549.onrender.com`) that anyone in the world can open on their phone, tablet, or laptop, and **downloads will work natively**.

### Steps:
1. Create a free account at [render.com](https://render.com).
2. Click **New +** &rarr; **Web Service**.
3. Connect your GitHub repository (or use the Render CLI / Docker option).
4. Set the following settings:
   - **Environment:** `Python 3` (or `Docker`)
   - **Build Command:**
     ```bash
     pip install -r requirements.txt && playwright install --with-deps chromium
     ```
   - **Start Command:**
     ```bash
     gunicorn app:app --workers 2 --bind 0.0.0.0:$PORT
     ```
5. Click **Create Web Service**. Within 2 minutes, your portal will be live on the internet!

---

## 2. Alternate Free Deployment on Railway.app

1. Go to [railway.app](https://railway.app).
2. Click **New Project** &rarr; **Deploy from GitHub repo**.
3. Railway will automatically detect the Python environment and run `requirements.txt` and `Procfile`.
4. Add the environment variable:
   - `PLAYWRIGHT_BROWSERS_PATH=0`
5. Click Deploy. You will receive an automatic public HTTPS domain.

---

## 3. Docker Deployment (Self-Hosted on VPS / DigitalOcean / AWS)

A pre-configured `Dockerfile` is provided in this repository.

### Commands to run with Docker:
```bash
docker build -t igcse-hindi-portal .
docker run -d -p 80:5000 --name igcse-app igcse-hindi-portal
```

---

## 4. Why the Download Works on Your Live Public Website

Inside this in-app sandbox environment:
- The preview is embedded inside a sandboxed `<iframe>` (`sandbox="allow-scripts"`). Web browsers intentionally block file downloads and popups triggered from inside sandboxed iframes for security reasons.
- Once deployed to **Render, Railway, or any live website**, the portal runs as an independent top-level website. When a student clicks **"Download Paper (PDF)"**, their browser natively prompts them to save the A4 Cambridge Question Paper without any restrictions.
