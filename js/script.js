/**
 * FlowSync Landing Page — script.js
 * ============================================================
 * Interactions:
 *  1. Sticky / shrinking navbar on scroll
 *  2. Mobile hamburger menu toggle
 *  3. Smooth scroll for anchor links
 *  4. IntersectionObserver: fade-in reveals with stagger
 *  5. Testimonial slider (drag + button + autoplay)
 *  6. Animated number counters (triggered on viewport enter)
 *  7. Pricing toggle (monthly / annual billing)
 *  8. CTA form validation with feedback
 * ============================================================
 */

'use strict';

/* ============================================================
   1. STICKY / SHRINKING NAVBAR
   ============================================================
   Adds .is-scrolled to the header once the user scrolls past
   a threshold. CSS transitions handle the visual change.
   ============================================================ */
(function initStickyNav() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const SCROLL_THRESHOLD = 50; // px

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  // Passive listener for better scroll performance
  window.addEventListener('scroll', onScroll, { passive: true });
  // Fire once on load in case the page is already scrolled
  onScroll();
})();


/* ============================================================
   2. MOBILE HAMBURGER MENU
   ============================================================
   Toggles aria-expanded and adds .nav--open to the nav links.
   Closes the menu when any nav link is clicked.
   ============================================================ */
(function initMobileMenu() {
  const btn   = document.getElementById('hamburger-btn');
  const links = document.getElementById('nav-links');
  if (!btn || !links) return;

  function openMenu() {
    links.classList.add('nav--open');
    btn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    links.classList.remove('nav--open');
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  // Close when a link is clicked (navigating away)
  links.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* ============================================================
   3. SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================
   Native CSS scroll-behavior: smooth is set, but this JS
   version provides better cross-browser support and adds
   an offset for the fixed navbar height.
   ============================================================ */
(function initSmoothScroll() {
  // Select all internal anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return; // Skip empty anchors

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      // Calculate offset for sticky navbar
      const navHeight = document.getElementById('site-header')?.offsetHeight ?? 68;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 16;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   4. INTERSECTION OBSERVER — SCROLL REVEAL WITH STAGGER
   ============================================================
   All elements with class .reveal are observed. When they
   enter the viewport, .is-visible is added. Items inside
   the same section are staggered with a short delay.
   ============================================================ */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  // Group siblings for stagger: track each parent's child index
  const parentCounters = new WeakMap();

  revealEls.forEach(el => {
    const parent = el.parentElement;
    if (!parentCounters.has(parent)) {
      parentCounters.set(parent, 0);
    }
    const idx = parentCounters.get(parent);
    // Apply stagger delay (max 400ms so it doesn't feel slow)
    el.style.transitionDelay = `${Math.min(idx * 80, 400)}ms`;
    parentCounters.set(parent, idx + 1);
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Unobserve after revealing so it stays visible
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12, // Trigger when 12% is visible
      rootMargin: '0px 0px -50px 0px', // Slight bottom offset
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   5. TESTIMONIAL SLIDER
   ============================================================
   A vanilla slider that supports:
   - Previous / Next buttons
   - Dot pagination
   - Auto-play (paused on hover / focus)
   - Touch / drag swipe
   ============================================================ */
(function initTestimonialSlider() {
  const track   = document.getElementById('testimonials-track');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const dotsEl  = document.getElementById('slider-dots');
  if (!track) return;

  const cards       = Array.from(track.querySelectorAll('.testimonial-card'));
  const totalCards  = cards.length;
  let currentIndex  = 0;
  let autoplayTimer = null;

  // Determine visible cards based on viewport width
  function getVisibleCount() {
    if (window.innerWidth >= 768) return 2;
    return 1;
  }

  // Calculate maximum slide index
  function maxIndex() {
    return Math.max(0, totalCards - getVisibleCount());
  }

  // Build dot controls
  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = `slider-dot${i === currentIndex ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  // Update the active dot
  function updateDots() {
    if (!dotsEl) return;
    dotsEl.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentIndex);
      dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
    });
  }

  // Move to a specific index
  function goTo(index) {
    currentIndex = Math.max(0, Math.min(index, maxIndex()));

    // Calculate the translated percentage based on each card's width
    // Each card takes up (100 / visibleCount) % of the track
    const visibleCount  = getVisibleCount();
    const cardWidth     = 100 / visibleCount;  // % per card
    const gap           = 24;                  // matches var(--space-6) in px
    // We use CSS gap-aware transform: translate by card widths + gaps
    const offset = currentIndex * (track.offsetWidth / visibleCount + gap);
    track.style.transform = `translateX(-${offset}px)`;

    updateDots();

    // Update ARIA on buttons
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex();
  }

  function next() { goTo(currentIndex + 1); }
  function prev() { goTo(currentIndex - 1); }

  // Autoplay
  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => {
      // Loop back to start
      goTo(currentIndex >= maxIndex() ? 0 : currentIndex + 1);
    }, 5000);
  }

  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  // Button event listeners
  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    const sliderSection = document.getElementById('testimonials');
    if (!sliderSection) return;
    const rect = sliderSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;

    if (e.key === 'ArrowLeft')  { prev(); stopAutoplay(); }
    if (e.key === 'ArrowRight') { next(); stopAutoplay(); }
  });

  // Pause autoplay on hover / focus
  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);
  track.addEventListener('focusin',    stopAutoplay);
  track.addEventListener('focusout',   startAutoplay);

  // Touch / swipe support
  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', e => {
    touchStartX  = e.changedTouches[0].clientX;
    stopAutoplay();
  }, { passive: true });

  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    const SWIPE_THRESHOLD = 50; // px

    if (Math.abs(diff) > SWIPE_THRESHOLD) {
      diff > 0 ? next() : prev();
    }
    startAutoplay();
  }, { passive: true });

  // Re-init on resize (visible count may change)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDots();
      goTo(Math.min(currentIndex, maxIndex()));
    }, 200);
  });

  // Initial setup
  buildDots();
  goTo(0);
  startAutoplay();
})();


/* ============================================================
   6. ANIMATED NUMBER COUNTERS
   ============================================================
   Each .stat-item__number has a data-target attribute.
   When the element enters the viewport, we animate the
   count from 0 to the target over ~1.5 seconds.
   ============================================================ */
(function initCounters() {
  const counterEls = document.querySelectorAll('.stat-item__number[data-target]');
  if (!counterEls.length) return;

  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1500; // ms
    const start    = performance.now();

    // Ease-out cubic function for natural deceleration
    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(easeOutCubic(progress) * target);
      
      // Format large numbers with commas
      el.textContent = value.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counterEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   7. PRICING TOGGLE — MONTHLY / ANNUAL
   ============================================================
   Clicking the billing toggle swaps displayed prices.
   Each .price-amount has data-monthly and data-annual attrs.
   ============================================================ */
(function initPricingToggle() {
  const monthlyBtn = document.getElementById('billing-monthly');
  const annualBtn  = document.getElementById('billing-annual');
  const priceEls   = document.querySelectorAll('.price-amount');
  if (!monthlyBtn || !annualBtn) return;

  function setMode(mode) {
    // Update button states
    monthlyBtn.classList.toggle('toggle-btn--active', mode === 'monthly');
    annualBtn.classList.toggle('toggle-btn--active',  mode === 'annual');
    monthlyBtn.setAttribute('aria-pressed', mode === 'monthly' ? 'true' : 'false');
    annualBtn.setAttribute('aria-pressed',  mode === 'annual'  ? 'true' : 'false');

    // Update displayed prices with a quick scale animation
    priceEls.forEach(el => {
      const val = el.getAttribute(`data-${mode}`);
      if (val === undefined) return;

      // Micro-animation: scale down and back up
      el.style.transform = 'scale(0.85)';
      el.style.opacity = '0';

      setTimeout(() => {
        el.textContent = `$${val}`;
        el.style.transform = 'scale(1)';
        el.style.opacity = '1';
      }, 150);
    });
  }

  monthlyBtn.addEventListener('click', () => setMode('monthly'));
  annualBtn.addEventListener('click',  () => setMode('annual'));

  // Initial state
  setMode('monthly');
})();


/* ============================================================
   8. CTA FORM VALIDATION
   ============================================================
   Simple email validation with ARIA live feedback.
   Simulates an async submission with a loading state.
   ============================================================ */
(function initCtaForm() {
  const form    = document.getElementById('cta-form');
  const input   = document.getElementById('cta-email');
  const msgEl   = document.getElementById('cta-form-msg');
  const submitBtn = document.getElementById('cta-submit-btn');
  if (!form || !input || !msgEl) return;

  // Robust email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(message) {
    input.classList.add('is-error');
    input.setAttribute('aria-invalid', 'true');
    msgEl.className = 'cta-form__msg is-error';
    msgEl.textContent = message;
  }

  function setSuccess(message) {
    input.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
    msgEl.className = 'cta-form__msg is-success';
    msgEl.textContent = message;
  }

  function clearState() {
    input.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
    msgEl.textContent = '';
    msgEl.className = 'cta-form__msg';
  }

  // Clear error on input change
  input.addEventListener('input', clearState);

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = input.value.trim();

    // Validate
    if (!email) {
      setError('Please enter your email address.');
      input.focus();
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address (e.g. you@work.com).');
      input.focus();
      return;
    }

    // Simulate loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Joining...';

    // Simulate async API call (replace with real fetch in production)
    await new Promise(resolve => setTimeout(resolve, 1200));

    submitBtn.disabled = false;
    submitBtn.textContent = 'Start for Free →';

    // Show success
    setSuccess(`🎉 You're on the list! Check ${email} for your invite.`);
    input.value = '';
  });
})();


/* ============================================================
   9. ACTIVE NAV LINK HIGHLIGHTING (ScrollSpy)
   ============================================================
   Observes sections and highlights the corresponding nav
   link as the user scrolls through the page.
   ============================================================ */
(function initScrollSpy() {
  const navLinks = document.querySelectorAll('.nav__link');
  if (!navLinks.length) return;

  const sectionIds = Array.from(navLinks)
    .map(link => link.getAttribute('href')?.replace('#', ''))
    .filter(Boolean);

  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle(
            'nav__link--active',
            link.getAttribute('href') === `#${id}`
          );
        });
      });
    },
    {
      // Trigger when section is ~30% into the viewport
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0,
    }
  );

  sections.forEach(section => observer.observe(section));
})();


/* ============================================================
   UTILITIES
   ============================================================ */

/**
 * Debounce: limits how often a function fires.
 * Used for resize event handlers.
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
