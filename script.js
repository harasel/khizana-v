/* ==========================================================================
   KHIZANA — INTERACTIONS
   Vanilla JS. No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Sticky nav background on scroll
  --------------------------------------------------------------------- */
  var nav = document.getElementById('siteNav');
  function onScrollNav() {
    if (window.scrollY > 12) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------------------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navMobile = document.getElementById('navMobile');
  navToggle.addEventListener('click', function () {
    var isOpen = navMobile.classList.toggle('is-open');
    nav.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navMobile.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      navMobile.classList.remove('is-open');
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------------------------------------------------------------
     Cursor glow (desktop only, decorative)
  --------------------------------------------------------------------- */
  var glow = document.getElementById('cursorGlow');
  if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    window.addEventListener('mousemove', function (e) {
      glow.classList.add('is-active');
      glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    }, { passive: true });
    window.addEventListener('mouseleave', function () { glow.classList.remove('is-active'); });
  }

  /* ---------------------------------------------------------------------
     Scroll reveal
  --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------------
     Hero stage: blueprint <-> render tabs, with a gentle autoplay
  --------------------------------------------------------------------- */
  var stageCanvas = document.getElementById('stageCanvas');
  var stageTabs = document.querySelectorAll('.stage-tab');
  var stageAutoplayTimer = null;
  var stageUserControlled = false;

  function setStageMode(mode) {
    stageTabs.forEach(function (t) {
      t.classList.toggle('is-active', t.dataset.mode === mode);
    });
    stageCanvas.classList.toggle('is-render', mode === 'render');
  }

  stageTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      stageUserControlled = true;
      if (stageAutoplayTimer) clearInterval(stageAutoplayTimer);
      setStageMode(tab.dataset.mode);
    });
  });

  function startStageAutoplay() {
    if (reduceMotion) return;
    var mode = 'blueprint';
    stageAutoplayTimer = setInterval(function () {
      if (stageUserControlled) return;
      mode = mode === 'blueprint' ? 'render' : 'blueprint';
      setStageMode(mode);
    }, 3200);
  }
  startStageAutoplay();

  /* ---------------------------------------------------------------------
     Workflow rail progress line (desktop)
  --------------------------------------------------------------------- */
  var railProgress = document.getElementById('railProgress');
  var workflowRail = document.getElementById('workflowRail');

  function updateRailProgress() {
    if (!railProgress || !workflowRail) return;
    var rect = workflowRail.getBoundingClientRect();
    var vh = window.innerHeight;
    var total = rect.height;
    var visibleStart = vh * 0.75;
    var progressed = visibleStart - rect.top;
    var pct = Math.max(0, Math.min(1, progressed / (total - vh * 0.25)));
    railProgress.style.height = (pct * 100) + '%';
  }
  window.addEventListener('scroll', updateRailProgress, { passive: true });
  window.addEventListener('resize', updateRailProgress);
  updateRailProgress();

  /* ---------------------------------------------------------------------
     Animated stat counters
  --------------------------------------------------------------------- */
  var statEls = document.querySelectorAll('.stat-num');
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var isDecimal = String(target).indexOf('.') !== -1;
    var duration = 1400;
    var startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min(1, (ts - startTime) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = isDecimal ? value.toFixed(1) : Math.round(value).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var statIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statEls.forEach(function (el) { statIO.observe(el); });
  } else {
    statEls.forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ---------------------------------------------------------------------
     Pricing: monthly / annual billing toggle
  --------------------------------------------------------------------- */
  var billingSwitch = document.getElementById('billingSwitch');
  var billingLabels = document.querySelectorAll('.billing-label');
  var priceAmounts = document.querySelectorAll('.price-amount .amount[data-monthly]');

  billingSwitch.addEventListener('click', function () {
    var checked = billingSwitch.getAttribute('aria-checked') === 'true';
    var next = !checked;
    billingSwitch.setAttribute('aria-checked', String(next));

    billingLabels.forEach(function (label) {
      var isAnnualLabel = label.dataset.billing === 'annual';
      label.classList.toggle('is-active', next ? isAnnualLabel : !isAnnualLabel);
    });

    priceAmounts.forEach(function (amountEl) {
      var value = next ? amountEl.dataset.annual : amountEl.dataset.monthly;
      amountEl.textContent = 'AED ' + value;
    });
  });

  /* ---------------------------------------------------------------------
     Demo modal
  --------------------------------------------------------------------- */
  var demoModal = document.getElementById('demoModal');
  var watchDemoBtn = document.getElementById('watchDemoBtn');
  var modalSceneFill = document.getElementById('modalSceneFill');
  var modalCaption = document.getElementById('modalCaption');
  var modalTimer = null;

  var demoScenes = [
    'Capturing room measurements…',
    'Generating a buildable layout…',
    'Customizing doors, finishes and colour…',
    'Rendering the 3D presentation…',
    'Calculating the quotation…',
    'Sharing the proposal with the client…',
    'Client approved — workshop documents ready.'
  ];

  function openModal() {
    demoModal.classList.add('is-open');
    demoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    runDemoSequence();
  }

  function closeModal() {
    demoModal.classList.remove('is-open');
    demoModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (modalTimer) clearInterval(modalTimer);
    modalSceneFill.style.width = '0%';
  }

  function runDemoSequence() {
    var i = 0;
    modalCaption.textContent = demoScenes[0];
    modalSceneFill.style.width = '0%';
    if (modalTimer) clearInterval(modalTimer);
    modalTimer = setInterval(function () {
      i++;
      if (i >= demoScenes.length) {
        clearInterval(modalTimer);
        return;
      }
      modalCaption.textContent = demoScenes[i];
      modalSceneFill.style.width = ((i / (demoScenes.length - 1)) * 100) + '%';
    }, 1400);
  }

  watchDemoBtn.addEventListener('click', openModal);
  demoModal.querySelectorAll('[data-close-modal]').forEach(function (el) {
    el.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && demoModal.classList.contains('is-open')) closeModal();
  });

  /* ---------------------------------------------------------------------
     Smooth-scroll for in-page anchor links (accounts for fixed nav)
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navHeight = nav.offsetHeight;
      var top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

})();
