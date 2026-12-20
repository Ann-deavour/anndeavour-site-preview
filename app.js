/* Anndeavour Studio — Hybrid 12-Frame Scroll Story
   Pairs ray-traced Blender 5.2 hero plates with GPU-composited HTML/SVG/CSS choreography.
   Zero external dependencies. Supports prefers-reduced-motion.
*/
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { var x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
  var easeOutCubic = function (t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); };
  var easeInOutCubic = function (t) {
    var x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  /* Measured normalized sphere centers on Blender 5.2 renders (1920x1080) */
  var HERO_SPHERE = { cx: 0.4995, cy: 0.4991, diamW: 0.1990, imgW: 1920, imgH: 1080 };
  var CLOSE_SPHERE = { cx: 0.7299, cy: 0.5199, diamW: 0.1411, imgW: 1920, imgH: 1080 };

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
    if (opacity <= 0.004) { el.style.opacity = '0'; return; }
    var scale = Math.max(0.06, diam / 120);
    el.style.opacity = opacity.toFixed(3);
    el.style.setProperty('--gloss', clamp(gloss, 0, 1).toFixed(3));
    el.style.transform = 'translate3d(' + (cx - 60).toFixed(2) + 'px,' + (cy - 60).toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
  }

  /* Helper to compute bell envelope for a scroll window [a..b] with soft edges */
  function bandOpacity(p, start, fadeIn, fadeOut, end) {
    return smooth((p - start) / fadeIn) * (1 - smooth((p - fadeOut) / (end - fadeOut)));
  }

  /* ------------------------------------------------------------------
     1. Populate Services, Tiers, Comparison, Add-ons, Work, Process, Principles, FAQ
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

  var WORK = [
    ['Online stores', 'Commerce and WhatsApp flows', 'Shopify storefronts designed for mobile buyers, with payments, courier tracking and direct ordering.', false],
    ['Brand and studios', 'Recording, interiors and exhibitions', 'Fast editorial sites that give visual businesses clarity, enquiry forms and clean Google presence.', true],
    ['Community and faith', 'Events, VBS and registrations', 'End-to-end event websites, posters, participant sign-ups, class schedules and live programme coordination.', false],
    ['Custom web apps', 'Portals, exams and memberships', 'Browser-based portals with user accounts, timed assessments, scoring and simple admin views.', false]
  ];

  document.getElementById('workGrid').innerHTML = WORK.map(function (w) {
    return '<article class="work-card' + (w[3] ? ' work-card-dark' : '') + '"><span class="work-tag">' + w[0] + '</span><h3>' + w[1] + '</h3><p>' + w[2] + '</p></article>';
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
     2. Hybrid 12-Frame Scroll Choreography
     ------------------------------------------------------------------ */
  var siteNav = document.getElementById('siteNav');
  var progressFill = document.getElementById('topProgressFill');

  var storySection = document.getElementById('story');
  var storyStage = document.getElementById('storyStage');
  var stageMistBg = document.getElementById('stageMistBg');
  var heroSphereImg = document.getElementById('heroSphereImg');
  var tierSlabsImg = document.getElementById('tierSlabsImg');
  var stageGlow = document.getElementById('stageGlow');
  var introOrb = document.getElementById('introOrb');
  var storyExitFade = document.getElementById('storyExitFade');
  var storyRail = document.getElementById('storyRail');

  var openingLayer = document.getElementById('openingLayer');
  var openingLetters = document.getElementById('openingLetters');
  var openingDot = document.getElementById('openingDot');
  var openingCopy = document.getElementById('openingCopy');
  var scrollCue = document.getElementById('scrollCue');

  var scenes = [
    document.getElementById('scene1'),
    document.getElementById('scene2'),
    document.getElementById('scene3'),
    document.getElementById('scene4'),
    document.getElementById('scene5'),
    document.getElementById('scene6'),
    document.getElementById('scene7'),
    document.getElementById('scene8')
  ];

  // Frame 2 wireframe draw elements
  var wireLead = document.getElementById('wireLead');
  var wireDot = document.getElementById('wireDot');
  var wireDraws = Array.prototype.slice.call(document.querySelectorAll('.wire-draw')).map(function (el) {
    var len = 600;
    try { len = Math.ceil(el.getTotalLength()); } catch (e) {}
    el.style.strokeDasharray = String(len);
    el.style.strokeDashoffset = String(len);
    return { el: el, len: len };
  });
  var wireLeadLen = 300;
  try { wireLeadLen = Math.ceil(wireLead.getTotalLength()); } catch (e) {}
  wireLead.style.strokeDasharray = String(wireLeadLen);
  wireLead.style.strokeDashoffset = String(wireLeadLen);

  // Frame 3 moodboard parts
  var moodSwatches = document.getElementById('moodSwatches');
  var moodType = document.getElementById('moodType');
  var moodBrowser = document.getElementById('moodBrowser');

  // Frame 4 3D flip card
  var buildFlipCard = document.getElementById('buildFlipCard');

  // Frame 5 wiring spokes + nodes
  var wireSpokes = Array.prototype.slice.call(document.querySelectorAll('.wire-spoke')).map(function (el) {
    var len = 240;
    try { len = Math.ceil(el.getTotalLength()); } catch (e) {}
    el.style.strokeDasharray = String(len);
    el.style.strokeDashoffset = String(len);
    return { el: el, len: len, idx: Number(el.getAttribute('data-node') || 0) };
  });
  var wireNodes = Array.prototype.slice.call(document.querySelectorAll('.wire-node'));

  // Frame 6 toast cards
  var toastCards = Array.prototype.slice.call(document.querySelectorAll('.toast-card'));

  // Frame 10 process SVG curve + runner dot
  var processSection = document.getElementById('process');
  var processCurve = document.getElementById('processCurveFill');
  var processRunner = document.getElementById('processRunner');
  var stepItems = Array.prototype.slice.call(document.querySelectorAll('.step-item'));
  var processLen = 1100;
  if (processCurve) {
    try { processLen = Math.ceil(processCurve.getTotalLength()); } catch (e) {}
    processCurve.style.strokeDasharray = String(processLen);
    processCurve.style.strokeDashoffset = String(processLen);
  }

  // Closing bookend (Frames 11 & 12)
  var closeSection = document.getElementById('contact');
  var closeStage = document.getElementById('closeStage');
  var closeSphereImg = document.getElementById('closeSphereImg');
  var closeScrim = document.getElementById('closeScrim');
  var closeOrb = document.getElementById('closeOrb');
  var nameStory = document.getElementById('nameStory');
  var nsAnn = document.getElementById('nsAnn');
  var nsPlus = document.getElementById('nsPlus');
  var nsEnd = document.getElementById('nsEnd');
  var nsDot = document.getElementById('nsDot');
  var nameMeanings = document.getElementById('nameMeanings');
  var closeFinal = document.getElementById('closeFinal');
  var closeLetters = document.getElementById('closeLetters');
  var closeDot = document.getElementById('closeDot');
  var contactLayout = document.getElementById('contactLayout');

  // Build chapter rail buttons
  storyRail.innerHTML = scenes.map(function (sc, i) {
    var label = sc.getAttribute('data-label') || ('Frame ' + (i + 1));
    var jump = sc.getAttribute('data-jump') || '0';
    return '<button type="button" class="rail-btn' + (i === 0 ? ' is-active' : '') + '" data-jump="' + jump + '" aria-label="Jump to ' + label + '">' +
      '<span class="rail-label">' + label + '</span><span class="rail-dot"></span></button>';
  }).join('');
  var railBtns = Array.prototype.slice.call(storyRail.querySelectorAll('.rail-btn'));
  railBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = Number(btn.getAttribute('data-jump') || 0);
      var span = Math.max(1, storySection.offsetHeight - window.innerHeight);
      window.scrollTo({ top: storySection.offsetTop + span * target, behavior: 'smooth' });
    });
  });

  if (!prefersReduced) {
    var smoothStoryP = 0;
    var targetStoryP = 0;
    var smoothCloseP = 0;
    var targetCloseP = 0;

    var updateStory = function (p) {
      var stRect = storyStage.getBoundingClientRect();
      var stW = stRect.width;
      var stH = stRect.height;

      /* Opening wordmark fade & dot detachment -> Blender hero_sphere.webp */
      var openOut = smooth((p - 0.008) / 0.048);
      openingLetters.style.opacity = (1 - openOut).toFixed(3);
      openingLetters.style.transform = 'translate3d(0,' + (-openOut * 20).toFixed(1) + 'px,0) scale(' + (1 - openOut * 0.05).toFixed(4) + ')';
      openingCopy.style.opacity = (1 - smooth((p - 0.004) / 0.036)).toFixed(3);
      openingCopy.style.transform = 'translate3d(0,' + (openOut * 16).toFixed(1) + 'px,0)';
      scrollCue.style.opacity = (1 - smooth(p / 0.028)).toFixed(3);
      openingLayer.style.pointerEvents = p < 0.038 ? 'auto' : 'none';

      var dotRect = openingDot.getBoundingClientRect();
      var startX = dotRect.left + dotRect.width * 0.5 - stRect.left;
      var startY = dotRect.top + dotRect.height * 0.5 - stRect.top;
      var startD = Math.max(10, dotRect.width);
      var endPt = mapCoverPoint(stW, stH, HERO_SPHERE);

      var flyT = easeInOutCubic((p - 0.014) / 0.052);
      var arcY = Math.sin(flyT * Math.PI) * -Math.min(70, stH * 0.08);
      var orbX = lerp(startX, endPt.x, flyT);
      var orbY = lerp(startY, endPt.y, flyT) + arcY;
      var orbD = lerp(startD, endPt.d, flyT);

      // Hand off cleanly from SVG dot -> travelling GPU orb -> ray-traced hero sphere
      openingDot.style.opacity = p <= 0.015 ? '1' : '0';
      var showIntroOrb = p > 0.013 && p < 0.075;
      var orbAlpha = showIntroOrb ? smooth((p - 0.013) / 0.008) * (1 - smooth((p - 0.064) / 0.010)) : 0;
      placeOrb(introOrb, orbX, orbY, orbD, orbAlpha, flyT);

      var heroPlateOp = smooth((p - 0.056) / 0.020) * (1 - smooth((p - 0.132) / 0.028));
      heroSphereImg.style.opacity = heroPlateOp.toFixed(3);
      heroSphereImg.style.transform = 'translate3d(0,-5%,0) scale(' + lerp(1.02, 1.0, smooth((p - 0.056) / 0.06)).toFixed(4) + ')';
      stageGlow.style.opacity = (heroPlateOp * 0.72).toFixed(3);

      /* Scene windows (p in [0..1]) */
      var windows = [
        [0.060, 0.020, 0.125, 0.155], // 1: Spark
        [0.160, 0.024, 0.255, 0.285], // 2: Idea (Wireframe)
        [0.290, 0.024, 0.380, 0.410], // 3: Look (Mist Moodboard)
        [0.415, 0.024, 0.505, 0.535], // 4: Build (3D Flip)
        [0.540, 0.024, 0.625, 0.655], // 5: Wiring (5 Spokes)
        [0.660, 0.024, 0.748, 0.778], // 6: Launch (Toasts)
        [0.782, 0.024, 0.868, 0.896], // 7: Events (Spotlight)
        [0.900, 0.024, 0.985, 1.020]  // 8: Tiers (Blender slabs)
      ];

      var activeIdx = 0;
      var bestOp = -1;
      scenes.forEach(function (sc, i) {
        var w = windows[i];
        var op = bandOpacity(p, w[0], w[1], w[2], w[3]);
        var local = clamp((p - w[0]) / Math.max(0.01, w[3] - w[0]), 0, 1);
        var ty = lerp(18, -14, local);
        sc.style.opacity = op.toFixed(3);
        sc.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0)';
        sc.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
        if (op > bestOp) { bestOp = op; activeIdx = i; }
      });

      /* Scene 2: Wireframe SVG line drawing */
      var s2t = clamp((p - 0.168) / 0.068, 0, 1);
      var leadT = easeOutCubic(clamp(s2t / 0.45, 0, 1));
      wireLead.style.strokeDashoffset = (wireLeadLen * (1 - leadT)).toFixed(1);
      if (wireDot && wireLead.getPointAtLength) {
        try {
          var pt = wireLead.getPointAtLength(wireLeadLen * leadT);
          wireDot.setAttribute('cx', pt.x.toFixed(1));
          wireDot.setAttribute('cy', pt.y.toFixed(1));
        } catch (e) {}
      }
      var frameDrawT = easeOutCubic(clamp((s2t - 0.18) / 0.78, 0, 1));
      wireDraws.forEach(function (d) {
        d.el.style.strokeDashoffset = (d.len * (1 - frameDrawT)).toFixed(1);
      });

      /* Scene 3: Seamless Mist light-band contrast + moodboard snap */
      var mistOp = bandOpacity(p, 0.285, 0.032, 0.378, 0.415);
      stageMistBg.style.opacity = mistOp.toFixed(3);
      var onLight = mistOp > 0.52;
      storyRail.classList.toggle('is-light', onLight);

      var s3t = easeOutCubic(clamp((p - 0.300) / 0.056, 0, 1));
      moodSwatches.style.transform = 'translate3d(' + lerp(-24, 0, s3t).toFixed(1) + 'px,' + lerp(-12, 0, s3t).toFixed(1) + 'px,0)';
      moodType.style.transform = 'translate3d(' + lerp(28, 0, s3t).toFixed(1) + 'px,' + lerp(-18, 0, s3t).toFixed(1) + 'px,0)';
      moodBrowser.style.transform = 'translate3d(0,' + lerp(20, 0, s3t).toFixed(1) + 'px,0) scale(' + lerp(0.95, 1, s3t).toFixed(4) + ')';

      /* Scene 4: 3D CSS perspective card flip code -> devices */
      var flipT = easeInOutCubic(clamp((p - 0.432) / 0.056, 0, 1));
      buildFlipCard.style.transform = 'rotateY(' + (flipT * 180).toFixed(2) + 'deg)';

      /* Scene 5: 5 animated SVG wiring spokes */
      var s5t = clamp((p - 0.548) / 0.056, 0, 1);
      wireSpokes.forEach(function (sp) {
        var st = clamp((s5t - sp.idx * 0.11) / 0.44, 0, 1);
        sp.el.style.strokeDashoffset = (sp.len * (1 - easeOutCubic(st))).toFixed(1);
        if (wireNodes[sp.idx]) {
          wireNodes[sp.idx].classList.toggle('is-lit', st > 0.78);
        }
      });

      /* Scene 6: Staggered launch notification cards */
      var s6t = clamp((p - 0.668) / 0.055, 0, 1);
      toastCards.forEach(function (tc, i) {
        var tt = easeOutCubic(clamp((s6t - i * 0.22) / 0.48, 0, 1));
        tc.style.opacity = tt.toFixed(3);
        tc.style.transform = 'translate3d(' + lerp(24, 0, tt).toFixed(1) + 'px,' + lerp(10, 0, tt).toFixed(1) + 'px,0)';
      });

      /* Scene 8: Ray-traced Blender tier_slabs.webp */
      var slabsOp = smooth((p - 0.892) / 0.032) * (1 - smooth((p - 0.990) / 0.020));
      tierSlabsImg.style.opacity = slabsOp.toFixed(3);
      tierSlabsImg.style.transform = 'scale(' + lerp(1.05, 1.0, smooth((p - 0.892) / 0.075)).toFixed(4) + ')';

      /* Rail state + exit fade into white #services */
      var railIn = smooth((p - 0.055) / 0.035);
      storyRail.style.opacity = railIn.toFixed(3);
      storyRail.style.pointerEvents = railIn > 0.4 ? 'auto' : 'none';
      railBtns.forEach(function (btn, i) { btn.classList.toggle('is-active', i === activeIdx); });

      var exitT = smooth((p - 0.972) / 0.028);
      storyExitFade.style.opacity = exitT.toFixed(3);

      /* Keep nav harmonized across dark/light transitions */
      siteNav.classList.toggle('is-intro', p < 0.042 && window.scrollY < 400);
      var inStoryOnLight = storySection.getBoundingClientRect().bottom > 80 && onLight;
      var inLightBands = false;
      var srvTop = document.getElementById('services').getBoundingClientRect().top;
      var contactTop = closeSection.getBoundingClientRect().top;
      if (srvTop < 64 && contactTop > 64) inLightBands = true;
      siteNav.classList.toggle('is-on-light', inStoryOnLight || inLightBands);
    };

    var updateClose = function (cp) {
      if (window.innerWidth <= 760) return;

      /* Frame 11: Ann + endeavour. split & rejoin (cp 0.06 -> 0.46) */
      var nameIn = smooth((cp - 0.02) / 0.10) * (1 - smooth((cp - 0.42) / 0.10));
      nameStory.style.opacity = nameIn.toFixed(3);
      var splitOpen = smooth((cp - 0.08) / 0.12) * (1 - smooth((cp - 0.34) / 0.12));
      var spread = splitOpen * Math.min(46, window.innerWidth * 0.035);
      nsAnn.style.transform = 'translate3d(' + (-spread).toFixed(1) + 'px,0,0)';
      nsEnd.style.transform = 'translate3d(' + spread.toFixed(1) + 'px,0,0)';
      nsPlus.style.opacity = splitOpen.toFixed(3);
      nsPlus.style.transform = 'scale(' + lerp(0.5, 1, splitOpen).toFixed(3) + ')';
      nsDot.style.opacity = (1 - splitOpen * 0.65).toFixed(3);
      nameMeanings.style.opacity = splitOpen.toFixed(3);
      nameMeanings.style.transform = 'translate3d(0,' + lerp(16, 0, splitOpen).toFixed(1) + 'px,0)';

      /* Frame 12: Blender close_sphere.webp -> orb glides into closing logo dot */
      var cRect = closeStage.getBoundingClientRect();
      var startPt = mapCoverPoint(cRect.width, cRect.height, CLOSE_SPHERE);
      var dotRect = closeDot.getBoundingClientRect();
      var endX = dotRect.left + dotRect.width * 0.5 - cRect.left;
      var endY = dotRect.top + dotRect.height * 0.5 - cRect.top;
      var endD = Math.max(8, dotRect.width);

      var finalT = smooth((cp - 0.46) / 0.12);
      closeFinal.style.opacity = finalT.toFixed(3);
      closeFinal.style.pointerEvents = finalT > 0.5 ? 'auto' : 'none';

      var imgFade = 1 - smooth((cp - 0.40) / 0.16);
      // Keep the resting sphere softly recessed during Frame 11 split copy so letters stay razor sharp
      var splitRecess = 1 - 0.62 * nameIn;
      closeSphereImg.style.opacity = (imgFade * 0.94 * splitRecess).toFixed(3);
      closeScrim.style.opacity = lerp(0.28 + 0.44 * nameIn, 0.90, smooth((cp - 0.42) / 0.24)).toFixed(3);

      var ft = easeInOutCubic(clamp((cp - 0.44) / 0.30, 0, 1));
      var arc = Math.sin(ft * Math.PI) * -Math.min(68, cRect.height * 0.08);
      var cx = lerp(startPt.x, endX, ft);
      var cy = lerp(startPt.y, endY, ft) + arc;
      var diam = lerp(startPt.d, endD, ft);
      var showOrb = cp > 0.42 && cp < 0.78;
      var orbOp = showOrb ? smooth((cp - 0.42) / 0.06) * (1 - smooth((cp - 0.72) / 0.06)) : 0;
      placeOrb(closeOrb, cx, cy, diam, orbOp, 1 - ft * 0.85);

      closeDot.style.opacity = smooth((cp - 0.71) / 0.06).toFixed(3);
      var lt = smooth((cp - 0.54) / 0.18);
      closeLetters.style.opacity = lt.toFixed(3);
      closeLetters.style.transform = 'translate3d(' + (-14 * (1 - lt)).toFixed(1) + 'px,0,0)';
      var ct = smooth((cp - 0.62) / 0.20);
      contactLayout.style.opacity = ct.toFixed(3);
      contactLayout.style.transform = 'translate3d(0,' + (16 * (1 - ct)).toFixed(1) + 'px,0)';
    };

    var updateGlobal = function () {
      var docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressFill.style.transform = 'scaleX(' + clamp(window.scrollY / docMax, 0, 1).toFixed(4) + ')';
      siteNav.classList.toggle('is-scrolled', window.scrollY > 24);

      if (processSection && processCurve) {
        var pr = processSection.getBoundingClientRect();
        var pt = clamp((window.innerHeight * 0.74 - pr.top) / Math.max(1, pr.height * 0.72), 0.04, 1);
        processCurve.style.strokeDashoffset = (processLen * (1 - pt)).toFixed(1);
        if (processRunner && processCurve.getPointAtLength) {
          try {
            var rp = processCurve.getPointAtLength(processLen * pt);
            processRunner.setAttribute('cx', rp.x.toFixed(1));
            processRunner.setAttribute('cy', rp.y.toFixed(1));
          } catch (e) {}
        }
        stepItems.forEach(function (el, i) {
          el.classList.toggle('is-reached', pt >= i / Math.max(1, stepItems.length - 1) - 0.05);
        });
      }
    };

    var readTargets = function () {
      var fRect = storySection.getBoundingClientRect();
      var fSpan = Math.max(1, storySection.offsetHeight - window.innerHeight);
      targetStoryP = clamp(-fRect.top / fSpan, 0, 1);
      var cRect = closeSection.getBoundingClientRect();
      var cSpan = Math.max(1, closeSection.offsetHeight - window.innerHeight);
      targetCloseP = clamp(-cRect.top / cSpan, 0, 1);
    };

    var loop = function () {
      readTargets();
      var ds = targetStoryP - smoothStoryP;
      var dc = targetCloseP - smoothCloseP;
      smoothStoryP = Math.abs(ds) < 0.0003 ? targetStoryP : smoothStoryP + ds * 0.18;
      smoothCloseP = Math.abs(dc) < 0.0003 ? targetCloseP : smoothCloseP + dc * 0.18;
      updateStory(smoothStoryP);
      updateClose(smoothCloseP);
      updateGlobal();
      window.requestAnimationFrame(loop);
    };

    readTargets();
    smoothStoryP = targetStoryP;
    smoothCloseP = targetCloseP;
    window.addEventListener('resize', function () {
      readTargets();
      smoothStoryP = targetStoryP;
      smoothCloseP = targetCloseP;
    }, { passive: true });
    window.requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------
     3. Editorial scroll reveals
     ------------------------------------------------------------------ */
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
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
