# Aperture Studios — Photography Studio Website

A complete, static (HTML/CSS/JS only) website for a photography studio: hero banner, about,
services, portfolio with filtering, pricing with online payment, testimonials carousel, and a
contact/enquiry form that emails the studio owner.

No build step, no framework, no backend required to view it — open `index.html` in a browser or
serve the folder with any static host.

## Folder structure

```
aperture-studio/
├── index.html          All page content and sections
├── css/
│   └── style.css        All styling
├── js/
│   └── script.js         All behaviour (nav, filters, carousel, form, payments)
├── images/               (empty — see "Replacing the images" below)
├── backend/               Python (Flask) API that emails enquiry submissions
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── Procfile
│   └── README.md          Full backend setup & deployment instructions
├── robots.txt            SEO crawl directives
├── sitemap.xml            SEO sitemap
└── README.md
```

The frontend (`index.html` / `css` / `js`) is fully static and can be hosted anywhere. The
`backend/` folder is a small Python service that must run separately (locally or on a host like
Render/Railway) to power the "Send Enquiry" form's email delivery.

## 1. Quick start

1. Open the `aperture-studio` folder in VS Code.
2. **Frontend:** install the "Live Server" extension (or any static server) and click "Go Live",
   or just double-click `index.html` to open it in a browser. The site works and looks complete
   immediately — payments and the enquiry form will show friendly fallbacks until configured.
3. **Backend (for the enquiry form to actually send email):** see section 3 below, or jump
   straight to `backend/README.md`.
4. Edit content directly in `index.html` (studio name, phone, email, address, prices, copy).

## 2. Replacing the placeholder images

Every image currently points to `picsum.photos` (a free placeholder image service) so the site
works immediately out of the box. Before you go live:

1. Save your real photos into the `images/` folder (e.g. `images/hero-wedding.jpg`).
2. In `index.html`, replace each `src="https://picsum.photos/..."` with your local path, e.g.:
   ```html
   <img src="images/hero-wedding.jpg" alt="...">
   ```
3. Do the same for the 12 portfolio photos generated in `js/script.js` (the `galleryData` array)
   — either point `seed` values at new picsum seeds for different placeholder photos, or change
   the `<img>` build logic to use `images/gallery/your-file.jpg`.
4. Keep file sizes reasonable (compress to ~150–300 KB per photo) so the site stays fast.

## 3. Enquiry form → email setup (Python backend)

The "Send Enquiry" form posts to a small Python (Flask) API in `backend/`, which sends the
enquiry to the studio owner's inbox over SMTP and a confirmation email back to the visitor.

Quick version:

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # fill in SMTP_USER, SMTP_PASS, STUDIO_TO_EMAIL, etc.
python app.py
```

That starts the API at `http://localhost:5000`, which is what `CONFIG.backendEnquiryUrl` in
`js/script.js` already points to for local development. Full instructions — including Gmail App
Password setup, spam protection, rate limiting, and deploying the API to Render/Railway/a VPS —
are in **`backend/README.md`**.

Once deployed, update `CONFIG.backendEnquiryUrl` in `js/script.js` to your live API URL, e.g.:
```js
backendEnquiryUrl: 'https://api.aperturestudios.example/api/enquiry',
```

**If the backend isn't running or can't be reached**, the form automatically falls back to
opening the visitor's email app pre-filled with their enquiry, addressed to the studio email set
in `CONFIG.studioEmail` — so the form is never a dead end.

## 4. Online payments setup (Razorpay)

Pricing cards include a "Book & Pay Advance" button that opens Razorpay's Checkout to collect a
booking advance. Razorpay is used because it's widely available in India and works with UPI,
cards, netbanking and wallets.

1. Create a Razorpay account at razorpay.com and complete KYC to accept live payments (test mode
   works immediately without KYC).
2. From Settings → API Keys, generate a **Key ID** (and Key Secret, kept server-side only).
3. Open `js/script.js` and set:
   ```js
   razorpayKeyId: 'rzp_test_xxxxxxxxxxxx', // or rzp_live_... once approved
   ```
4. Test with Razorpay's [test card numbers](https://razorpay.com/docs/payments/payments/test-card-upi-details/).

**Important production note:** this template creates payments client-side for simplicity, which
is fine for testing and low-risk demo use. For a production launch, Razorpay recommends creating
the **Order** on a small backend (Node/PHP/etc.) via their Orders API and passing the returned
`order_id` into checkout, plus verifying the payment signature server-side after payment. This
prevents the paid amount from being tampered with in the browser. A minimal backend (a single
serverless function) is enough — ask your developer, or Anthropic's Claude Code, to wire this up
using Razorpay's Orders API docs.

## 5. Editing prices, packages and services

All service and pricing content lives directly in `index.html` inside the `#services` and
`#pricing` sections — edit the text, `data-amount` (in paise: ₹1 = 100), and feature lists there.

## 6. SEO checklist (already included)

- Descriptive `<title>` and meta description
- Open Graph + Twitter Card tags for social sharing previews
- `PhotographyBusiness` structured data (JSON-LD) with address, phone and hours — update the
  placeholder values in `index.html`'s `<script type="application/ld+json">` block
- Semantic HTML (one `<h1>`, logical heading order, `<address>`, `<nav>`, alt text on every image)
- `robots.txt` and `sitemap.xml` included — update the domain in both once you have one
- Fast-loading: no frameworks, minimal JS, lazy-loaded below-the-fold images

Before launch: replace every `aperturestudios.example` URL with your real domain, and submit
`sitemap.xml` to Google Search Console.

## 7. Deploying

This is a static site — any of these work with zero configuration:

- **Netlify / Vercel**: drag-and-drop the folder, or connect a GitHub repo.
- **GitHub Pages**: push to a repo, enable Pages on the `main` branch.
- **Any shared hosting / cPanel**: upload the folder contents via FTP to `public_html`.

The frontend itself needs no environment variables or server — just point `CONFIG.backendEnquiryUrl`
in `js/script.js` at your deployed backend (section 3), and add your Razorpay Key ID (section 4),
which is a public-facing client key by design.

Deploy the `backend/` folder separately — see `backend/README.md` for Render/Railway/VPS
instructions.

## 8. Browser support & accessibility

- Responsive from ~320px mobile up through large desktop
- Keyboard-navigable nav, form and carousel; visible focus states
- Respects `prefers-reduced-motion`
- Tested against current Chrome, Safari, Firefox and Edge
