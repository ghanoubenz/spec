/* ==========================================================================
   SPEC OIL & GAS — INTERACTION LAYER
   No dependencies. Progressive enhancement: everything degrades to a
   readable static page if JavaScript is unavailable.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     1. CURRENT YEAR
     --------------------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     2. HERO VIDEO
     Honours prefers-reduced-motion by holding the first frame instead of
     looping, and stops playback while the tab is hidden to save battery.
     --------------------------------------------------------------------- */
  var videos = [document.getElementById('heroVideo'),
                document.getElementById('cardVideo')].filter(Boolean);

  var safePlay = function (v) {
    var p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { /* autoplay refused — the still frame remains */ });
    }
  };

  videos.forEach(function (v) {
    if (reduceMotion) {
      v.removeAttribute('autoplay');
      v.removeAttribute('loop');
      v.pause();
    } else {
      safePlay(v);
    }
    v.addEventListener('loadeddata', function () { v.classList.add('is-ready'); });
  });

  // Stop playback while the tab is hidden — no point decoding frames nobody
  // is watching, and it spares battery on laptops and phones.
  if (videos.length && !reduceMotion) {
    document.addEventListener('visibilitychange', function () {
      videos.forEach(function (v) {
        if (document.hidden) { v.pause(); } else { safePlay(v); }
      });
    });
  }

  /* ---------------------------------------------------------------------
     3. HEADER SHADOW ON SCROLL
     --------------------------------------------------------------------- */
  var header = document.getElementById('header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------
     3. MOBILE NAVIGATION
     --------------------------------------------------------------------- */
  var toggle = document.getElementById('menuToggle');
  var drawer = document.getElementById('mobileNav');

  if (toggle && drawer) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close when a destination is chosen
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    // Reset if resized up into desktop layout
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1080) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     3b. MEGA PANELS
     Opens on hover (pointer) and on click/Enter (keyboard and touch).
     A short close delay lets the pointer travel from the trigger into the
     panel without it snapping shut on the way.
     --------------------------------------------------------------------- */
  var headerEl = document.getElementById('header');
  var panelTriggers = document.querySelectorAll('.nav__link[aria-controls]');

  if (headerEl && panelTriggers.length) {
    var closeTimer = null;
    var openPanelId = null;

    var setPanel = function (id, open) {
      var panel = document.getElementById(id);
      var trigger = document.querySelector('.nav__link[aria-controls="' + id + '"]');
      if (!panel || !trigger) return;
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    };

    var closeAll = function () {
      panelTriggers.forEach(function (t) {
        setPanel(t.getAttribute('aria-controls'), false);
      });
      openPanelId = null;
      headerEl.classList.remove('has-panel-open');
    };

    var openPanel = function (id) {
      if (openPanelId === id) return;
      if (openPanelId) setPanel(openPanelId, false);
      setPanel(id, true);
      openPanelId = id;
      headerEl.classList.add('has-panel-open');
    };

    var cancelClose = function () {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    };
    var scheduleClose = function () {
      cancelClose();
      closeTimer = setTimeout(closeAll, 180);
    };

    panelTriggers.forEach(function (trigger) {
      var id = trigger.getAttribute('aria-controls');
      var panel = document.getElementById(id);
      var item = trigger.closest('.nav__item');

      if (item) {
        item.addEventListener('mouseenter', function () { cancelClose(); openPanel(id); });
        item.addEventListener('mouseleave', scheduleClose);
      }
      if (panel) {
        panel.addEventListener('mouseenter', cancelClose);
        panel.addEventListener('mouseleave', scheduleClose);
      }

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        cancelClose();
        if (openPanelId === id) { closeAll(); } else { openPanel(id); }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openPanelId) {
        var t = document.querySelector('.nav__link[aria-controls="' + openPanelId + '"]');
        closeAll();
        if (t) t.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (openPanelId && !e.target.closest('.header')) closeAll();
    });

    // Leaving the header entirely closes whatever is open.
    headerEl.addEventListener('mouseleave', scheduleClose);
    headerEl.addEventListener('mouseenter', cancelClose);
  }

  /* ---------------------------------------------------------------------
     3c. CERTIFICATION LOGOS
     Text labels are the default. If a logo file in assets/img/certs/
     actually loads, swap the chip over to the artwork. A missing file
     simply leaves the text in place — no broken images.
     --------------------------------------------------------------------- */
  document.querySelectorAll('.cert-chip__logo').forEach(function (img) {
    var chip = img.closest('.cert-chip');
    if (!chip) return;
    var promote = function () {
      if (img.naturalWidth > 0) chip.classList.add('has-logo');
    };
    if (img.complete) { promote(); }
    img.addEventListener('load', promote);
    img.addEventListener('error', function () { img.remove(); });
  });

  /* ---------------------------------------------------------------------
     3d. EQUIPMENT CAROUSEL
     Native scroll-snap does the moving; JS only reflects state (which slide
     is active, caption text, progress, button availability). That means
     touch swipe and trackpad scroll work for free, and if JS fails the
     gallery is still a scrollable strip.
     --------------------------------------------------------------------- */
  var viewport = document.getElementById('equipViewport');

  if (viewport) {
    var slides   = Array.prototype.slice.call(viewport.querySelectorAll('.equip-slide'));
    var titleEl  = document.getElementById('equipTitle');
    var descEl   = document.getElementById('equipDesc');
    var progress = document.getElementById('equipProgress');
    var prevBtn  = document.getElementById('equipPrev');
    var nextBtn  = document.getElementById('equipNext');

    // The index is authoritative state, NOT something derived from scrollLeft
    // on demand. Smooth scrolling is asynchronous, so reading scroll position
    // straight after a click returns the position we are leaving, not the one
    // we are heading to — which strands the carousel on repeated presses.
    var index = 0;
    var lastRendered = -1;
    var lockUntil = 0;

    var nearestIndex = function () {
      var x = viewport.scrollLeft;
      var best = 0, bestDist = Infinity;
      slides.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft - viewport.offsetLeft - x);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };

    var render = function () {
      if (progress) {
        progress.style.width = (100 / slides.length) + '%';
        progress.style.transform = 'translateX(' + (index * 100) + '%)';
      }
      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= slides.length - 1;

      if (index === lastRendered) return;
      lastRendered = index;

      var img = slides[index].querySelector('img');
      if (!img) return;
      if (titleEl) titleEl.textContent = img.getAttribute('data-title') || '';
      if (descEl)  descEl.innerHTML    = img.getAttribute('data-desc')  || '';
    };

    var goTo = function (i) {
      index = Math.max(0, Math.min(slides.length - 1, i));
      // Ignore scroll-derived index updates until the animation settles.
      lockUntil = Date.now() + 700;
      viewport.scrollTo({
        left: slides[index].offsetLeft - viewport.offsetLeft,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
      render();
    };

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); });

    viewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(index - 1); }
    });

    // Manual swipe / trackpad scrolling still drives the index — but only
    // once any programmatic scroll has finished.
    var ticking = false;
    viewport.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (Date.now() >= lockUntil) {
          var n = nearestIndex();
          if (n !== index) { index = n; render(); }
        }
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', function () {
      lockUntil = 0;
      index = nearestIndex();
      render();
    });

    render();
  }

  /* ---------------------------------------------------------------------
     3e. MARKETS BACKGROUND ZOOM
     Scales the photograph from 1.04 to 1.18 as the section travels through
     the viewport. Driven off scroll position rather than a fixed animation
     so the movement tracks the reader rather than running on its own clock.
     --------------------------------------------------------------------- */
  var marketsSection = document.getElementById('markets');
  var marketsBgImg   = document.getElementById('marketsBg');

  if (marketsSection && marketsBgImg && !reduceMotion) {
    var ZOOM_MIN = 1.04;
    var ZOOM_MAX = 1.18;
    var zoomQueued = false;

    var setZoom = function (scale) {
      marketsBgImg.style.setProperty('--mk-zoom', scale.toFixed(4));
    };

    var applyZoom = function () {
      var rect = marketsSection.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;

      // Off-screen: pin to the matching end of the range rather than
      // leaving whatever value happened to be there last. Cheap, and it
      // means the section is always correct the instant it reappears.
      if (rect.top > vh)    { setZoom(ZOOM_MIN); return; }
      if (rect.bottom < 0)  { setZoom(ZOOM_MAX); return; }

      // 0 as the section enters from below, 1 as it leaves through the top.
      var progress = (vh - rect.top) / (vh + rect.height);
      progress = Math.max(0, Math.min(1, progress));

      setZoom(ZOOM_MIN + (ZOOM_MAX - ZOOM_MIN) * progress);
    };

    var onZoomScroll = function () {
      if (zoomQueued) return;
      zoomQueued = true;
      requestAnimationFrame(function () { applyZoom(); zoomQueued = false; });
    };

    window.addEventListener('scroll', onZoomScroll, { passive: true });
    window.addEventListener('resize', onZoomScroll);
    applyZoom();
  }

  /* ---------------------------------------------------------------------
     3f. SOLUTIONS CAROUSEL
     Native overflow scrolling carries touch swipe and trackpad for free.
     JS adds what native does not give: arrow paging, mouse click-drag with
     inertia, and the progress indicator.
     --------------------------------------------------------------------- */
  var solViewport = document.getElementById('solViewport');

  if (solViewport) {
    var solTrack   = solViewport.querySelector('.solutions__track');
    var solCards   = Array.prototype.slice.call(solViewport.querySelectorAll('.sol-card'));
    var solPrev    = document.getElementById('solPrev');
    var solNext    = document.getElementById('solNext');
    var solBar     = document.getElementById('solProgress');

    var maxScroll = function () {
      return Math.max(0, solViewport.scrollWidth - solViewport.clientWidth);
    };

    var step = function () {
      if (!solCards.length) return solViewport.clientWidth * 0.8;
      var gap = parseFloat(getComputedStyle(solTrack).columnGap || 0) || 0;
      return solCards[0].getBoundingClientRect().width + gap;
    };

    var renderSol = function () {
      var max = maxScroll();
      var x = solViewport.scrollLeft;

      if (solBar) {
        // Bar length mirrors how much of the track is on screen, and it
        // travels the remaining width as the track scrolls. translateX is a
        // percentage of the BAR's own width, hence the (100 - w) / w ratio.
        var visible = solViewport.clientWidth / Math.max(1, solViewport.scrollWidth);
        var w = Math.max(12, Math.min(100, visible * 100));
        var travel = max > 0 ? (x / max) : 0;
        solBar.style.width = w + '%';
        solBar.style.transform = 'translateX(' + (travel * ((100 - w) / w) * 100) + '%)';
      }
      if (solPrev) solPrev.disabled = x <= 2;
      if (solNext) solNext.disabled = x >= max - 2;
    };

    /* Paging keeps its own target. Reading scrollLeft on each press would
       sample the position we are still animating away from, so a quick
       double-press would land one card short. */
    var target = 0;
    var targetLock = 0;

    var page = function (dir) {
      var now = Date.now();
      // If the last press has settled, resync with wherever the user is.
      if (now > targetLock) target = solViewport.scrollLeft;
      target = Math.max(0, Math.min(maxScroll(), target + dir * step()));
      targetLock = now + 700;
      solViewport.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    if (solPrev) solPrev.addEventListener('click', function () { page(-1); });
    if (solNext) solNext.addEventListener('click', function () { page(1); });

    solViewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); page(1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); page(-1); }
    });

    var solTicking = false;
    solViewport.addEventListener('scroll', function () {
      if (solTicking) return;
      solTicking = true;
      requestAnimationFrame(function () { renderSol(); solTicking = false; });
    }, { passive: true });

    /* --- Mouse click-drag with inertia --------------------------------- */
    var dragging = false, startX = 0, startScroll = 0, moved = 0;
    var lastX = 0, lastT = 0, velocity = 0, glideFrame = null;

    var stopGlide = function () {
      if (glideFrame) { cancelAnimationFrame(glideFrame); glideFrame = null; }
    };

    solViewport.addEventListener('pointerdown', function (e) {
      // Mouse only — touch and pen already scroll natively.
      if (e.pointerType !== 'mouse') return;
      stopGlide();
      dragging = true; moved = 0;
      startX = lastX = e.clientX;
      startScroll = solViewport.scrollLeft;
      lastT = performance.now();
      velocity = 0;
      solViewport.classList.add('is-dragging');
      solViewport.setPointerCapture(e.pointerId);
    });

    solViewport.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.abs(dx);
      solViewport.scrollLeft = startScroll - dx;

      var now = performance.now();
      var dt = now - lastT;
      if (dt > 0) velocity = (e.clientX - lastX) / dt;   // px per ms
      lastX = e.clientX;
      lastT = now;
    });

    var endDrag = function (e) {
      if (!dragging) return;
      dragging = false;
      solViewport.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && solViewport.hasPointerCapture(e.pointerId)) {
        solViewport.releasePointerCapture(e.pointerId);
      }

      if (reduceMotion || Math.abs(velocity) < 0.05) return;

      // Decay the throw rather than stopping dead under the cursor.
      var v = velocity * 16;              // per frame
      var glide = function () {
        v *= 0.94;
        solViewport.scrollLeft -= v;
        if (Math.abs(v) > 0.4 &&
            solViewport.scrollLeft > 0 &&
            solViewport.scrollLeft < maxScroll()) {
          glideFrame = requestAnimationFrame(glide);
        } else {
          glideFrame = null;
        }
      };
      glideFrame = requestAnimationFrame(glide);
    };

    solViewport.addEventListener('pointerup', endDrag);
    solViewport.addEventListener('pointercancel', endDrag);
    solViewport.addEventListener('pointerleave', endDrag);

    // A drag that travelled should not also fire the card's link.
    solViewport.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    window.addEventListener('resize', renderSol);
    renderSol();
  }

  /* ---------------------------------------------------------------------
     3g. FEATURED PROJECTS SLIDER
     Slides carry their own copy in data-* attributes, so the detail block,
     dots and arrows all derive from the markup — adding a project needs no
     JS change.
     --------------------------------------------------------------------- */
  var featStage = document.getElementById('featStage');

  if (featStage) {
    var featSlides = Array.prototype.slice.call(featStage.querySelectorAll('.feat-slide'));
    var featTrack  = featStage.querySelector('.featured__track');
    var featTitle   = document.getElementById('featTitle');
    var featSummary = document.getElementById('featSummary');
    var featMetaEl  = document.getElementById('featMeta');
    var featDots    = document.getElementById('featDots');
    var featPrevBtn = document.getElementById('featPrev');
    var featNextBtn = document.getElementById('featNext');

    var featIndex = 0;
    var featLast = -1;
    var featLock = 0;

    // Build the dots from the slides rather than hard-coding them.
    featSlides.forEach(function (s, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'feat-dot';
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Project ' + (i + 1));
      d.addEventListener('click', function () { featGo(i); });
      featDots.appendChild(d);
    });
    var dotEls = Array.prototype.slice.call(featDots.children);

    var featStep = function () {
      if (!featSlides.length) return featStage.clientWidth;
      var gap = parseFloat(getComputedStyle(featTrack).columnGap || 0) || 0;
      return featSlides[0].getBoundingClientRect().width + gap;
    };

    var featNearest = function () {
      var x = featStage.scrollLeft, best = 0, bestD = Infinity;
      featSlides.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft - featStage.offsetLeft - x);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    };

    var featRender = function () {
      if (featPrevBtn) featPrevBtn.disabled = featIndex <= 0;
      if (featNextBtn) featNextBtn.disabled = featIndex >= featSlides.length - 1;
      dotEls.forEach(function (d, i) {
        d.setAttribute('aria-selected', String(i === featIndex));
      });

      if (featIndex === featLast) return;
      featLast = featIndex;

      var s = featSlides[featIndex];
      if (featTitle)   featTitle.textContent   = s.getAttribute('data-title')   || '';
      if (featSummary) featSummary.textContent = s.getAttribute('data-summary') || '';
      if (featMetaEl)  featMetaEl.textContent  = s.getAttribute('data-meta')    || '';
    };

    var featGo = function (i) {
      featIndex = Math.max(0, Math.min(featSlides.length - 1, i));
      featLock = Date.now() + 700;

      var target = featSlides[featIndex].offsetLeft - featStage.offsetLeft;
      featStage.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' });
      featRender();

      /* Smooth scrolling can fail to run (interrupted by a manual scroll, or
         not animating at all in a non-rendering view). If we have not moved
         toward the target, jump there outright — otherwise the scroll-sync
         below reads the old position and quietly resets the slide, so the
         arrows and dots appear to do nothing. */
      setTimeout(function () {
        var maxX = featStage.scrollWidth - featStage.clientWidth;
        var want = Math.min(target, maxX);
        if (Math.abs(featStage.scrollLeft - want) > 4) {
          featStage.scrollLeft = want;
        }
        featLock = Date.now() + 120;
      }, reduceMotion ? 0 : 620);
    };

    if (featPrevBtn) featPrevBtn.addEventListener('click', function () { featGo(featIndex - 1); });
    if (featNextBtn) featNextBtn.addEventListener('click', function () { featGo(featIndex + 1); });

    featStage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); featGo(featIndex + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); featGo(featIndex - 1); }
    });

    var featTick = false;
    featStage.addEventListener('scroll', function () {
      if (featTick) return;
      featTick = true;
      requestAnimationFrame(function () {
        if (Date.now() >= featLock) {
          var n = featNearest();
          if (n !== featIndex) { featIndex = n; featRender(); }
        }
        featTick = false;
      });
    }, { passive: true });

    /* Mouse drag — touch and trackpad already scroll natively. */
    var fDrag = false, fStartX = 0, fStartScroll = 0, fMoved = 0;
    featStage.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      fDrag = true; fMoved = 0;
      fStartX = e.clientX;
      fStartScroll = featStage.scrollLeft;
      featStage.classList.add('is-dragging');
      featStage.setPointerCapture(e.pointerId);
    });
    featStage.addEventListener('pointermove', function (e) {
      if (!fDrag) return;
      var dx = e.clientX - fStartX;
      fMoved = Math.abs(dx);
      featStage.scrollLeft = fStartScroll - dx;
    });
    var fEnd = function (e) {
      if (!fDrag) return;
      fDrag = false;
      featStage.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && featStage.hasPointerCapture(e.pointerId)) {
        featStage.releasePointerCapture(e.pointerId);
      }
      // Settle onto the nearest slide so the stage never rests mid-frame.
      featGo(featNearest());
    };
    featStage.addEventListener('pointerup', fEnd);
    featStage.addEventListener('pointercancel', fEnd);

    window.addEventListener('resize', function () {
      featLock = 0;
      featIndex = featNearest();
      featRender();
    });

    featRender();
  }

  /* ---------------------------------------------------------------------
     4. FAQ ACCORDION
     --------------------------------------------------------------------- */
  var faq = document.getElementById('faq');
  if (faq) {
    faq.addEventListener('click', function (e) {
      var trigger = e.target.closest('.faq__trigger');
      if (!trigger) return;

      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close every other item (single-open accordion)
      faq.querySelectorAll('.faq__trigger').forEach(function (t) {
        if (t === trigger) return;
        t.setAttribute('aria-expanded', 'false');
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.setAttribute('data-open', 'false');
      });

      trigger.setAttribute('aria-expanded', String(!isOpen));
      if (panel) panel.setAttribute('data-open', String(!isOpen));
    });
  }

  /* ---------------------------------------------------------------------
     5. SCROLL REVEAL
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------------------
     6. ANIMATED DATA COUNTERS
     Counts up to the value in [data-count]. Formats with thousands
     separators when [data-format="comma"].
     --------------------------------------------------------------------- */
  var counters = document.querySelectorAll('[data-count]');

  var format = function (value, mode) {
    return mode === 'comma' ? value.toLocaleString('en-US') : String(value);
  };

  var runCounter = function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var mode = el.getAttribute('data-format');

    if (isNaN(target)) return;
    // Guard: the observer and the fallback sweep can both reach the same
    // element, and a figure must never restart once it has begun.
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    if (reduceMotion) {
      el.textContent = format(target, mode);
      return;
    }

    var duration = 1600;
    var start = null;
    var done = false;

    var settle = function () {
      if (done) return;
      done = true;
      el.textContent = format(target, mode);
    };

    var step = function (timestamp) {
      if (done) return;
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // easeOutExpo — fast start, settled finish
      var eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = format(Math.round(target * eased), mode);
      if (progress < 1) { requestAnimationFrame(step); } else { done = true; }
    };

    requestAnimationFrame(step);

    // rAF does not run while the page is not being rendered (backgrounded
    // tab, non-composited view). Without this the observer would have
    // already fired and unobserved, stranding the figure on 0 forever.
    setTimeout(settle, duration + 250);
  };

  if (!('IntersectionObserver' in window) || reduceMotion) {
    // Leave the real figures exactly as authored in the HTML.
    counters.forEach(function (el) {
      el.textContent = format(parseFloat(el.getAttribute('data-count')) || 0,
                              el.getAttribute('data-format'));
    });
  } else {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) {
      // Zero upfront so a below-fold figure never snaps from its real value
      // back to 0 at the moment it scrolls into view.
      el.textContent = format(0, el.getAttribute('data-format'));
      counterObserver.observe(el);
    });

    /* Fallback sweep. These figures are factual claims — leaving one stuck
       on 0 states something false. IntersectionObserver callbacks are tied
       to rendering, so if they never arrive (backgrounded or non-composited
       view) this catches any counter that is on screen and unstarted. */
    var sweep = function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var remaining = false;
      counters.forEach(function (el) {
        if (el.dataset.counted === '1') return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) { runCounter(el); }
        else { remaining = true; }
      });
      return remaining;
    };

    window.addEventListener('scroll', function () { sweep(); }, { passive: true });
    setTimeout(sweep, 1200);
  }

})();
