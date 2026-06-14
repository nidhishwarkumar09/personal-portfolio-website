/* ================================================================
   PERSONAL PORTFOLIO — script.js
   Responsibilities: Nav toggle · Active state · Form feedback · Scroll Reveal
   ================================================================ */

/* ── 1. MOBILE NAV TOGGLE ───────────────────────────────────── */
const navToggle = document.getElementById('navToggle');
const primaryNav = document.querySelector('.primary-nav');

if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    // Update aria-expanded for accessibility
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close nav when a link is clicked (single-page navigation feel)
  primaryNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ── 2. ACTIVE NAV STATE (from filename) ────────────────────── */
(function setActiveNav() {
  // Get last segment of URL path e.g. 'projects.html' or '' for root
  const currentFile = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const linkFile = link.getAttribute('href');
    link.classList.toggle('active', linkFile === currentFile);
  });
})();

/* ── 3. CONTACT FORM — AJAX SUBMISSION VIA FORMSPREE ────────── */
const form       = document.getElementById('contactForm');
const statusDiv  = document.getElementById('formStatus');
const submitBtn  = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();  // Prevent full page reload

    // Basic client-side validation
    const requiredFields = form.querySelectorAll('[required]');
    let valid = true;
    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        field.style.borderColor = '#F87171';  // Red border on empty field
        valid = false;
      } else {
        field.style.borderColor = '';          // Reset
      }
    });
    if (!valid) {
      showStatus('error', '✖ Please fill in all required fields.');
      return;
    }

    // Disable submit button during request
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    try {
      const response = await fetch(form.action, {
        method:  'POST',
        body:    new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        showStatus('success', '✔ Message sent! I\'ll get back to you within 24 hours.');
        form.reset();
      } else {
        const data = await response.json();
        const msg = data?.errors?.map(e => e.message).join(', ') || 'Submission failed.';
        showStatus('error', `✖ ${msg}`);
      }
    } catch {
      showStatus('error', '✖ Network error. Please email me directly.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message →';
    }
  });
}

function showStatus(type, message) {
  if (!statusDiv) return;
  statusDiv.className = `form-status ${type}`;
  statusDiv.textContent = message;
  statusDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ── 4. SCROLL REVEAL — IntersectionObserver ────────────────── */
(function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  // Graceful fallback: if IntersectionObserver is not supported, show all
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);   // Animate once only
      }
    });
  }, {
    threshold: 0.15,         // Trigger when 15% of the element is visible
    rootMargin: '0px 0px -40px 0px'  // Slight offset for natural feel
  });

  reveals.forEach(el => observer.observe(el));
})();
