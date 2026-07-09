"""
Aperture Studios — enquiry email backend
=========================================
A small Flask API that receives the "Send Enquiry" form from the website and
emails the details to the studio owner over SMTP. Also sends a short
confirmation email back to the visitor.

Run locally:
    pip install -r requirements.txt
    cp .env.example .env      # then fill in your real values
    python app.py

The site's js/script.js posts JSON to POST /api/enquiry — see README.md in
this folder for full setup and deployment instructions.
"""

import os
import re
import smtplib
import logging
from email.message import EmailMessage
from datetime import datetime, timedelta
from typing import Optional

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("aperture-backend")

app = Flask(__name__)

# Restrict this to your real site's origin in production, e.g.
# CORS_ORIGIN=https://www.aperturestudios.example
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "*")
CORS(app, resources={r"/api/*": {"origins": CORS_ORIGIN}})

# ---------------------------------------------------------------------------
# Configuration (all pulled from environment variables — see .env.example)
# ---------------------------------------------------------------------------
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")

STUDIO_NAME = os.getenv("STUDIO_NAME", "Aperture Studios")
STUDIO_TO_EMAIL = os.getenv("STUDIO_TO_EMAIL", SMTP_USER)
FROM_EMAIL = os.getenv("FROM_EMAIL", SMTP_USER)

# Simple in-memory rate limit: max N enquiries per IP per hour.
# Fine for a small studio site; swap for Redis/Flask-Limiter if traffic grows.
RATE_LIMIT_MAX = int(os.getenv("RATE_LIMIT_MAX", "5"))
RATE_LIMIT_WINDOW_MIN = int(os.getenv("RATE_LIMIT_WINDOW_MIN", "60"))
_recent_requests = {}  # ip -> [timestamps]

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def is_rate_limited(ip: str) -> bool:
    now = datetime.utcnow()
    window_start = now - timedelta(minutes=RATE_LIMIT_WINDOW_MIN)
    timestamps = [t for t in _recent_requests.get(ip, []) if t > window_start]
    _recent_requests[ip] = timestamps
    if len(timestamps) >= RATE_LIMIT_MAX:
        return True
    timestamps.append(now)
    _recent_requests[ip] = timestamps
    return False


def send_email(subject: str, body: str, to_addr: str, reply_to: Optional[str] = None) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = FROM_EMAIL
    msg["To"] = to_addr
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
        server.starttls()
        server.login(SMTP_USER, SMTP_PASS)
        server.send_message(msg)


@app.get("/api/health")
def health():
    return jsonify(status="ok", service="aperture-studios-backend")


@app.post("/api/enquiry")
def enquiry():
    if not SMTP_USER or not SMTP_PASS:
        logger.error("SMTP credentials are not configured (SMTP_USER / SMTP_PASS).")
        return jsonify(success=False, message="Email service is not configured yet."), 503

    client_ip = request.headers.get("X-Forwarded-For", request.remote_addr or "unknown").split(",")[0].strip()
    if is_rate_limited(client_ip):
        return jsonify(success=False, message="Too many enquiries sent recently. Please try again later."), 429

    data = request.get_json(silent=True) or {}

    # Honeypot: a hidden field real visitors never fill in. If it has a value,
    # silently report success so bots don't learn to avoid it.
    if data.get("website"):
        return jsonify(success=True, message="Thanks — we'll be in touch."), 200

    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    email = (data.get("email") or "").strip()
    service = (data.get("service") or "").strip()
    date = (data.get("date") or "Not specified").strip()
    message = (data.get("message") or "").strip()

    errors = []
    if not name:
        errors.append("Name is required.")
    if not phone:
        errors.append("Phone is required.")
    if not email or not EMAIL_RE.match(email):
        errors.append("A valid email is required.")
    if not service:
        errors.append("Service is required.")
    if not message:
        errors.append("Message is required.")
    if any(len(str(v)) > 2000 for v in data.values() if isinstance(v, str)):
        errors.append("One of the fields is too long.")

    if errors:
        return jsonify(success=False, message=" ".join(errors)), 400

    owner_body = (
        f"New enquiry from the website\n"
        f"-----------------------------\n"
        f"Name:           {name}\n"
        f"Phone:          {phone}\n"
        f"Email:          {email}\n"
        f"Service:        {service}\n"
        f"Preferred date: {date}\n\n"
        f"Message:\n{message}\n"
    )

    try:
        send_email(
            subject=f"New enquiry: {service} — {name}",
            body=owner_body,
            to_addr=STUDIO_TO_EMAIL,
            reply_to=email,
        )
    except Exception:
        logger.exception("Failed to send enquiry email to studio owner.")
        return jsonify(success=False, message="Could not send your enquiry right now. Please call or WhatsApp us instead."), 502

    # Best-effort confirmation email to the visitor — failure here should not
    # fail the whole request, since the owner's copy already sent.
    try:
        confirmation_body = (
            f"Hi {name},\n\n"
            f"Thanks for reaching out to {STUDIO_NAME}! We've received your enquiry about "
            f"{service} and will get back to you within two business hours.\n\n"
            f"Your message:\n{message}\n\n"
            f"— {STUDIO_NAME}"
        )
        send_email(
            subject=f"We've received your enquiry — {STUDIO_NAME}",
            body=confirmation_body,
            to_addr=email,
        )
    except Exception:
        logger.warning("Failed to send confirmation email to visitor (non-fatal).", exc_info=True)

    return jsonify(success=True, message="Enquiry sent successfully."), 200


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
