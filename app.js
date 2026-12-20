/* Anndeavour Studio — "Precision in Motion"
   Drives the real-time Three.js WebGL sculptural film (scene3d.js) with graceful
   2D keyframe fallback if WebGL is unavailable, plus all interactive site sections.
*/
import { initAnndeavour3D } from './scene3d.js';

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { var x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
  var easeInOutCubic = function (t) {
    var x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  /* Measured normalized coordinates of sphere in closing k9.webp (1920x1072) */
  var K9_SPHERE = { cx: 0.656, cy: 0.698, diamW: 0.0661, imgW: 1920, imgH: 1072 };

  function mapCoverPoint(stageW, stageH, spec) {
    var ratio = Math.max(stageW / spec.imgW, stageH / spec.imgH);
    var dw = spec.imgW * ratio;
    var dh = spec.imgH * ratio;
    return {
      x: (stageW - dw) * 0.5 + spec.cx * dw,
      y: (stageH - dh) * 0.5 + spec.cy * dh,
      d: spec.diamW * dw
    };
  }

  function placeOrb(el, cx, cy, diam, opacity, gloss) {
    if (!el) return;
    if (opacity <= 0.002) { el.style.opacity = '0'; return; }
    var scale = Math.max(0.06, diam / 120);
    el.style.opacity = opacity.toFixed(3);
    el.style.setProperty('--gloss', clamp(gloss, 0, 1).toFixed(3));
    el.style.transform = 'translate3d(' + (cx - 60).toFixed(2) + 'px,' + (cy - 60).toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
  }

  /* ------------------------------------------------------------------
     1. Populate Services, Tiers, Comparison, Add-ons, Process, Work, Principles, FAQ
     ------------------------------------------------------------------ */
  var ICONS = {
    web: '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/><path d="M7 13h6M7 16h4"/>',
    shop: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    quiz: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8l1.5 1.5L13 7M9 14h6M9 17h4"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 6l3 3"/>',
    film: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    link: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 11l7.4-3.8M8.3 13l7.4 3.8"/>',
    grow: '<path d="M4 18l6-6 4 4 6-8"/><path d="M15 8h5v5"/>',
    event: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h3v3H8z"/>',
    care: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
  };

  var SERVICES = [
    ['web', 'Websites', 'Sites that look the part and load fast, in three tiers from a careful refresh to a full brand story.', '#web-design', 'See the tiers'],
    ['shop', 'Online stores', 'Shopify stores with payments, shipping, catalogue and WhatsApp ordering, ready for your first order.', '#contact', 'Plan a store'],
    ['code', 'Apps and software', 'Web apps, portals and admin consoles, from a members app to a matrimony platform.', '#contact', 'Talk it through'],
    ['quiz', 'Quizzes and online exams', 'Quiz platforms, online exams and class portals with sign-up, timers, scoring and results.', '#contact', 'Plan an exam'],
    ['pen', 'Brand and graphic design', 'Logos, brand kits, posters and social media designs for shops, events and organisations.', '#contact', 'Start a brand'],
    ['film', 'Content and media', 'Product photo retouching, short brand films and content for your launch.', '#contact', 'Plan content'],
    ['link', 'Automation and integrations', 'WhatsApp, payments, courier APIs, email and sheets, wired into one flow so nothing is typed twice.', '#contact', 'Connect your tools'],
    ['grow', 'Growth and SEO', 'Search, Google Business Profile, analytics, ad tracking and newsletters, so people find you.', '#contact', 'Get found'],
    ['event', 'Events and programmes', 'We plan and run them: online VBS, tournaments and summer classes, with registration and posters included.', '#contact', 'Plan an event'],
    ['care', 'Care, setup and training', 'Domain, business email, security, monthly updates and training for your team.', '#contact', 'Ask about care']
  ];

  document.getElementById('svcGrid').innerHTML = SERVICES.map(function (s) {
    return '<a class="svc-card" href="' + s[3] + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[s[0]] + '</svg>' +
      '<h3>' + s[1] + '</h3><p>' + s[2] + '</p><span class="svc-more">' + s[4] + ' →</span></a>';
  }).join('');

  var TIERS = [
    {
      name: 'Essential', price: '6,499', cls: '', btn: 'btn-dark',
      desc: 'Your current site, fixed, tidied and made consistent.',
      depth: [30, 20, 25],
      list: ['Layout and template cleaned up', 'Copy lightly edited', 'Quick audit of speed, mobile and SEO basics', 'One round of revisions', 'Delivered in 1 working day']
    },
    {
      name: 'Premium', price: '14,999', cls: '', btn: 'btn-dark',
      desc: 'A full redesign with new layout, type and photo direction.',
      depth: [65, 60, 55],
      list: ['New layout and type system', 'Rewritten copy and photo direction', 'Market trend review', 'WhatsApp button and a basic contact form', 'Subtle, calm motion', 'Two rounds of revisions', 'Delivered in 3 working days']
    },
    {
      name: 'Signature', price: '59,999', cls: 'sig', btn: 'btn-light',
      badge: 'Includes ₹26,000+ of add-ons free',
      desc: 'An original concept that tells your brand story as you scroll.',
      depth: [100, 100, 100],
      list: ['Written UX and market trend report', 'Concept stage and brand story written with you', 'Scroll storytelling, photo retouching and a short brand film', 'Full SEO, Google Business Profile, analytics and ad tracking', 'WhatsApp, contact form, Instagram feed, cookie banner and a 6-design launch kit', '60 days of fixes, first month of care free', 'Delivered in 7 working days']
    }
  ];
  var DEPTH_LABELS = ['Design depth', 'Motion', 'Research'];

  document.getElementById('tiersGrid').innerHTML = TIERS.map(function (t) {
    return '<article class="tier ' + t.cls + '">' +
      '<h3>' + t.name + '</h3>' +
      '<p class="tier-price"><small>from</small> ₹' + t.price + '<span>+ GST · 1 to 3 pages</span></p>' +
      (t.badge ? '<p class="tier-badge">' + t.badge + '</p>' : '') +
      '<p class="tier-for">' + t.desc + '</p>' +
      '<div class="depth">' + t.depth.map(function (w, i) {
        return '<div class="depth-row"><span>' + DEPTH_LABELS[i] + '</span><div class="depth-bar"><div class="depth-fill" style="width:' + w + '%"></div></div></div>';
      }).join('') + '</div>' +
      '<ul>' + t.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="tier-cta"><a class="btn ' + t.btn + '" href="#contact" data-pick-tier="' + t.name + '">Ask about ' + t.name + '</a></div>' +
      '</article>';
  }).join('');

  var Y = '<span class="cmp-yes" aria-label="Included"></span>';
  var N = '<span class="cmp-no" aria-label="Not included"></span>';
  var ROWS = [
    ['Discovery call and written brief', Y, Y, Y],
    ['Audit of speed, mobile and SEO basics', Y, Y, Y],
    ['Moodboard and style direction', N, Y, Y],
    ['Layout', 'Existing layout tidied', 'New layout and type system', 'Original concept'],
    ['Copy', 'Your copy, lightly edited', 'Rewritten for you', 'Brand story written with you'],
    ['Photo direction', N, Y, Y],
    ['Market trend review', N, Y, Y],
    ['Written UX and market trend report with design references', N, N, Y],
    ['Concept stage before design', N, N, Y],
    ['Motion', 'None', 'Subtle, calm motion', 'Scroll storytelling'],
    ['Photo retouching and background cleanup', 'Add-on', 'Add-on', 'Up to 10 photos'],
    ['Short brand film for the homepage', 'Add-on', 'Add-on', 'Up to 15 seconds'],
    ['SEO', 'Basics, full pack as add-on', 'Basics, full pack as add-on', 'Keyword research, titles, schema, sitemap'],
    ['Google Analytics and Search Console', 'Add-on', Y, Y],
    ['Google Business Profile setup', 'Add-on', 'Add-on', Y],
    ['WhatsApp button and a basic contact form', 'Add-on', 'Included', 'Included'],
    ['Domain redirects', 'Add-on', 'Add-on', 'Up to 3'],
    ['Instagram feed on the site', 'Add-on', 'Add-on', Y],
    ['Cookie consent banner', 'Add-on', 'Add-on', Y],
    ['Ad conversion tracking (Google Ads or Meta)', 'Add-on', 'Add-on', 'One platform'],
    ['Launch kit: posters and social media posts', 'Add-on', 'Add-on', '6 designs'],
    ['Speed and image optimisation', 'Images compressed', 'Full speed tuning', 'Full speed tuning'],
    ['Accessibility check', N, Y, Y],
    ['Site icon and link preview image', Y, Y, Y],
    ['Privacy policy and terms pages', N, Y, Y],
    ['Tested on real phones', Y, Y, Y],
    ['Launch on your domain', Y, Y, Y],
    ['Revision rounds', '1', '2', '3'],
    ['Fixes and small enhancements after launch', '15 days', '30 days', '60 days'],
    ['Care plan', 'Add-on', 'Add-on', 'First month free'],
    ['Priority WhatsApp support', N, N, Y],
    ['Delivery, 1 to 3 pages', '1 working day', '3 working days', '7 working days'],
    ['Price, from', '₹6,499', '₹14,999', '₹59,999']
  ];

  document.querySelector('#cmpTable tbody').innerHTML = ROWS.map(function (r) {
    return '<tr>' + r.map(function (c, i) {
      return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>';
    }).join('') + '</tr>';
  }).join('');

  var ADDONS = [
    ['WhatsApp button', '₹999'],
    ['Contact form', '₹1,999'],
    ['GA4 + Search Console', '₹1,999'],
    ['Google Business Profile', '₹2,999'],
    ['SEO pack', '₹4,999'],
    ['Photo retouch (per 10 photos)', '₹1,499'],
    ['Instagram feed', '₹999'],
    ['Cookie banner', '₹999'],
    ['Domain redirect', '₹999'],
    ['Ad conversion tracking', '₹1,999'],
    ['Store Care', '₹8,000 / mo'],
    ['Care + Seasons', '₹12,000 / mo'],
    ['Pay per refresh', '₹6,499'],
    ['Extra work', '₹1,200 / hr']
  ];

  document.getElementById('addonGrid').innerHTML = ADDONS.map(function (a) {
    return '<div class="addon-row"><span>' + a[0] + '</span><b>' + a[1] + '</b></div>';
  }).join('');

  var STEPS = [
    ['Discover', 'A call, your goals, your customers and a look at what exists today.', 'You get a written scope and fixed quote'],
    ['Design', 'Direction, layouts and copy, reviewed with you in rounds.', 'You approve the design'],
    ['Build', 'Clean code on your platform, tested on real phones.', 'You review a private preview'],
    ['Launch', 'Domain, analytics, payments and a careful switch-over.', 'You go live'],
    ['Care', 'Training for your team, then updates and support each month.', 'You keep improving']
  ];

  document.getElementById('stepsGrid').innerHTML = STEPS.map(function (s, i) {
    return '<div class="step-item' + (i === 0 ? ' is-reached' : '') + '"><h3>' + s[0] + '</h3><p>' + s[1] + '</p><small>' + s[2] + '</small></div>';
  }).join('');

  var WORK = [
    ['Online stores', 'Commerce & WhatsApp flows', 'Shopify storefronts designed for mobile buyers, with payments, courier tracking and direct ordering.'],
    ['Brand & studios', 'Recording, interiors & exhibitions', 'Fast editorial sites that give visual businesses clarity, enquiry forms and clean Google presence.'],
    ['Community & faith', 'Events, VBS & registrations', 'End-to-end event websites, posters, participant sign-ups, class schedules and live programme coordination.'],
    ['Custom web apps', 'Portals, exams & memberships', 'Browser-based portals with user accounts, timed assessments, scoring and simple admin views.']
  ];

  document.getElementById('workGrid').innerHTML = WORK.map(function (w) {
    return '<article class="work-card"><span class="work-tag">' + w[0] + '</span><h3>' + w[1] + '</h3><p>' + w[2] + '</p></article>';
  }).join('');

  var PRINCIPLES = [
    ['Fast by default', 'Pages are built to load quickly on an ordinary phone connection, because that is how most people will see them.'],
    ['Clear before we start', 'Scope, timeline and price are written down and agreed before any work begins.'],
    ['Yours to keep', 'Accounts, domains and code are set up in your name, with logins handed over at launch.'],
    ['Here after launch', 'Your team gets training, and care plans keep the site current long after go-live.']
  ];

  document.getElementById('principlesList').innerHTML = PRINCIPLES.map(function (p) {
    return '<div class="principle-row"><h3>' + p[0] + '</h3><p>' + p[1] + '</p></div>';
  }).join('');

  var FAQS = [
    ['How do quotes and payments work?', 'Every project starts with a fixed written quote before work begins. GST is added on top, and invoices are issued from Stezie Ventures.'],
    ['Does my platform change the tier?', 'No. Shopify, WordPress or a custom build all start from the same design tier. Integrations, larger catalogues and custom software are quoted clearly after a short call.'],
    ['What counts toward delivery days?', 'Delivery times (1, 3 or 7 working days for one to three pages) count our working days — not time spent waiting for your copy, photos, logins or approvals.'],
    ['Do I own the accounts, domain and code?', 'Yes. Domains, analytics, hosting and code are set up in your name and handed over cleanly at launch.'],
    ['Can we add extras later?', 'Yes. Any integration or growth add-on can be added during the build or afterwards from our published add-on menu.']
  ];

  document.getElementById('faqList').innerHTML = FAQS.map(function (f) {
    return '<details class="faq-item"><summary>' + f[0] + '</summary><div class="faq-answer">' + f[1] + '</div></details>';
  }).join('');

  var tierSelect = document.getElementById('fTier');
  document.querySelectorAll('[data-pick-tier]').forEach(function (link) {
    link.addEventListener('click', function () {
      var val = link.getAttribute('data-pick-tier');
      for (var i = 0; i < tierSelect.options.length; i++) {
        if (tierSelect.options[i].value.indexOf(val) === 0) {
          tierSelect.selectedIndex = i;
          break;
        }
      }
    });
  });

  /* ------------------------------------------------------------------
     2. Real-time Three.js 3D Story + Bookend Close
     ------------------------------------------------------------------ */
  var filmSection = document.getElementById('story');
  var filmStage = document.getElementById('filmStage');
  var canvas = document.getElementById('filmCanvas');
  var beats = Array.prototype.slice.call(document.querySelectorAll('.film-beat'));
  var rail = document.getElementById('filmRail');
  var progressFill = document.getElementById('filmProgressFill');
  var iris = document.getElementById('irisCurtain');
  var siteNav = document.getElementById('siteNav');

  var logoIntro = document.getElementById('logoIntro');
  var introLetters = document.getElementById('introLetters');
  var introDot = document.getElementById('introDot');
  var introCopy = document.getElementById('introCopy');
  var introCue = document.getElementById('introCue');
  var introOrb = document.getElementById('introOrb');

  var closeSection = document.getElementById('contact');
  var closeStage = document.getElementById('closeStage');
  var closeImg = document.getElementById('closeImg');
  var closeScrim = document.getElementById('closeScrim');
  var closeLetters = document.getElementById('closeLetters');
  var closeDot = document.getElementById('closeDot');
  var closeMeaning = document.getElementById('closeMeaning');
  var contactLayout = document.getElementById('contactLayout');
  var closeOrb = document.getElementById('closeOrb');

  var processSection = document.getElementById('process');
  var processLineFill = document.getElementById('processLineFill');
  var stepItems = Array.prototype.slice.call(document.querySelectorAll('.step-item'));

  var n = beats.length;
  var smoothFilmP = 0;
  var targetFilmP = 0;
  var smoothCloseP = 0;
  var targetCloseP = 0;

  if (prefersReduced) {
    beats.forEach(function (b) {
      var src = b.getAttribute('data-src');
      if (src) {
        b.style.backgroundImage = 'linear-gradient(90deg, rgba(11,11,12,0.88) 0%, rgba(11,11,12,0.52) 60%, rgba(11,11,12,0.28) 100%), url("' + src + '")';
      }
    });
  } else if (canvas) {
    // Initialize real-time Three.js PBR engine
    var engine3d = initAnndeavour3D(canvas, { introDot: introDot, filmStage: filmStage });
    if (introOrb) introOrb.style.display = 'none'; // Real 3D sphere handles detachment!

    // Build right-edge chapter rail
    rail.innerHTML = beats.map(function (b, i) {
      var label = b.getAttribute('data-label') || ('Step ' + (i + 1));
      return '<button type="button" class="rail-btn' + (i === 0 ? ' is-active' : '') + '" data-jump="' + i + '" aria-label="Jump to ' + label + '">' +
        '<span class="rail-label">' + label + '</span><span class="rail-dot"></span></button>';
    }).join('');
    var railBtns = Array.prototype.slice.call(rail.querySelectorAll('.rail-btn'));
    railBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        var span = filmSection.offsetHeight - window.innerHeight;
        // Map each beat evenly across 0.14..0.88 of the film scroll
        var target = 0.14 + (i / Math.max(1, n - 1)) * 0.74;
        window.scrollTo({ top: filmSection.offsetTop + span * target, behavior: 'smooth' });
      });
    });

    var updateOpening = function (p) {
      siteNav.classList.toggle('is-intro', p < 0.045);
      var letterOut = smooth(p / 0.052);
      introLetters.style.opacity = (1 - letterOut).toFixed(3);
      introLetters.style.transform = 'translate3d(0,' + (-letterOut * 18).toFixed(1) + 'px,0) scale(' + (1 - letterOut * 0.04).toFixed(4) + ')';
      introCopy.style.opacity = (1 - smooth(p / 0.040)).toFixed(3);
      introCopy.style.transform = 'translate3d(0,' + (letterOut * 14).toFixed(1) + 'px,0)';
      introCue.style.opacity = (1 - smooth(p / 0.028)).toFixed(3);
      logoIntro.style.pointerEvents = p < 0.04 ? 'auto' : 'none';
      // Hide flat SVG dot exactly when the real 3D sphere takes over
      introDot.style.opacity = p <= 0.020 ? '1' : '0';
    };

    var updateBeats = function (p) {
      var storyT = clamp((p - 0.14) / 0.76, 0, 1);
      var pos = storyT * (n - 1);
      var introIn = smooth((p - 0.115) / 0.045);
      var activeIdx = clamp(Math.round(pos), 0, n - 1);

      rail.style.opacity = introIn.toFixed(3);
      rail.style.pointerEvents = introIn > 0.4 ? 'auto' : 'none';

      beats.forEach(function (beat, i) {
        var dist = pos - i;
        var absD = Math.abs(dist);
        var op = 1 - smooth((absD - 0.18) / 0.24);
        if (i === 0) op *= introIn;
        if (i === n - 1) op *= (1 - smooth((p - 0.945) / 0.025));
        var ty = dist * -24;
        beat.style.opacity = op.toFixed(3);
        beat.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0)';
        beat.style.pointerEvents = op > 0.55 ? 'auto' : 'none';
        if (railBtns[i]) railBtns[i].classList.toggle('is-active', i === activeIdx);
      });

      // Circle iris transition delayed to 0.96 -> 1.00 so the anndeavour. pull-back reveal holds unobstructed!
      var irisT = clamp((p - 0.96) / 0.04, 0, 1);
      iris.style.clipPath = 'circle(' + (easeInOutCubic(irisT) * 145).toFixed(2) + '% at 50% 50%)';
    };

    var updateClosingBookend = function (cp) {
      if (window.innerWidth <= 720) {
        closeLetters.style.opacity = '1';
        closeLetters.style.transform = 'translate3d(0,0,0)';
        closeDot.style.opacity = '1';
        closeMeaning.style.opacity = '1';
        closeMeaning.style.transform = 'translate3d(0,0,0)';
        contactLayout.style.opacity = '1';
        contactLayout.style.transform = 'translate3d(0,0,0)';
        closeScrim.style.opacity = '0.78';
        closeImg.style.opacity = '0.52';
        placeOrb(closeOrb, 0, 0, 10, 0, 0);
        return;
      }

      var stageRect = closeStage.getBoundingClientRect();
      var dotRect = closeDot.getBoundingClientRect();
      var startPt = mapCoverPoint(stageRect.width, stageRect.height, K9_SPHERE);
      var endX = dotRect.left + dotRect.width * 0.5 - stageRect.left;
      var endY = dotRect.top + dotRect.height * 0.5 - stageRect.top;
      var endD = Math.max(8, dotRect.width);

      var ft = easeInOutCubic((cp - 0.14) / 0.48);
      var arc = Math.sin(ft * Math.PI) * -Math.min(72, stageRect.height * 0.08);
      var cx = lerp(startPt.x, endX, ft);
      var cy = lerp(startPt.y, endY, ft) + arc;
      var diam = lerp(startPt.d, endD, ft);

      var k9Fade = 1 - smooth((cp - 0.10) / 0.12);
      closeImg.style.opacity = (k9Fade * 0.96).toFixed(3);
      closeScrim.style.opacity = lerp(0.10, 0.90, smooth((cp - 0.16) / 0.42)).toFixed(3);

      var showOrb = cp > 0.10 && cp < 0.66;
      var orbOp = smooth((cp - 0.10) / 0.06) * (1 - smooth((cp - 0.59) / 0.06));
      var gloss = 1 - smooth((cp - 0.26) / 0.30);
      if (showOrb) {
        placeOrb(closeOrb, cx, cy, diam, orbOp, gloss);
      } else {
        placeOrb(closeOrb, 0, 0, 10, 0, 0);
      }

      closeDot.style.opacity = smooth((cp - 0.59) / 0.06).toFixed(3);
      var lt = smooth((cp - 0.42) / 0.24);
      closeLetters.style.opacity = lt.toFixed(3);
      closeLetters.style.transform = 'translate3d(' + (-16 * (1 - lt)).toFixed(1) + 'px,0,0)';
      var mt = smooth((cp - 0.58) / 0.20);
      closeMeaning.style.opacity = mt.toFixed(3);
      closeMeaning.style.transform = 'translate3d(0,' + (10 * (1 - mt)).toFixed(1) + 'px,0)';
      var ct = smooth((cp - 0.64) / 0.22);
      contactLayout.style.opacity = ct.toFixed(3);
      contactLayout.style.transform = 'translate3d(0,' + (16 * (1 - ct)).toFixed(1) + 'px,0)';
    };

    var updateGlobal = function () {
      var docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressFill.style.transform = 'scaleX(' + clamp(window.scrollY / docMax, 0, 1).toFixed(4) + ')';
      siteNav.classList.toggle('is-scrolled', window.scrollY > 24);
      if (processSection && processLineFill) {
        var pr = processSection.getBoundingClientRect();
        var pt = clamp((window.innerHeight * 0.72 - pr.top) / Math.max(1, pr.height * 0.65), 0.08, 1);
        processLineFill.style.transform = 'scaleX(' + pt.toFixed(3) + ')';
        stepItems.forEach(function (el, i) {
          el.classList.toggle('is-reached', pt >= i / Math.max(1, stepItems.length - 1) - 0.04);
        });
      }
    };

    var readTargets = function () {
      var fRect = filmSection.getBoundingClientRect();
      var fSpan = Math.max(1, filmSection.offsetHeight - window.innerHeight);
      targetFilmP = clamp(-fRect.top / fSpan, 0, 1);
      var cRect = closeSection.getBoundingClientRect();
      var cSpan = Math.max(1, closeSection.offsetHeight - window.innerHeight);
      targetCloseP = clamp(-cRect.top / cSpan, 0, 1);
    };

    var onResize = function () {
      var w = filmStage.clientWidth, h = filmStage.clientHeight;
      if (engine3d) engine3d.resize(w, h);
      readTargets();
      smoothFilmP = targetFilmP;
      smoothCloseP = targetCloseP;
    };

    // Continuous 60-120fps render loop (keeps gyro, ripples, embers, and parallax alive!)
    var startT = performance.now();
    var loop = function (now) {
      readTargets();
      var df = targetFilmP - smoothFilmP;
      var dc = targetCloseP - smoothCloseP;
      smoothFilmP = Math.abs(df) < 0.0003 ? targetFilmP : smoothFilmP + df * 0.18;
      smoothCloseP = Math.abs(dc) < 0.0003 ? targetCloseP : smoothCloseP + dc * 0.18;

      // Render 3D stage only while near viewport so GPU stays cool when reading below
      var fRect = filmSection.getBoundingClientRect();
      if (engine3d && fRect.bottom > -200 && fRect.top < window.innerHeight + 200) {
        engine3d.update(smoothFilmP, (now - startT) * 0.001);
      }

      updateOpening(smoothFilmP);
      updateBeats(smoothFilmP);
      updateClosingBookend(smoothCloseP);
      updateGlobal();
      window.requestAnimationFrame(loop);
    };

    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    window.requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------
     3. Editorial reveals
     ------------------------------------------------------------------ */
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------
     4. Copy email + validated mailto enquiry form
     ------------------------------------------------------------------ */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var done = function (label) {
        copyBtn.textContent = label;
        window.setTimeout(function () { copyBtn.textContent = 'Copy address'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('hello@anndeavour.com').then(function () { done('Copied'); }, function () { done('hello@anndeavour.com'); });
      } else {
        done('hello@anndeavour.com');
      }
    });
  }

  var form = document.getElementById('enquiryForm');
  var formNote = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('fName').value.trim();
      var email = document.getElementById('fEmail').value.trim();
      var phone = document.getElementById('fPhone').value.trim();
      var tier = document.getElementById('fTier').value;
      var msg = document.getElementById('fMsg').value.trim();
      if (!name || !email || email.indexOf('@') < 1 || !msg) {
        formNote.textContent = 'Please add your name, a valid email address and a short project note.';
        formNote.classList.add('is-error');
        return;
      }
      formNote.classList.remove('is-error');
      var subject = encodeURIComponent('New project enquiry — ' + name + ' (' + tier + ')');
      var body = encodeURIComponent(
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        (phone ? 'Phone: ' + phone + '\n' : '') +
        'Interest: ' + tier + '\n\n' +
        msg
      );
      formNote.textContent = 'Opening your email app addressed to hello@anndeavour.com.';
      window.location.href = 'mailto:hello@anndeavour.com?subject=' + subject + '&body=' + body;
    });
  }
})();
