/* Anndeavour Studio — Continuous Word-Path Scroll Experience
   One rolling magenta dot traces 10 letters + full stop across the entire scroll.
   Camera stays close during Scenes 1–11, pulls overhead at Scene 12 to reveal
   the hidden trail spells `anndeavour.`, then transitions cleanly into the
   official Sora SemiBold brand wordmark. Zero external dependencies.
*/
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

  /* ------------------------------------------------------------------
     1. Populate editorial sections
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
    return '<a class="svc-card" href="' + s[3] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[s[0]] + '</svg><h3>' + s[1] + '</h3><p>' + s[2] + '</p><span class="svc-more">' + s[4] + ' →</span></a>';
  }).join('');

  var TIERS = [
    { name: 'Essential', price: '6,499', cls: '', btn: 'btn-dark', desc: 'Your current site, fixed, tidied and made consistent.', depth: [30, 20, 25], list: ['Layout and template cleaned up', 'Copy lightly edited', 'Quick audit of speed, mobile and SEO basics', 'One round of revisions', 'Delivered in 1 working day'] },
    { name: 'Premium', price: '14,999', cls: '', btn: 'btn-dark', desc: 'A full redesign with new layout, type and photo direction.', depth: [65, 60, 55], list: ['New layout and type system', 'Rewritten copy and photo direction', 'Market trend review', 'WhatsApp button and a basic contact form', 'Subtle, calm motion', 'Two rounds of revisions', 'Delivered in 3 working days'] },
    { name: 'Signature', price: '59,999', cls: 'sig', btn: 'btn-light', badge: 'Includes ₹26,000+ of add-ons free', desc: 'An original concept that tells your brand story as you scroll.', depth: [100, 100, 100], list: ['Written UX and market trend report', 'Concept stage and brand story written with you', 'Scroll storytelling, photo retouching and a short brand film', 'Full SEO, Google Business Profile, analytics and ad tracking', 'WhatsApp, contact form, Instagram feed, cookie banner and a 6-design launch kit', '60 days of fixes, first month of care free', 'Delivered in 7 working days'] }
  ];
  var DEPTH_LABELS = ['Design depth', 'Motion', 'Research'];
  document.getElementById('tiersGrid').innerHTML = TIERS.map(function (t) {
    return '<article class="tier ' + t.cls + '"><h3>' + t.name + '</h3><p class="tier-price"><small>from</small> ₹' + t.price + '<span>+ GST · 1 to 3 pages</span></p>' +
      (t.badge ? '<p class="tier-badge">' + t.badge + '</p>' : '') +
      '<p class="tier-for">' + t.desc + '</p><div class="depth">' + t.depth.map(function (w, i) {
        return '<div class="depth-row"><span>' + DEPTH_LABELS[i] + '</span><div class="depth-bar"><div class="depth-fill" style="width:' + w + '%"></div></div></div>';
      }).join('') + '</div><ul>' + t.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="tier-cta"><a class="btn ' + t.btn + '" href="#contact" data-pick-tier="' + t.name + '">Ask about ' + t.name + '</a></div></article>';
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
    return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>';
  }).join('');

  var ADDONS = [
    ['WhatsApp button', '₹999'], ['Contact form', '₹1,999'], ['GA4 + Search Console', '₹1,999'],
    ['Google Business Profile', '₹2,999'], ['SEO pack', '₹4,999'], ['Photo retouch (per 10 photos)', '₹1,499'],
    ['Instagram feed', '₹999'], ['Cookie banner', '₹999'], ['Domain redirect', '₹999'],
    ['Ad conversion tracking', '₹1,999'], ['Store Care', '₹8,000 / mo'], ['Care + Seasons', '₹12,000 / mo'],
    ['Pay per refresh', '₹6,499'], ['Extra work', '₹1,200 / hr']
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
        if (tierSelect.options[i].value.indexOf(val) === 0) { tierSelect.selectedIndex = i; break; }
      }
    });
  });

  /* ------------------------------------------------------------------
     2. 12-Chapter Upright 3D Showcase Wall Scroll-Film Engine
     Progressive WebP <canvas> scrubber (130 frames sampled from 260
     Cycles OptiX renders). Zero video decode stutter on mobile Safari.
     ------------------------------------------------------------------ */
  var STORY_BEATS = [
    { start: 0.07, end: 0.16, ch: 'a', service: 'Discovery · Brief · Market trend review', title: 'You bring the idea', sub: 'Every project starts as one clear dot — then we map structure before styling a pixel.' },
    { start: 0.16, end: 0.25, ch: 'n', service: 'Brand and graphic design · Websites', title: 'We give it a look people remember', sub: 'Disciplined colour, crisp Sora & Inter type, and unmistakable craft.' },
    { start: 0.25, end: 0.34, ch: 'n', service: 'Websites · Online stores · Apps · Exams', title: 'Then we make it work', sub: 'Built for real phones — storefronts, portals, timed exams and fast custom apps.' },
    { start: 0.34, end: 0.43, ch: 'd', service: 'Automation and integrations', title: 'And wire it into your business', sub: 'WhatsApp, payments, courier, email and sheets wired once into one flow.' },
    { start: 0.43, end: 0.51, ch: 'e', service: 'Launch · Growth and SEO · Content', title: 'Live. And it shows', sub: 'Domain switched over, analytics active, first real orders and enquiries landing.' },
    { start: 0.51, end: 0.59, ch: 'a', service: 'Events and programmes · Posters', title: 'And off the screen too', sub: 'Online VBS, tournaments and summer classes — posters, sign-ups and coordination.' },
    { start: 0.59, end: 0.67, ch: 'v', service: 'Web design tiers · 1 to 3 pages', title: 'Pick how deep we go', sub: 'Essential from ₹6,499 (1 day) · Premium from ₹14,999 (3 days) · Signature from ₹59,999 (7 days).' },
    { start: 0.67, end: 0.74, ch: 'o', service: 'Capability showcase · Private walkthroughs', title: 'Things we have made', sub: 'Online stores, studios, community events and custom web apps — shared on request.' },
    { start: 0.74, end: 0.80, ch: 'u', service: 'Process · Care plans', title: 'Five steps. No surprises', sub: 'Every stop ends with something real you can see and sign off.' },
    { start: 0.80, end: 0.86, ch: 'r', service: 'Studio story · Our name', title: 'Ann + endeavour', sub: 'For Annie and stephANIE — paired with relentless effort, creative enough to stand out.' }
  ];

  var siteNav = document.getElementById('siteNav');
  var progressFill = document.getElementById('topProgressFill');
  var storySection = document.getElementById('story');
  var wallCanvas = document.getElementById('wallCanvas');
  var wallPoster = document.getElementById('wallPoster');
  var ctx = wallCanvas ? wallCanvas.getContext('2d', { alpha: false }) : null;

  var openingLayer = document.getElementById('openingLayer');
  var scrollCue = document.getElementById('scrollCue');
  var hudStory = document.getElementById('hudStory');
  var hudCount = document.getElementById('hudCount');
  var hudService = document.getElementById('hudService');
  var hudTitle = document.getElementById('hudTitle');
  var hudSub = document.getElementById('hudSub');
  var revealWmWrap = document.getElementById('revealWmWrap');
  var storyBottomBar = document.getElementById('storyBottomBar');
  var letterDotsEl = document.getElementById('letterDots');
  var jumpRevealBtn = document.getElementById('jumpRevealBtn');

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

  function initWallFilm() {
    var TOTAL = 130;
    var imgs = new Array(TOTAL);
    var loaded = new Array(TOTAL);
    var drawnIdx = -1;
    var smoothP = 0;
    var targetP = 0;
    var activeBeat = -1;

    function frameUrl(i) {
      var n = String(i + 1);
      while (n.length < 3) n = '0' + n;
      return 'media/wall/f' + n + '.webp';
    }

    function resizeCanvas() {
      if (!wallCanvas || !ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = wallCanvas.clientWidth || window.innerWidth;
      var h = wallCanvas.clientHeight || window.innerHeight;
      var tw = Math.round(w * dpr);
      var th = Math.round(h * dpr);
      if (wallCanvas.width !== tw || wallCanvas.height !== th) {
        wallCanvas.width = tw;
        wallCanvas.height = th;
        drawnIdx = -1;
      }
    }

    function drawFrame(idx) {
      if (!wallCanvas || !ctx) return;
      // Find nearest loaded frame so fast flings never flash blank!
      var use = -1;
      if (loaded[idx]) {
        use = idx;
      } else {
        for (var dist = 1; dist < TOTAL; dist++) {
          if (idx - dist >= 0 && loaded[idx - dist]) { use = idx - dist; break; }
          if (idx + dist < TOTAL && loaded[idx + dist]) { use = idx + dist; break; }
        }
      }
      if (use < 0 || use === drawnIdx) return;
      var img = imgs[use];
      if (!img || !img.naturalWidth) return;

      var cw = wallCanvas.width;
      var ch = wallCanvas.height;
      var iw = img.naturalWidth;
      var ih = img.naturalHeight;
      var isPortrait = ch > cw * 0.92;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, ch);

      var scale, dx, dy;
      if (isPortrait) {
        // Phone / portrait: show full uncropped upright display & full `anndeavour.` wall!
        scale = Math.min(cw / iw, ch / ih);
        dx = Math.round((cw - iw * scale) * 0.5);
        dy = Math.round((ch - ih * scale) * 0.52);
      } else {
        // Desktop / landscape: keep frame cleanly framed BELOW top HUD copy & ABOVE bottom dot rail
        // so white HTML headlines NEVER collide with white 3D displays!
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var isOpeningOrReveal = (use <= 6 || use >= TOTAL - 18);
        if (isOpeningOrReveal) {
          scale = Math.min(cw / iw, ch / ih);
          dx = Math.round((cw - iw * scale) * 0.5);
          dy = Math.round((ch - ih * scale) * (use >= TOTAL - 18 ? 0.40 : 0.46));
        } else {
          var topSafe = Math.round(168 * dpr);
          var botSafe = Math.round(62 * dpr);
          var availH = Math.max(200, ch - topSafe - botSafe);
          scale = Math.min(cw / iw, availH / ih);
          dx = Math.round((cw - iw * scale) * 0.5);
          dy = Math.round(topSafe + (availH - ih * scale) * 0.5);
        }
      }
      var dw = Math.round(iw * scale);
      var dh = Math.round(ih * scale);
      ctx.drawImage(img, dx, dy, dw, dh);
      drawnIdx = use;
      if (wallPoster && !wallPoster.classList.contains('is-hidden')) {
        wallPoster.classList.add('is-hidden');
      }
    }

    function loadOne(i) {
      if (imgs[i]) return;
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () {
        loaded[i] = true;
        if (drawnIdx < 0 || Math.abs(i - Math.round(smoothP * (TOTAL - 1))) <= 2) {
          drawnIdx = -1;
          drawFrame(Math.round(smoothP * (TOTAL - 1)));
        }
      };
      im.src = frameUrl(i);
      imgs[i] = im;
    }

    // Progressive loading: anchors first (f001, f130), coarse every 4th frame, then full 130!
    if (!prefersReduced) {
      loadOne(0);
      loadOne(TOTAL - 1);
      var queue = [];
      for (var c = 4; c < TOTAL - 1; c += 4) queue.push(c);
      for (var r = 1; r < TOTAL - 1; r++) {
        if (r % 4 !== 0) queue.push(r);
      }
      var qIdx = 0;
      var pump = function () {
        var batch = qIdx < 32 ? 6 : 4;
        for (var b = 0; b < batch && qIdx < queue.length; b++) {
          loadOne(queue[qIdx++]);
        }
        if (qIdx < queue.length) window.setTimeout(pump, 90);
      };
      window.setTimeout(pump, 40);
    } else {
      loadOne(TOTAL - 1);
      if (wallPoster) wallPoster.src = frameUrl(TOTAL - 1);
    }

    // Build bottom mystery-dot progress bar (letters bloom cleanly ONLY at finale reveal!)
    var letters = STORY_BEATS.map(function (b) { return b.ch; }).concat(['.']);
    letterDotsEl.innerHTML = letters.map(function (ch, i) {
      return '<button type="button" class="ld-btn" data-jump-idx="' + i + '" aria-label="Jump to chapter ' + (i + 1) + '">' + ch + '</button>';
    }).join('');
    var ldBtns = Array.prototype.slice.call(letterDotsEl.querySelectorAll('.ld-btn'));

    function jumpToP(pVal) {
      var span = Math.max(1, storySection.offsetHeight - window.innerHeight);
      window.scrollTo({ top: storySection.offsetTop + span * pVal, behavior: 'smooth' });
    }
    ldBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        if (i >= STORY_BEATS.length) { jumpToP(0.96); return; }
        var b = STORY_BEATS[i];
        jumpToP((b.start + b.end) * 0.5);
      });
    });
    if (jumpRevealBtn) {
      jumpRevealBtn.addEventListener('click', function () {
        if (storyBottomBar.classList.contains('is-revealed')) {
          var wd = document.getElementById('web-design');
          if (wd) wd.scrollIntoView({ behavior: 'smooth' });
        } else {
          jumpToP(0.96);
        }
      });
    }

    function setBeat(idx) {
      if (idx === activeBeat || idx < 0 || idx >= STORY_BEATS.length) return;
      activeBeat = idx;
      var b = STORY_BEATS[idx];
      hudCount.textContent = (idx + 1 < 10 ? '0' : '') + (idx + 1) + ' / 10';
      hudService.textContent = b.service;
      hudTitle.innerHTML = b.title + '<span class="dot-round" aria-hidden="true"></span>';
      hudSub.textContent = b.sub;
    }

    function updateWorld(p) {
      // 1) Scrub exact rendered 3D frame smoothly
      var frameIdx = Math.round(clamp(p, 0, 1) * (TOTAL - 1));
      drawFrame(frameIdx);

      // 2) Opening hero controls fade cleanly as scroll begins (0.00 -> 0.06)
      var openOp = 1 - smooth((p - 0.012) / 0.045);
      openingLayer.style.opacity = openOp.toFixed(3);
      openingLayer.style.pointerEvents = openOp > 0.35 ? 'auto' : 'none';
      scrollCue.style.opacity = (1 - smooth(p / 0.025)).toFixed(3);

      // 3) Active chapter phrase strictly during chapters 1–10 (0.065 -> 0.855)
      var activeIdx = 0;
      for (var i = 0; i < STORY_BEATS.length; i++) {
        if (p >= STORY_BEATS[i].start) activeIdx = i;
      }
      setBeat(activeIdx);
      var hudOp = smooth((p - 0.068) / 0.028) * (1 - smooth((p - 0.835) / 0.030));
      hudStory.style.opacity = hudOp.toFixed(3);
      hudStory.style.transform = 'translate3d(0,' + ((1 - hudOp) * 12).toFixed(1) + 'px,0)';

      // 4) Bottom mystery dots -> bloom into `a n n d e a v o u r .` at the pullback finale!
      var barOp = smooth((p - 0.055) / 0.028) * (1 - smooth((p - 0.99) / 0.01));
      storyBottomBar.style.opacity = barOp.toFixed(3);
      storyBottomBar.style.pointerEvents = barOp > 0.4 ? 'auto' : 'none';
      var isRev = p >= 0.885;
      storyBottomBar.classList.toggle('is-revealed', isRev);
      if (jumpRevealBtn) {
        jumpRevealBtn.textContent = isRev ? 'See pricing ↓' : 'Reveal the word';
      }
      ldBtns.forEach(function (btn, i) {
        if (i < STORY_BEATS.length) {
          btn.classList.toggle('is-active', p < 0.86 && i === activeIdx);
          btn.classList.toggle('is-done', p >= STORY_BEATS[i].end - 0.02);
        } else {
          btn.classList.toggle('is-active', p >= 0.86);
        }
      });

      // 5) Grand pullback finale caption + CTAs beneath the full `anndeavour.` wall
      var revOp = smooth((p - 0.90) / 0.045);
      revealWmWrap.style.opacity = revOp.toFixed(3);
      revealWmWrap.style.transform = 'translate3d(0,' + ((1 - revOp) * 12).toFixed(1) + 'px,0)';
      revealWmWrap.style.pointerEvents = revOp > 0.5 ? 'auto' : 'none';

      // 6) Nav switches cleanly dark -> light once scrolling into Services
      siteNav.classList.toggle('is-intro', p < 0.04 && window.scrollY < 260);
      var srvTop = document.getElementById('services').getBoundingClientRect().top;
      var cTop = document.getElementById('contact').getBoundingClientRect().top;
      siteNav.classList.toggle('is-on-light', srvTop < 64 && cTop > 64);
    }

    function updateGlobal() {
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
        stepItems.forEach(function (el, i) { el.classList.toggle('is-reached', pt >= i / Math.max(1, stepItems.length - 1) - 0.05); });
      }
    }

    function readTarget() {
      var r = storySection.getBoundingClientRect();
      var span = Math.max(1, storySection.offsetHeight - window.innerHeight);
      targetP = clamp(-r.top / span, 0, 1);
    }

    resizeCanvas();
    if (prefersReduced) {
      updateGlobal();
      window.addEventListener('scroll', updateGlobal, { passive: true });
      window.addEventListener('resize', resizeCanvas, { passive: true });
      return;
    }

    function loop() {
      readTarget();
      var d = targetP - smoothP;
      smoothP = Math.abs(d) < 0.0004 ? targetP : smoothP + d * 0.18;
      updateWorld(smoothP);
      updateGlobal();
      window.requestAnimationFrame(loop);
    }

    readTarget();
    smoothP = targetP;
    updateWorld(smoothP);
    window.addEventListener('resize', function () { resizeCanvas(); readTarget(); smoothP = targetP; drawFrame(Math.round(smoothP * (TOTAL - 1))); }, { passive: true });
    window.requestAnimationFrame(loop);
  }

  initWallFilm();

  /* ------------------------------------------------------------------
     3. Editorial scroll reveals
     ------------------------------------------------------------------ */
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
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
      var done = function (label) { copyBtn.textContent = label; window.setTimeout(function () { copyBtn.textContent = 'Copy address'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('hello@anndeavour.com').then(function () { done('Copied'); }, function () { done('hello@anndeavour.com'); });
      } else { done('hello@anndeavour.com'); }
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
      var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n' + (phone ? 'Phone: ' + phone + '\n' : '') + 'Interest: ' + tier + '\n\n' + msg);
      formNote.textContent = 'Opening your email app addressed to hello@anndeavour.com.';
      window.location.href = 'mailto:hello@anndeavour.com?subject=' + subject + '&body=' + body;
    });
  }
})();
