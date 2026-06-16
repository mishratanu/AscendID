/* =====================================================
   AscendID — Landing Page JavaScript
   ===================================================== */

/* ── Navbar scroll effect ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── Generate fake QR grid ── */
function generateQR() {
  const grid = document.getElementById('qr-grid');
  if (!grid) return;
  const pattern = [
    1,1,1,0,1,1,1,
    1,0,1,0,1,0,1,
    1,0,1,1,1,0,1,
    0,1,0,1,0,1,0,
    1,0,1,1,1,0,1,
    1,0,0,0,0,0,1,
    1,1,1,0,1,1,1,
  ];
  pattern.forEach(bit => {
    const cell = document.createElement('div');
    cell.className = 'qr-cell' + (bit ? ' on' : '');
    grid.appendChild(cell);
  });
}
generateQR();

/* ── Intersection Observer for animations ── */
const observerOpts = { threshold: 0.15 };

/* Counter animation utility */
function animateCounter(el, target, duration = 1800, decimals = 0) {
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
    const val = eased * target;
    el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.floor(val).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toLocaleString();
  }
  requestAnimationFrame(step);
}

/* Stats counters */
const statCounters = document.querySelectorAll('.count');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      animateCounter(el, target, 2000, 0);
      statsObserver.unobserve(el);
    }
  });
}, observerOpts);
statCounters.forEach(el => statsObserver.observe(el));

/* Feature metric counter */
const fmVal = document.querySelector('.fm-val');
if (fmVal) {
  const fmObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(fmVal, 98.7, 2000, 1);
        fmObserver.unobserve(entry.target);
      }
    });
  }, observerOpts);
  fmObserver.observe(fmVal);
}

/* Slide-in cards */
const slideEls = document.querySelectorAll('.feat-card, .step-item, .stat-block, .trust-left, .fraud-card');
const slideObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = `slide-in-up 0.6s ease ${i * 0.08}s both`;
      entry.target.style.opacity = '1';
      slideObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

slideEls.forEach(el => {
  el.style.opacity = '0';
  slideObserver.observe(el);
});

/* ── Fraud bar animation ── */
const fraudFills = document.querySelectorAll('.fraud-fill, .stat-fill');
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.transition = 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
fraudFills.forEach(el => barObserver.observe(el));

/* ── Smooth nav link scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── Passport hover tilt ── */
const passportFloat = document.querySelector('.passport-float');
const heroVisual = document.querySelector('.hero-visual');
if (heroVisual && passportFloat) {
  heroVisual.addEventListener('mousemove', (e) => {
    const rect = heroVisual.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / rect.width;
    const dy = (e.clientY - cy) / rect.height;
    passportFloat.style.transform = `
      perspective(800px)
      rotateY(${dx * 12}deg)
      rotateX(${-dy * 8}deg)
      translateY(-12px)
    `;
  });
  heroVisual.addEventListener('mouseleave', () => {
    passportFloat.style.transform = '';
    passportFloat.style.transition = 'transform 0.6s ease';
    setTimeout(() => { passportFloat.style.transition = ''; }, 600);
  });
}

/* ── CTA button ripple effect ── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      background: rgba(255,255,255,0.15);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple-expand 0.5s ease-out forwards;
      pointer-events: none;
    `;
    if (!document.querySelector('#ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = '@keyframes ripple-expand { to { transform: scale(2.5); opacity: 0; } }';
      document.head.appendChild(style);
    }
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});
