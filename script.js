/* ============================================
   NEXUS LOGIN — script.js
   - Floating particle canvas
   - Password visibility toggle
   - Form submit ripple + shake
   - Input label float effect
============================================ */

/* ── Particle canvas ────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -9999, y: -9999 };
  const COUNT     = 70;
  const MAX_DIST  = 130;
  const COLORS    = ['rgba(124,92,252,', 'rgba(78,205,196,', 'rgba(192,132,252,'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - .5) * .3;
      this.vy = -(Math.random() * .5 + .2);
      this.r  = Math.random() * 1.8 + .4;
      this.alpha = Math.random() * .5 + .2;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.life  = 0;
      this.maxLife = Math.random() * 300 + 150;
    }

    update() {
      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 80) {
        this.vx += (dx / d) * .06;
        this.vy += (dy / d) * .06;
      }

      this.x += this.vx;
      this.y += this.vy;
      this.life++;

      // Fade in/out
      const t = this.life / this.maxLife;
      if (t < .15)       this.alpha = (t / .15) * .55;
      else if (t > .75)  this.alpha = ((1 - t) / .25) * .55;

      if (this.life >= this.maxLife || this.y < -10) this.reset(false);

      // Clamp velocity
      this.vx = Math.max(-1, Math.min(1, this.vx));
      this.vy = Math.max(-1, Math.min(-.05, this.vy));
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.fill();
    }
  }

  function initParticles() {
    particles = Array.from({ length: COUNT }, () => new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124,92,252,${.12 * (1 - d / MAX_DIST)})`;
          ctx.lineWidth   = .6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  resize();
  initParticles();
  loop();
})();


/* ── Brand panel spotlight (follows cursor) ── */
(function initSpotlight() {
  const panel = document.querySelector('.brand-panel');
  if (!panel) return;

  panel.addEventListener('pointermove', e => {
    const rect = panel.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    panel.style.setProperty('--mx', x + '%');
    panel.style.setProperty('--my', y + '%');
  });
})();


/* ── Form card 3D tilt ──────────────────── */
(function initTilt() {
  const card = document.querySelector('.form-card');
  const panel = document.querySelector('.form-panel');
  if (!card || !panel) return;

  const STRENGTH = 6; // max degrees

  panel.addEventListener('pointermove', e => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;   // 0–1
    const py = (e.clientY - rect.top)  / rect.height;  // 0–1

    const rotX = (0.5 - py) * STRENGTH * 2;
    const rotY = (px - 0.5) * STRENGTH * 2;

    card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    card.style.setProperty('--cx', (px * 100) + '%');
    card.style.setProperty('--cy', (py * 100) + '%');
  });

  panel.addEventListener('pointerleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
})();


/* ── Magnetic submit button ─────────────── */
(function initMagneticButton() {
  const btn = document.querySelector('.btn-submit');
  if (!btn) return;
  const STRENGTH = 14;

  btn.addEventListener('pointermove', e => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width  / 2;
    const y = e.clientY - rect.top  - rect.height / 2;
    btn.style.transform = `translate(${(x / rect.width) * STRENGTH}px, ${(y / rect.height) * STRENGTH}px)`;
  });

  btn.addEventListener('pointerleave', () => {
    btn.style.transform = 'translate(0, 0)';
  });
})();


/* ── Live email validity checkmark ─────── */
(function initEmailCheck() {
  const input = document.getElementById('email');
  const check = document.getElementById('emailCheck');
  if (!input || !check) return;

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  input.addEventListener('input', () => {
    const valid = isValidEmail(input.value.trim());
    check.classList.toggle('show', valid);
    input.classList.toggle('success', valid);
    if (valid) input.classList.remove('error');
  });
})();


/* ── Staggered field entrance on load ──── */
(function initFieldEntrance() {
  const groups = document.querySelectorAll('.field-group, .btn-submit, .divider, .oauth-row, .signup-prompt');
  groups.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(14px)';
    el.style.transition = `opacity .5s ease ${0.15 + i * 0.07}s, transform .5s cubic-bezier(.22,1,.36,1) ${0.15 + i * 0.07}s`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    });
  });
})();
(function initPasswordToggle() {
  const btn   = document.getElementById('togglePw');
  const input = document.getElementById('password');
  if (!btn || !input) return;

  const eyeOpen  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const eyeClosed = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

  btn.addEventListener('click', () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    btn.innerHTML = showing ? eyeOpen : eyeClosed;
    btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });
})();


/* ── Form submit ────────────────────────── */
(function initFormSubmit() {
  const form = document.querySelector('.login-form');
  const btn  = document.querySelector('.btn-submit');
  if (!form || !btn) return;

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function shakeCard() {
    const card = document.querySelector('.form-card');
    card.style.animation = 'none';
    card.offsetHeight; // reflow
    card.style.animation = 'shake .4s ease';
  }

  // Inject shake keyframes dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-8px); }
      40%       { transform: translateX(8px); }
      60%       { transform: translateX(-5px); }
      80%       { transform: translateX(5px); }
    }
    @keyframes ripple {
      to { transform: scale(4); opacity: 0; }
    }
    .btn-ripple {
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,.25);
      width: 40px; height: 40px;
      transform: scale(0);
      pointer-events: none;
      animation: ripple .5s linear;
    }
    .field-input.error {
      border-color: #f87171 !important;
      box-shadow: 0 0 0 3px rgba(248,113,113,.2) !important;
    }
  `;
  document.head.appendChild(style);

  function createRipple(e) {
    const rect = btn.getBoundingClientRect();
    const rip  = document.createElement('span');
    rip.classList.add('btn-ripple');
    rip.style.left = (e.clientX - rect.left - 20) + 'px';
    rip.style.top  = (e.clientY - rect.top  - 20) + 'px';
    btn.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
  }

  btn.addEventListener('click', createRipple);

  form.addEventListener('submit', e => {
    e.preventDefault();

    const emailInput = document.getElementById('email');
    const pwInput    = document.getElementById('password');
    let valid = true;

    // Clear errors
    [emailInput, pwInput].forEach(i => i.classList.remove('error'));

    if (!isValidEmail(emailInput.value.trim())) {
      emailInput.classList.add('error');
      valid = false;
    }
    if (pwInput.value.length < 6) {
      pwInput.classList.add('error');
      valid = false;
    }

    if (!valid) {
      shakeCard();
      return;
    }

    // Simulate loading
    const textEl = btn.querySelector('.btn-text');
    const origText = textEl.textContent;
    btn.disabled = true;
    textEl.textContent = 'Signing in…';
    btn.style.opacity = '.8';

    setTimeout(() => {
      btn.disabled = false;
      textEl.textContent = origText;
      btn.style.opacity = '1';
      // In a real app: redirect or handle response here
    }, 1800);
  });

  // Clear error on input
  document.querySelectorAll('.field-input').forEach(input => {
    input.addEventListener('input', () => input.classList.remove('error'));
  });
})();
