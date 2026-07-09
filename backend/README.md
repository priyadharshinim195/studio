# Aperture Studios — Enquiry Email Backend (Python / Flask)

A small Flask API with one real job: take the "Send Enquiry" form submission from the website
and email it to the studio owner over SMTP (plus a short confirmation email back to the
visitor). No database — everything happens over email.

## 1. Local setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Open `.env` and fill in real values — see "SMTP setup" below for how to get a Gmail App
Password (or use any other SMTP provider).

Run it:

```bash
python app.py
```

The API is now live at `http://localhost:5000`. Test it:

```bash
curl http://localhost:5000/api/health
# {"status":"ok","service":"aperture-studios-backend"}
```

The website's `js/script.js` already points `CONFIG.backendEnquiryUrl` at
`http://localhost:5000/api/enquiry` for local development — open `index.html`, fill in the
enquiry form, and check the studio inbox.

## 2. SMTP setup

Any SMTP provider works (Gmail, Outlook, Zoho, SendGrid, Amazon SES, your web host's mail
server). Gmail is the easiest to start with:

1. Turn on 2-Step Verification on the Google account you'll send from.
2. Go to Google Account → Security → App passwords, create one for "Mail".
3. Use that 16-character password as `SMTP_PASS` in `.env` (not your normal Gmail password).
4. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`.

Gmail's free sending limit is ~500 emails/day, which is far more than a studio enquiry form
needs. For higher volume or better deliverability, consider a transactional provider like
SendGrid or Amazon SES (same `.env` fields, different host/port/credentials).

## 3. What the API does

**`POST /api/enquiry`** — accepts JSON:

```json
{
  "name": "Ananya Rao",
  "phone": "+91 98765 43210",
  "email": "ananya@example.com",
  "service": "Wedding",
  "date": "2026-12-04",
  "message": "Looking for full-day coverage in Coimbatore."
}
```

It validates required fields, checks a spam honeypot, applies a simple per-IP rate limit
(default: 5 requests / 60 minutes, configurable in `.env`), emails the studio owner with the
enquiry details and the visitor's address set as Reply-To, and sends a short confirmation email
back to the visitor. Responds with `{"success": true, "message": "..."}` or
`{"success": false, "message": "..."}` with an appropriate HTTP status code.

**`GET /api/health`** — simple uptime check, useful for hosting platforms and monitoring.

## 4. Deploying

Any Python host works. A few common options:

### Render / Railway (easiest)
1. Push this `backend/` folder to a GitHub repo (or the whole project — Render can be pointed
   at a subdirectory).
2. Create a new "Web Service", connect the repo, set the root directory to `backend`.
3. Build command: `pip install -r requirements.txt`. Start command: `gunicorn app:app`
   (already in the included `Procfile`).
4. Add all the variables from `.env.example` as environment variables in the dashboard.
5. Once deployed, copy the live URL (e.g. `https://aperture-backend.onrender.com`) and set
   `CONFIG.backendEnquiryUrl` in the site's `js/script.js` to
   `https://aperture-backend.onrender.com/api/enquiry`.

### Any VPS (DigitalOcean, EC2, etc.)
```bash
pip install -r requirements.txt
gunicorn app:app --bind 0.0.0.0:5000 --workers 2
```
Put it behind Nginx/Caddy with HTTPS, and keep it running with systemd or a process manager
like `pm2` or `supervisor`.

## 5. Before going live

- Set `CORS_ORIGIN` in `.env` to your real site's URL (not `*`) so only your website can call
  the API.
- Set `FLASK_DEBUG=false` (the default) in production.
- Never commit `.env` — it's already in `.gitignore`.
- Update `CONFIG.backendEnquiryUrl` in `js/script.js` to your deployed HTTPS URL.
- If enquiry volume grows, swap the in-memory rate limiter for `Flask-Limiter` with a Redis
  backend so limits persist across server restarts and multiple workers.
