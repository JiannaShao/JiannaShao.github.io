/* Scripts for the project pages. Each part looks for its own elements, so
   every project page can load this one file. */
(() => {
  /* Sidebar behaviour lives in site-chrome.js */

  /* =====================================================
     PROJECT 1 — SUNPUDDLE GARDEN
     Every frame is stacked and preloaded; frames crossfade so the
     plants grow smoothly, hold when fully grown, then fade back.
  ====================================================== */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = (n) => `web/garden/${n}.webp`;
  const GARDEN_PLANTS = [
    { name: 'Tomato', frames: ['tomatoplant1', 'tomatoplant2', 'tomatoplant3', 'tomatoplant4', 'tomatoplant5'], step: 900 },
    { name: 'Cucumber', frames: ['cucumberplant', 'cucumberplant2', 'cucumberplant3', 'cucumberplant4', 'cucumberplant5'], step: 960 },
    { name: 'Bean', frames: ['beanplant1', 'beanplant2', 'beanplant3', 'beanplant4'], step: 1080 },
    { name: 'Corn', frames: ['cornplant1', 'cornplant2', 'cornplant3'], step: 1300 },
    { name: 'Lettuce', frames: ['lettuceplant1', 'lettuceplant2', 'lettuceplant3'], step: 1240 },
    { name: 'Onion', frames: ['onionplant1', 'onionplant2', 'onionplant3'], step: 1340 },
    { name: 'Strawberry', frames: ['strawberryplant1', 'strawberryplant2', 'strawberryplant3', 'strawberryplant4'], step: 1100 },
    { name: 'Potato', frames: ['potatoplant1', 'potatoplant2'], step: 1700 }
  ];

  const plantsRow = document.getElementById('sp-plants');
  if (plantsRow) {
    GARDEN_PLANTS.forEach((plant, pi) => {
      const box = document.createElement('div');
      box.className = 'sp-plant';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', `${plant.name} plant growing`);
      const imgs = plant.frames.map((f, i) => {
        const im = document.createElement('img');
        im.src = G(f);
        im.alt = '';
        im.decoding = 'async';
        im.draggable = false;
        if (i === 0) im.classList.add('is-on');
        box.appendChild(im);
        return im;
      });
      plantsRow.appendChild(box);
      if (reduceMotion) { imgs.forEach((im, i) => im.classList.toggle('is-on', i === imgs.length - 1)); return; }
      let k = 0;
      const HOLD = 2600;
      const tick = () => {
        imgs[k].classList.remove('is-on');
        k = (k + 1) % imgs.length;
        imgs[k].classList.add('is-on');
        box.classList.toggle('is-grown', k === imgs.length - 1);
        setTimeout(tick, k === imgs.length - 1 ? HOLD : plant.step);
      };
      setTimeout(tick, 600 + pi * 170);
    });
  }

  // bird flaps across the top of the garden, right to left, then waits
  const birdBox = document.querySelector('.sp-bird');
  if (birdBox && !reduceMotion) {
    const bird = birdBox.querySelector('img');
    const frames = [1, 2, 3, 4, 5, 6].map((i) => { const im = new Image(); im.src = G('bird' + i); return im.src; });
    let f = 0;
    bird.src = frames[0];
    setInterval(() => { f = (f + 1) % frames.length; bird.src = frames[f]; }, 130);
    const garden = birdBox.parentElement;
    const FLIGHT = 9000, REST = 2500;
    let t0 = performance.now();
    const fly = (now) => {
      const t = (now - t0) % (FLIGHT + REST);
      const k = Math.min(1, t / FLIGHT);
      const W = garden.clientWidth, bw = birdBox.offsetWidth;
      const x = (W + 20) - k * (W + bw + 60);
      const y = Math.sin(k * Math.PI * 3) * 10 - k * 24;
      birdBox.style.transform = `translate(${x}px, ${y}px)`;
      birdBox.style.opacity = t < FLIGHT ? 1 : 0;
      requestAnimationFrame(fly);
    };
    requestAnimationFrame(fly);
  } else if (birdBox) {
    birdBox.querySelector('img').src = G('bird1');
  }

  /* =====================================================
     PROJECT 1 — FRIDGE MAGNETS
     Positions and sizes are in units of the fridge width, so the
     layout scales with the fridge. Two layouts: "wide" (fridge
     560px or wider) and "tall" (phones). Magnets never overlap:
     a drag that would overlap slides along the other magnet or
     stops. Open sunpuddle.html?arrange to rearrange them and copy
     the new layout.
  ====================================================== */
  const FRIDGE_LAYOUTS = {
    wide: {
      // side-by-side doors; the handle strip down the middle is kept clear
      pad: { l: .03, r: .03, t: .04, b: .04 },
      block: [[.474, 0, .54, 9]],
      minH: .64,
      font: .0122,
      fontMin: 7.5,
      size: { context: .28, process: .28, logo: .3, 'duck-village': .2, bamboo: .095, kitchen: .1, guzheng: .2, 'pond-plants': .19, 'wishes-table': .1, bed: .14, goldfish: .105, dandelion: .12, pot: .1, 'park-sign': .21 },
      pos: {
        'logo': [0.032, 0.035],
        'wishes-table': [0.348, 0.143],
        'context': [0.032, 0.212],
        'pot': [0.345, 0.274],
        'goldfish': [0.345, 0.401],
        'pond-plants': [0.046, 0.471],
        'dandelion': [0.336, 0.526],
        'guzheng': [0.096, 0.588],
        'process': [0.571, 0.038],
        'bamboo': [0.872, 0.128],
        'duck-village': [0.571, 0.292],
        'kitchen': [0.823, 0.339],
        'park-sign': [0.553, 0.486],
        'bed': [0.811, 0.548]
      },
      tilt: { logo: -2, guzheng: 1.5, 'wishes-table': 3, pot: -3, goldfish: 4, context: -1, 'duck-village': 1.5, bamboo: 9, dandelion: 2, kitchen: -1.5, process: 1, 'pond-plants': -2, 'park-sign': 2.5, bed: -1 }
    },
    tall: {
      pad: { l: .13, r: .04, t: .05, b: .06 },
      minH: 2.2,
      font: .041,
      fontMax: 15,
      size: { context: .82, process: .82, logo: .66, 'duck-village': .5, bamboo: .22, kitchen: .28, guzheng: .56, 'pond-plants': .5, 'wishes-table': .32, bed: .42, goldfish: .34, dandelion: .34, pot: .33, 'park-sign': .52 },
      pos: {
        logo: [.13, .04], 'wishes-table': [.13, .44], pot: [.55, .45], context: [.13, .8],
        'duck-village': [.13, 1.82], bamboo: [.72, 1.8], dandelion: [.13, 2.33], kitchen: [.62, 2.33], goldfish: [.16, 2.78],
        process: [.13, 3.18], guzheng: [.13, 4.16], 'pond-plants': [.13, 4.42], bed: [.54, 4.4], 'park-sign': [.26, 4.78]
      },
      tilt: { logo: -2, guzheng: 1.5, 'wishes-table': 3, pot: -3, goldfish: 4, context: -.6, 'duck-village': 1.5, bamboo: 9, dandelion: 2, kitchen: -1.5, process: .6, 'pond-plants': -2, 'park-sign': 2.5, bed: -1 }
    }
  };
  const PACK_ORDER = ['logo', 'wishes-table', 'context', 'duck-village', 'bamboo', 'kitchen', 'dandelion', 'goldfish', 'process', 'guzheng', 'pond-plants', 'pot', 'park-sign', 'bed'];

  const fridge = document.getElementById('sp-fridge');
  if (fridge) {
    const arrange = /[?&]arrange\b/.test(location.search);
    const magnets = [...fridge.querySelectorAll('.sp-magnet')].map((el) => ({ el, id: el.dataset.id, x: 0, y: 0, w: 0, h: 0 }));
    const byId = Object.fromEntries(magnets.map((m) => [m.id, m]));
    let W = 0, L = null, key = '';
    const GAP = () => W * .012;

    const area = () => ({ x0: L.pad.l * W, x1: W - L.pad.r * W, y0: L.pad.t * W, y1: Infinity });
    const hit = (m, x, y, others) => others.some((o) => o !== m && o.placed !== false &&
      x < o.x + o.w + GAP() && x + m.w + GAP() > o.x && y < o.y + o.h + GAP() && y + m.h + GAP() > o.y) ||
      (L.block || []).some((b) => x < b[2] * W && x + m.w > b[0] * W && y < b[3] * W && y + m.h > b[1] * W);
    const clamp = (m, x, y) => {
      const A = area();
      const maxY = fridge.clientHeight - L.pad.b * W - m.h;
      return [Math.min(Math.max(x, A.x0), A.x1 - m.w), Math.min(Math.max(y, A.y0), Math.max(A.y0, maxY))];
    };
    const apply = (m) => { m.el.style.transform = `translate(${m.x}px, ${m.y}px) rotate(${(L.tilt && L.tilt[m.id]) || 0}deg)`; };

    // nearest free spot to (x, y), searching outward in rings
    const freeSpot = (m, x, y, placed) => {
      const A = area();
      const step = Math.max(4, W * .01);
      const ok = (px, py) => px >= A.x0 && px + m.w <= A.x1 && py >= A.y0 && !hit(m, px, py, placed);
      if (ok(x, y)) return [x, y];
      for (let r = 1; r < 400; r++) {
        for (let i = -r; i <= r; i++) {
          const cands = [[x + i * step, y + r * step], [x + i * step, y - r * step], [x + r * step, y + i * step], [x - r * step, y + i * step]];
          for (const [px, py] of cands) if (ok(px, py)) return [px, py];
        }
      }
      return [A.x0, y];
    };

    // first fit, scanning rows from the top, then left to right
    const packSpot = (m, placed) => {
      const A = area();
      const step = Math.max(4, W * .01);
      for (let y = A.y0; y < A.y0 + W * 20; y += step) {
        for (let x = A.x0; x + m.w <= A.x1; x += step) {
          if (!hit(m, x, y, placed)) return [x, y];
        }
      }
      return [A.x0, A.y0];
    };

    const loadSaved = () => {
      if (!arrange) return null;
      try { return JSON.parse(localStorage.getItem('fridge-layout-' + key) || 'null'); } catch (e) { return null; }
    };
    const save = () => {
      if (!arrange) return;
      const out = {};
      magnets.forEach((m) => { out[m.id] = [+(m.x / W).toFixed(3), +(m.y / W).toFixed(3)]; });
      try { localStorage.setItem('fridge-layout-' + key, JSON.stringify(out)); } catch (e) {}
      return out;
    };

    const layout = () => {
      W = fridge.clientWidth;
      if (!W) return;
      // side-by-side doors whenever there's room; magnets just get smaller.
      // Only phone-narrow fridges switch to the tall single-door layout.
      key = W >= 520 ? 'wide' : 'tall';
      fridge.classList.toggle('is-wide', key === 'wide');
      L = FRIDGE_LAYOUTS[key];
      const fs = Math.max(L.fontMin || 0, Math.min(L.fontMax || 99, W * L.font));
      fridge.style.setProperty('--magnet-font', fs + 'px');
      fridge.style.height = 'auto';
      fridge.style.minHeight = (L.minH * W) + 'px';
      magnets.forEach((m) => { m.el.style.width = (L.size[m.id] * W) + 'px'; });
      magnets.forEach((m) => { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; m.placed = false; });
      const saved = loadSaved();
      const pos = saved || L.pos;
      const placed = [];
      const order = pos ? magnets.map((m) => m.id).sort((a, b) => ((pos[a] || [0, 99])[1] - (pos[b] || [0, 99])[1])) : PACK_ORDER;
      order.forEach((id) => {
        const m = byId[id];
        if (!m) return;
        let x, y;
        if (pos && pos[id]) [x, y] = freeSpot(m, pos[id][0] * W, pos[id][1] * W, placed);
        else [x, y] = packSpot(m, placed);
        m.x = x; m.y = y; m.placed = true;
        placed.push(m);
      });
      const bottom = Math.max(...magnets.map((m) => m.y + m.h));
      fridge.style.height = Math.max(L.minH * W, bottom + L.pad.b * W + W * .02) + 'px';
      // freezer / main door split sits under the top row of magnets
      fridge.style.setProperty('--split', (key === 'wide' ? .345 : .36) * W + 'px');
      magnets.forEach(apply);
      fridge.classList.add('is-ready');
    };

    // dragging
    let drag = null;
    const move = (m, nx, ny) => {
      [nx, ny] = clamp(m, nx, ny);
      // walk there in small steps so a fast drag can't jump over a magnet
      const dx = nx - m.x, dy = ny - m.y;
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
      for (let i = 0; i < n; i++) {
        const sx = m.x + dx / n, sy = m.y + dy / n;
        if (!hit(m, sx, sy, magnets)) { m.x = sx; m.y = sy; }
        else if (!hit(m, sx, m.y, magnets)) m.x = sx;
        else if (!hit(m, m.x, sy, magnets)) m.y = sy;
        else break;
      }
      apply(m);
    };
    magnets.forEach((m) => {
      m.el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        drag = { m, px: e.clientX, py: e.clientY, ox: m.x, oy: m.y };
        m.el.setPointerCapture(e.pointerId);
        m.el.classList.add('is-dragging');
      });
      m.el.addEventListener('pointermove', (e) => {
        if (!drag || drag.m !== m) return;
        move(m, drag.ox + e.clientX - drag.px, drag.oy + e.clientY - drag.py);
      });
      const end = () => {
        if (!drag || drag.m !== m) return;
        drag = null;
        m.el.classList.remove('is-dragging');
        save();
      };
      m.el.addEventListener('pointerup', end);
      m.el.addEventListener('pointercancel', end);
      if (m.el.tagName === 'IMG') m.el.tabIndex = 0;
      m.el.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        const st = e.shiftKey ? 40 : 10;
        move(m, m.x + d[0] * st, m.y + d[1] * st);
        save();
      });
    });

    if (arrange) {
      const bar = document.createElement('div');
      bar.className = 'sp-arrange-bar';
      bar.innerHTML = '<span>Arrange mode: drag the magnets, then copy the layout.</span><button type="button" data-act="copy">Copy layout</button><button type="button" data-act="reset">Reset</button><textarea readonly rows="3" aria-label="Layout"></textarea>';
      fridge.parentElement.insertBefore(bar, fridge);
      const ta = bar.querySelector('textarea');
      bar.addEventListener('click', (e) => {
        const act = e.target.dataset && e.target.dataset.act;
        if (act === 'copy') {
          const text = JSON.stringify({ layout: key, width: W, pos: save() });
          ta.value = text; ta.select();
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy layout'; }, 1500); }, () => {});
        }
        if (act === 'reset') { try { localStorage.removeItem('fridge-layout-' + key); } catch (err) {} layout(); }
      });
    }

    let relayT = 0;
    magnets.forEach((m) => { if (m.el.tagName === 'IMG' && !m.el.complete) m.el.addEventListener('load', () => { clearTimeout(relayT); relayT = setTimeout(layout, 60); }); });
    layout();
    let lastW = W;
    window.addEventListener('resize', () => { if (Math.abs(fridge.clientWidth - lastW) > 2) { lastW = fridge.clientWidth; layout(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    window.addEventListener('load', layout, { once: true });
  }

  /* =====================================================
     PROJECT 1 — SKETCHY SECRET CHARACTER LOOPS
  ====================================================== */
  const loop = (slotId, frames, ms, alt) => {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    const imgs = frames.map((src, i) => {
      const im = document.createElement('img');
      im.src = src; im.alt = ''; im.draggable = false;
      if (i === 0) im.classList.add('is-on');
      slot.appendChild(im);
      return im;
    });
    if (reduceMotion) return;
    let k = 0;
    setInterval(() => { imgs[k].classList.remove('is-on'); k = (k + 1) % imgs.length; imgs[k].classList.add('is-on'); }, ms);
  };
  const SS = (n) => `web/sketchy/${n.toLowerCase()}.webp`;
  loop('sketchy-front-animation', ['Front1', 'Front2', 'Front3', 'Front4'].map(SS), 300);
  loop('sketchy-back-animation', ['Back1', 'Back2', 'Back3', 'Back4'].map(SS), 300);
  loop('sketchy-cb-animation', ['CB1', 'CB2', 'CB3', 'CB4', 'CB5', 'CB6', 'CB7'].map(SS), 240);

  /* Scroll snake lives in site-chrome.js */

  /* =====================================================
     SHARED IMAGE MAGNIFIER — PROJECT 2 + PROJECT 3 MAPS
  ====================================================== */
  const imageLightbox = document.getElementById('image-lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxClose = document.querySelector('.lightbox-close');
  const magnifiableImages = document.querySelectorAll(
    '.project-two .project-two-zoomable, .project-three .project-lightbox-zoomable'
  );

  function openMagnifiedImage(image) {
    if (!imageLightbox || !lightboxImage || !image) return;

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt || 'Magnified project image';

    imageLightbox.classList.add('is-open');
    imageLightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeMagnifiedImage() {
    if (!imageLightbox || !lightboxImage) return;

    imageLightbox.classList.remove('is-open');
    imageLightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');

    lightboxImage.src = '';
    lightboxImage.alt = '';
  }

  magnifiableImages.forEach((image) => {
    image.addEventListener('click', () => {
      openMagnifiedImage(image);
    });

    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMagnifiedImage(image);
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeMagnifiedImage);
  }

  if (imageLightbox) {
    imageLightbox.addEventListener('click', (event) => {
      if (event.target === imageLightbox) {
        closeMagnifiedImage();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      imageLightbox &&
      imageLightbox.classList.contains('is-open')
    ) {
      closeMagnifiedImage();
    }
  });
})();

/* Vector Ventures transcripts type in line by line when they scroll into view */
(() => {
  const screens = document.querySelectorAll('.vv-screen');
  if (!screens.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  screens.forEach((pre) => {
    pre.innerHTML = pre.innerHTML.split('\n').map((l) => `<span class="vv-line">${l}</span>`).join('\n');
  });
  if (reduce || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const fig = e.target;
      const lines = [...fig.querySelectorAll('.vv-line')];
      lines.forEach((ln, i) => setTimeout(() => {
        ln.classList.add('is-shown');
        if (i === lines.length - 1) fig.classList.remove('vv-typing');
      }, 140 + i * 230));
    });
  }, { threshold: .35 });
  document.querySelectorAll('.vv-terminal').forEach((fig) => { fig.classList.add('vv-typing'); io.observe(fig); });
})();

/* ADoaA case files: hovering the drawer sends the pages and the business
   card spilling up out of its opening in a loose, tumbling column; they
   slide back in when the pointer leaves. On touch screens they start out.
   Display only (no zoom). */
(() => {
  const scene = document.getElementById('ad-scene');
  if (!scene) return;
  const box = document.getElementById('ad-papers');
  const drawer = scene.querySelector('.ad-drawer');
  let seed = 41;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const items = [];
  for (let i = 1; i <= 23; i++) items.push({ src: `web/adoaa/page-${String(i).padStart(2, '0')}-t.jpg`, card: false });

  // like the reference: a column of sheets rising out of the drawer
  // opening, dense just above the box and thinning toward the top,
  // leaning slightly right.
  // Positions are % of the stage; the drawer opening is at about (50, 66).
  const order = items.map((_, i) => i).sort(() => rnd() - .5);
  items.forEach((it, i) => {
    let x, y, rx, ry, rz, s, sk;
    const n = order.indexOf(i);
    // even spacing: equal steps up the cone, and a golden-ratio
    // sequence across its width so neighbours never bunch up
    const h = (n + .5) / items.length;
    // pages follow a curve that rises out of the drawer (left) and
    // sweeps up and to the right; spread across the curve grows with height
    const cx = 18 + 68 * Math.pow(h, 1.7), cy = 64 - 52 * Math.pow(h, .8);
    // perpendicular to the curve
    const dx = 68 * 1.7 * Math.pow(h + .01, .7), dy = -52 * .8 * Math.pow(h + .01, -.2);
    const len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len;
    const spread = 5 + h * 16;
    const u = (((n * 0.6180339887) + .31) % 1 - .5) * 2;
    x = cx + px * u * spread + (rnd() - .5) * 1.5;
    y = cy + py * u * spread * .7 + (rnd() - .5) * 1.5;
    rx = 10 + rnd() * 38;                 // tipped, never edge-on
    ry = (rnd() - .5) * 60;
    rz = (rnd() - .5) * 150;
    s = .92 - h * .3 + rnd() * .08;
    // most sheets skew one way; a couple skew back the other way
    sk = (n === 6 || n === 15) ? 8 + rnd() * 8 : -(8 + rnd() * 16);
    it.sk = sk;
    const el = document.createElement('span');
    el.className = 'ad-paper';
    el.style.cssText = `--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--rx:${rx.toFixed(0)}deg;--ry:${ry.toFixed(0)}deg;--rz:${rz.toFixed(0)}deg;--s:${s.toFixed(2)};--sk:${sk.toFixed(1)}deg;--d:${((1 - (y - 4) / 62) * .5 + rnd() * .1).toFixed(2)}s;--z:${Math.round(y)}`;
    el.innerHTML = `<span class="ad-paper-float" style="animation-delay:${(-rnd() * 6).toFixed(2)}s"><span class="ad-sheet ${rnd() > .5 ? 'bow-l' : 'bow-r'}"><img src="${it.src}" alt="" loading="lazy" decoding="async"></span></span>`;
    box.appendChild(el);
  });

  const touch = window.matchMedia('(hover: none), (max-width: 760px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const set = (open) => scene.classList.toggle('is-out', open);
  const sync = () => set(touch.matches || reduce);
  sync();
  touch.addEventListener('change', sync);
  drawer.addEventListener('mouseenter', () => { if (!touch.matches) set(true); });
  scene.addEventListener('mouseleave', () => { if (!touch.matches && !reduce) set(false); });
  drawer.addEventListener('focus', () => set(true));
})();

/* ADoaA production photos: auto-advances every few seconds; clicking a
   thumbnail jumps to it (and restarts the timer). Pauses while hovered. */
(() => {
  const g = document.getElementById('ad-gallery');
  if (!g) return;
  const big = g.querySelector('.ad-feature img');
  const thumbs = [...g.querySelectorAll('.ad-thumb')];
  const strip = g.querySelector('.ad-strip');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = 0, paused = false;
  let seq = 0;
  function show(i) {
    cur = (i + thumbs.length) % thumbs.length;
    const t = thumbs[cur];
    thumbs.forEach((x) => x.classList.toggle('is-on', x === t));
    const fig = g.querySelector('.ad-feature');
    const mine = ++seq;                      // only the latest request may finish
    const top = fig.querySelector('img:last-of-type');
    if (top && top.getAttribute('src') === t.dataset.src) {
      // already showing (or fading to) this photo: make sure it's fully visible
      top.style.opacity = 1;
      [...fig.querySelectorAll('img')].forEach((im) => { if (im !== top) im.remove(); });
      return;
    }
    const next = new Image();
    next.decoding = 'async';
    next.alt = t.dataset.alt;
    next.style.opacity = 0;
    const reveal = () => {
      if (mine !== seq) return;              // a newer photo was picked meanwhile
      fig.appendChild(next);
      requestAnimationFrame(() => requestAnimationFrame(() => { next.style.opacity = 1; }));
      setTimeout(() => {
        if (mine !== seq || !next.isConnected) return;   // a newer photo owns the cleanup
        [...fig.querySelectorAll('img')].forEach((im) => { if (im !== next) im.remove(); });
      }, 750);
    };
    next.onload = reveal;
    next.onerror = reveal;
    next.src = t.dataset.src;
    if (next.complete && next.naturalWidth) { next.onload = null; reveal(); }
  }
  function restart() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(() => { if (!paused && !document.hidden) show(cur + 1); }, 4500);
  }
  thumbs.forEach((t, i) => t.addEventListener('click', () => { show(i); restart(); }));
  g.addEventListener('mouseenter', () => { paused = true; });
  g.addEventListener('mouseleave', () => { paused = false; });
  restart();
})();
