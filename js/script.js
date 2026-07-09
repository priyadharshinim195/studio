/* =========================================================
   APERTURE STUDIOS — script.js
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Config: fill these in before deploying ---------- */
  const CONFIG = {
    // Python (Flask) backend — see backend/README.md "Setup"
    // Local dev default. Change to your deployed API URL in production,
    // e.g. 'https://api.aperturestudios.example/api/enquiry'
    backendEnquiryUrl: 'http://localhost:5000/api/enquiry',

    // Razorpay — see README.md "Online payments setup"
    razorpayKeyId: 'YOUR_RAZORPAY_KEY_ID',
    studioName: 'Aperture Studios',
    studioLogo: '', // optional URL to a square logo for the checkout modal
    studioEmail: 'hello@aperturestudios.example',
    studioPhone: '+919876543210'
  };

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: solid on scroll ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Hero aperture-iris open animation ---------- */
  const apertureGraphic = document.getElementById('aperture-graphic');
  requestAnimationFrame(() => {
    setTimeout(() => apertureGraphic && apertureGraphic.classList.add('opened'), 300);
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Portfolio gallery ---------- */
  const galleryData = [
    { cat: 'wedding',   seed: 'ap-gal-wedding-1',   title: 'Temple Vows',        sub: 'Wedding, Coimbatore' },
    { cat: 'wedding',   seed: 'ap-gal-wedding-2',   title: 'First Dance',        sub: 'Wedding, Ooty' },
    { cat: 'wedding',   seed: 'ap-gal-wedding-3',   title: 'Garland Exchange',   sub: 'Wedding, Chennai' },
    { cat: 'maternity', seed: 'ap-gal-maternity-1', title: 'Golden Hour',        sub: 'Maternity Session' },
    { cat: 'maternity', seed: 'ap-gal-maternity-2', title: 'Quiet Anticipation', sub: 'Maternity Session' },
    { cat: 'baby',      seed: 'ap-gal-baby-1',      title: 'First Portrait',     sub: 'Newborn, Studio' },
    { cat: 'baby',      seed: 'ap-gal-baby-2',      title: 'Little Hands',       sub: 'Newborn, Studio' },
    { cat: 'events',    seed: 'ap-gal-events-1',    title: 'Annual Gala',        sub: 'Corporate Event' },
    { cat: 'events',    seed: 'ap-gal-events-2',    title: 'Milestone Toast',    sub: 'Anniversary Event' },
    { cat: 'portrait',  seed: 'ap-gal-portrait-1',  title: 'Studio Light',       sub: 'Portrait Session' },
    { cat: 'portrait',  seed: 'ap-gal-portrait-2',  title: 'Family, Three',      sub: 'Family Portrait' },
    { cat: 'wedding',   seed: 'ap-gal-wedding-4',   title: 'Reception Glow',     sub: 'Wedding, Coimbatore' }
  ];

  const grid = document.getElementById('gallery-grid');
  galleryData.forEach(item => {
    const fig = document.createElement('figure');
    fig.className = 'gallery-item reveal in-view';
    fig.dataset.category = item.cat;
    fig.innerHTML = `
      <img src="https://picsum.photos/seed/${item.seed}/600/${750}" alt="${item.title} — ${item.sub}" loading="lazy">
      <figcaption class="gallery-caption mono">${item.title} — ${item.sub}</figcaption>
    `;
    grid.appendChild(fig);
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const filter = btn.dataset.filter;
      grid.querySelectorAll('.gallery-item').forEach(item => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hide', !show);
      });
    });
  });

  /* ---------- Testimonial carousel ---------- */
  const track = document.getElementById('testi-track');
  const cards = track ? Array.from(track.children) : [];
  const dotsWrap = document.getElementById('testi-dots');
  const prevBtn = document.getElementById('testi-prev');
  const nextBtn = document.getElementById('testi-next');
  let testiIndex = 0;
  let testiTimer;

  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToTesti(i));
    dotsWrap.appendChild(dot);
  });

  function goToTesti(i) {
    testiIndex = (i + cards.length) % cards.length;
    track.style.transform = `translateX(-${testiIndex * 100}%)`;
    dotsWrap.querySelectorAll('button').forEach((d, di) => d.classList.toggle('active', di === testiIndex));
    resetTestiTimer();
  }
  function resetTestiTimer() {
    clearInterval(testiTimer);
    testiTimer = setInterval(() => goToTesti(testiIndex + 1), 6000);
  }
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => goToTesti(testiIndex - 1));
    nextBtn.addEventListener('click', () => goToTesti(testiIndex + 1));
    resetTestiTimer();
  }

  /* ---------- Enquiry form -> Python (Flask) backend ---------- */
  const form = document.getElementById('enquiry-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('enquiry-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      service: form.service.value,
      date: form.date.value || 'Not specified',
      message: form.message.value.trim(),
      website: form.website ? form.website.value : '' // honeypot, should stay empty
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending\u2026';

    try {
      const res = await fetch(CONFIG.backendEnquiryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      let result = {};
      try { result = await res.json(); } catch (_) { /* non-JSON response */ }

      if (res.ok && result.success) {
        statusEl.textContent = result.message || 'Thank you \u2014 your enquiry has been sent. We\u2019ll reply within two business hours.';
        statusEl.classList.add('ok');
        form.reset();
      } else {
        throw new Error(result.message || `Server responded with ${res.status}`);
      }
    } catch (err) {
      console.error('Enquiry backend error:', err);
      // Fallback so the form is never a dead end: open the visitor's mail
      // client pre-filled with the enquiry if the backend can't be reached.
      const subject = encodeURIComponent(`New enquiry: ${data.service} — ${data.name}`);
      const body = encodeURIComponent(
        `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nService: ${data.service}\nPreferred date: ${data.date}\n\nMessage:\n${data.message}`
      );
      statusEl.textContent = 'Couldn\u2019t reach the enquiry server, so we\u2019ve opened your email app instead \u2014 please hit send there.';
      statusEl.classList.add('err');
      window.location.href = `mailto:${CONFIG.studioEmail}?subject=${subject}&body=${body}`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry';
    }
  });

  /* ---------- Online payment (Razorpay) ---------- */
  const payButtons = document.querySelectorAll('.pay-btn');
  payButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.dataset.plan;
      const amount = parseInt(btn.dataset.amount, 10); // paise (₹1 = 100 paise)

      if (!window.Razorpay || CONFIG.razorpayKeyId.startsWith('YOUR_')) {
        alert(
          `Online payment isn't configured yet.\n\n` +
          `To enable payments, add your Razorpay Key ID in js/script.js (CONFIG.razorpayKeyId).\n\n` +
          `In the meantime, call ${CONFIG.studioPhone} or email ${CONFIG.studioEmail} to reserve the "${plan}" package.`
        );
        return;
      }

      const options = {
        key: CONFIG.razorpayKeyId,
        amount: amount, // smallest currency unit (paise)
        currency: 'INR',
        name: CONFIG.studioName,
        description: `${plan} package \u2014 booking advance`,
        image: CONFIG.studioLogo || undefined,
        // NOTE: For production, create the Razorpay Order server-side and pass
        // order_id here instead of a raw amount, so the amount can't be tampered
        // with client-side. See README.md for details.
        handler: function (response) {
          alert(`Payment received. Reference ID: ${response.razorpay_payment_id}\nWe\u2019ll confirm your ${plan} booking by email shortly.`);
        },
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        theme: { color: '#B8935F' }
      };

      const rzp = new Razorpay(options);
      rzp.on('payment.failed', function (response) {
        alert('Payment failed. Please try again or contact the studio to complete your booking.');
        console.error(response.error);
      });
      rzp.open();
    });
  });

});
