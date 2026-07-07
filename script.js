/* =========================================================================
   SWIFT THREADS — SYSTEM FLOW STORYBOARD
   Vanilla JS: nav behaviour, scroll reveal, flow spine progress, tabs.
========================================================================= */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('.navlink').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------------------------------
     Top scroll progress bar (whole-document read progress)
  --------------------------------------------------------------------- */
  var scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop;
    var height = doc.scrollHeight - doc.clientHeight;
    var pct = height > 0 ? (scrollTop / height) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = pct + '%';
  }

  /* ---------------------------------------------------------------------
     Back-to-top button
  --------------------------------------------------------------------- */
  var toTop = document.getElementById('toTop');

  function updateToTop() {
    if (!toTop) return;
    if (window.scrollY > window.innerHeight * 0.8) {
      toTop.classList.add('is-visible');
    } else {
      toTop.classList.remove('is-visible');
    }
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------
     Flow spine fill — tracks scroll progress through the #flow section
  --------------------------------------------------------------------- */
  var flowTimeline = document.getElementById('flowTimeline');
  var spineFill = document.getElementById('spineFill');

  function updateSpineFill() {
    if (!flowTimeline || !spineFill) return;
    var rect = flowTimeline.getBoundingClientRect();
    var viewportH = window.innerHeight;

    // How far the viewport centre has travelled through the timeline.
    var total = rect.height + viewportH * 0.5;
    var travelled = viewportH * 0.7 - rect.top;
    var pct = (travelled / total) * 100;
    pct = Math.max(0, Math.min(100, pct));

    spineFill.style.height = pct + '%';
  }

  /* ---------------------------------------------------------------------
     Combined scroll handler (rAF-throttled)
  --------------------------------------------------------------------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateScrollProgress();
      updateToTop();
      updateSpineFill();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------------------------------------------------------------------
     Scroll-reveal for [data-reveal] elements
  --------------------------------------------------------------------- */
  var revealTargets = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // No IntersectionObserver support, or the visitor asked for reduced motion:
    // show everything immediately rather than risk content staying hidden.
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------------
     Flow step markers light up individually as each is scrolled to
  --------------------------------------------------------------------- */
  var flowSteps = document.querySelectorAll('.flow-step');

  if ('IntersectionObserver' in window) {
    var stepObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.4 }
    );
    flowSteps.forEach(function (el) { stepObserver.observe(el); });
  } else {
    flowSteps.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------------
     Active nav-link tracking by section in view
  --------------------------------------------------------------------- */
  var sections = document.querySelectorAll('main section[id]');
  var navlinkMap = {};
  document.querySelectorAll('.navlink').forEach(function (link) {
    navlinkMap[link.dataset.section] = link;
  });

  if ('IntersectionObserver' in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = navlinkMap[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            Object.keys(navlinkMap).forEach(function (key) {
              navlinkMap[key].classList.remove('is-active');
            });
            link.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach(function (el) { sectionObserver.observe(el); });
  }

  /* ---------------------------------------------------------------------
     Platform module tabs (Customer / Driver / Admin / Shop-Seller)
  --------------------------------------------------------------------- */
  var tabs = document.querySelectorAll('.modules__tab');
  var panels = document.querySelectorAll('.modules__panel');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.dataset.target;

      tabs.forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      panels.forEach(function (panel) {
        if (panel.id === 'panel-' + target) {
          panel.hidden = false;
          panel.classList.add('is-active');
        } else {
          panel.hidden = true;
          panel.classList.remove('is-active');
        }
      });
    });
  });

  /* ---------------------------------------------------------------------
     Initial paint
  --------------------------------------------------------------------- */
  updateScrollProgress();
  updateToTop();
  updateSpineFill();
})();