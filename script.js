// Bestie keepsake: form, 3 screens, shareable URL. User text only ever goes through textContent.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = () => innerWidth < 720;
  const isLowEnd = (navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 4) <= 4;
  if (isLowEnd) document.body.classList.add('is-low-end');
  const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };

  function splitWords(node, baseDelaySec = 0.45, stepSec = 0.048) {
    if (!node || reduced) return;
    const raw = node.textContent.trim();
    if (!raw) return;
    const words = raw.split(/\s+/);
    node.textContent = '';
    words.forEach((word, i) => {
      const span = el('span', 'w-anim', word);
      span.style.setProperty('--wd', `${(baseDelaySec + i * stepSec).toFixed(3)}s`);
      node.appendChild(span);
      if (i < words.length - 1) node.appendChild(document.createTextNode(' '));
    });
  }

  let activeHearts = 0;
  const maxHearts = isLowEnd ? 8 : 16;
  function popHearts(x, y, count = 5) {
    if (reduced) return;
    const allowed = Math.min(isLowEnd ? 3 : count, maxHearts - activeHearts);
    if (allowed <= 0) return;
    const glyphs = ['★', '✦', '✧'];
    const cols = ['#ff6fa6', '#ffa8cd', '#f5b858', '#b894ff'];
    for (let i = 0; i < allowed; i += 1) {
      activeHearts += 1;
      const h = document.createElement('span');
      h.className = 'heart-pop';
      h.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      h.style.left = `${x + (Math.random() - 0.5) * 32}px`;
      h.style.top = `${y + (Math.random() - 0.5) * 16}px`;
      h.style.color = cols[Math.floor(Math.random() * cols.length)];
      h.style.fontSize = `${(0.95 + Math.random() * 0.75).toFixed(2)}rem`;
      h.style.setProperty('--dx', `${((Math.random() - 0.5) * 100).toFixed(0)}px`);
      h.style.setProperty('--r', `${((Math.random() - 0.5) * 28).toFixed(0)}deg`);
      document.body.appendChild(h);
      setTimeout(() => {
        h.remove();
        activeHearts = Math.max(0, activeHearts - 1);
      }, 1150);
    }
  }

  class WishCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
      this.w = 0;
      this.h = 0;
      this.finale = false;
      this.petals = [];
      this.stars = [];
      this.rockets = [];
      this.sparks = [];
      this.confetti = [];
      this.nextRocket = 0;
      this.palettes = [
        ['#fff8e6', '#ff9ec8', '#ffd984'],
        ['#ffffff', '#ffd2e6', '#cbb4ff'],
        ['#fff9e8', '#ffe394', '#ff94bc'],
        ['#f4fbff', '#a8e4ff', '#ffc4df']
      ];
      if (this.ctx) this.resize();
    }

    resize() {
      if (!this.ctx) return;
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      const dpr = isLowEnd ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pN = isLowEnd ? 7 : compact() ? 12 : 22;
      const pCols = ['rgba(255,156,198,', 'rgba(255,196,220,', 'rgba(218,194,255,', 'rgba(255,214,178,'];
      this.petals = Array.from({ length: pN }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        rx: Math.random() * 5 + 4.5,
        ry: Math.random() * 3 + 2.2,
        vy: Math.random() * 0.5 + 0.25,
        vx: (Math.random() - 0.5) * 0.3,
        rot: Math.random() * Math.PI * 2,
        rs: (Math.random() - 0.5) * 0.016,
        sw: Math.random() * Math.PI * 2,
        a: Math.random() * 0.34 + 0.28,
        c: pCols[Math.floor(Math.random() * pCols.length)]
      }));

      const sN = isLowEnd ? 44 : compact() ? 75 : 130;
      this.stars = Array.from({ length: sN }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 1.5 + 0.4,
        sp: Math.random() * 0.0024 + 0.0008,
        ph: Math.random() * Math.PI * 2,
        a: Math.random() * 0.65 + 0.25
      }));
    }

    setFinale(on) {
      this.finale = on;
      if (on) {
        const cN = reduced ? 0 : isLowEnd ? 12 : compact() ? 22 : 36;
        const cols = ['#ffc4dc', '#ffe394', '#cbb4ff', '#ffffff', '#ffd0b0'];
        this.confetti = Array.from({ length: cN }, () => ({
          x: Math.random() * this.w,
          y: Math.random() * -this.h * 0.7,
          w: Math.random() * 4.5 + 4,
          h: Math.random() * 6 + 5,
          vy: Math.random() * 1.0 + 0.55,
          rot: Math.random() * Math.PI * 2,
          rs: (Math.random() - 0.5) * 0.06,
          ph: Math.random() * Math.PI * 2,
          c: cols[Math.floor(Math.random() * cols.length)],
          a: Math.random() * 0.45 + 0.36
        }));
        if (!reduced) this.salvo(isLowEnd ? 2 : compact() ? 3 : 4);
        this.nextRocket = performance.now() + 1100;
      } else {
        this.confetti = [];
        this.rockets = [];
      }
    }

    launch(tx, ty) {
      if (!this.ctx || reduced) return;
      if (this.rockets.length >= (isLowEnd ? 3 : 6)) return;
      const x = typeof tx === 'number' ? tx : this.w * (0.14 + Math.random() * 0.72);
      const gy = typeof ty === 'number' ? Math.max(70, Math.min(ty, this.h * 0.6)) : this.h * (0.14 + Math.random() * 0.34);
      const sx = x + (Math.random() - 0.5) * 40;
      const steps = isLowEnd ? 22 : 34;
      this.rockets.push({
        x: sx, y: this.h + 8,
        vx: (x - sx) / steps,
        vy: (gy - (this.h + 8)) / steps,
        gy,
        pal: this.palettes[Math.floor(Math.random() * this.palettes.length)],
        trail: []
      });
    }

    salvo(n = 3) {
      for (let i = 0; i < n; i += 1) {
        setTimeout(() => this.launch(), i * 280);
      }
    }

    explode(x, y, pal) {
      const n = isLowEnd ? 18 : compact() ? 28 : 44;
      if (this.sparks.length > (isLowEnd ? 90 : 260)) return;
      for (let i = 0; i < n; i += 1) {
        const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.14;
        const sp = (1.5 + Math.random() * 3.1) * (compact() ? 0.8 : 1);
        this.sparks.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: Math.random() * 2 + 0.9,
          life: 1,
          decay: isLowEnd ? 0.022 : 0.012 + Math.random() * 0.009,
          g: isLowEnd ? 0.05 : 0.032,
          c: pal[Math.floor(Math.random() * pal.length)]
        });
      }
    }

    draw(t) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      if (!this.finale) {
        for (const p of this.petals) {
          if (!reduced) {
            p.y += p.vy * (isLowEnd ? 1.5 : 1);
            p.x += p.vx + Math.sin(t * 0.0008 + p.sw) * 0.28;
            p.rot += p.rs;
            if (p.y > this.h + 20) {
              p.y = -18;
              p.x = Math.random() * this.w;
            }
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = `${p.c}${p.a.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        for (const s of this.stars) {
          const tw = (reduced || isLowEnd) ? 1 : 0.45 + 0.55 * Math.sin(t * s.sp + s.ph);
          ctx.globalAlpha = s.a * tw;
          ctx.fillStyle = '#fff9f2';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (!reduced && t >= this.nextRocket) {
          this.launch();
          this.nextRocket = t + (isLowEnd ? 2100 : compact() ? 1400 : 1050) + Math.random() * 650;
        }
      }

      for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > (isLowEnd ? 4 : 7)) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        if (r.trail.length > 1) {
          const tail = r.trail[0];
          ctx.strokeStyle = r.pal[0];
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(r.x, r.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (r.y <= r.gy) {
          this.explode(r.x, r.y, r.pal);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const p = this.sparks[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.vx *= 0.968;
        p.vy = p.vy * 0.968 + p.g;
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }

      for (const c of this.confetti) {
        if (!reduced) {
          c.y += c.vy * (isLowEnd ? 1.5 : 1);
          c.x += Math.sin(t * 0.0014 + c.ph) * 0.35;
          c.rot += c.rs;
          if (c.y > this.h + 16) {
            c.y = -16;
            c.x = Math.random() * this.w;
          }
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.a;
        ctx.fillStyle = c.c;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  const canvasFX = new WishCanvas(document.getElementById('fx-canvas'));
  const frameInterval = isLowEnd ? 33 : 0; // ~30fps cap on budget devices
  let lastFrame = 0;

  function loop(t) {
    if (!document.hidden) {
      if (!frameInterval || t - lastFrame >= frameInterval) {
        canvasFX.draw(t);
        lastFrame = t;
      }
    }
    requestAnimationFrame(loop);
  }
  if (!reduced) requestAnimationFrame(loop);

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => canvasFX.resize(), 180);
  });

  
  const screens = [...document.querySelectorAll('.screen')];
  const dots = [...document.querySelectorAll('.dot')];
  const wrap = $('envelope-wrap');
  let current = 0, hugs = 0;

  let toastTimer;
  function showToast(msg) {
    $('toast').textContent = msg;
    $('toast').classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('is-visible'), 2200);
  }

  function goTo(idx) {
    current = idx;
    screens.forEach((s, i) => { s.hidden = i !== idx; s.classList.remove('is-active'); });
    document.body.classList.toggle('s-2', idx === 1);
    document.body.classList.toggle('is-finale', idx === 2);
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    canvasFX.setFinale(idx === 2);
    scrollTo(0, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => screens[idx].classList.add('is-active')));
  }

  function setOpen(open) {
    wrap.classList.toggle('is-open', open);
    $('btn-seal').setAttribute('aria-expanded', open);
    $('env-letter').setAttribute('aria-hidden', !open);
    $('env-cue').hidden = open;
    $('btn-to-finale').hidden = !open;
  }

  function view(name) {
    $('maker').hidden = name !== 'maker';
    $('share').hidden = name !== 'share';
    $('wish-stage').hidden = document.querySelector('.dot-nav').hidden = name !== 'gift';
    $('tools').hidden = true;
    if (name !== 'gift') { document.body.classList.remove('s-2', 'is-finale'); canvasFX.setFinale(false); }
    scrollTo(0, 0);
  }

  function show(q, pic = '') {
    view('gift');
    $('bff-photo').hidden = !pic.startsWith('data:image/jpeg;base64,');
    if (!$('bff-photo').hidden) $('photo-img').src = pic;
    const get = (key, max, fallback = '') => (q.get(key) || '').trim().slice(0, max) || fallback;
    const to = get('to', 60, 'Bestie'), from = get('from', 60, 'Your friend');
    const text = {
      'to-name': to, 'from-name': from, 'env-to': to, 'env-from': from,
      'letter-hi': `Hey ${to},`, 'letter-sign': `${from} ✦`,
      'cover-headline': get('head', 60, 'Happy New Year 2027,'), 'cover-sub2': get('sub', 60, 'Legend of the Year'),
      'cover-subtext': get('note', 200),
      'finale-msg': 'Here’s to more inside jokes, bigger wins and hyping each other up all year.'
    };
    for (const [id, value] of Object.entries(text)) $(id).textContent = value;
    $('stickers').replaceChildren(...['sig1', 'sig2', 'sig3'].map((k) => get(k, 60)).filter(Boolean).map((s) => el('li', '', s)));
    $('letter-lines').replaceChildren(...get('wish', 600).split(/\n+/).map((p) => el('p', '', p)));
    $('finale-heading').replaceChildren(el('span', '', 'Happy New Year 2027,'), document.createElement('br'), Object.assign(el('span', 'pastel-shimmer', to), { id: 'finale-to' }));
    splitWords($('finale-msg'), 0.9);
    document.title = `Happy New Year 2027, ${to}`;
    hugs = 0; $('hug-num').textContent = 0;
    setOpen(false);
    goTo(0);
  }

  let photo = '', fields = {};

  function setPhoto(data) {
    photo = data;
    $('thumb').hidden = $('btn-unphoto').hidden = !data;
    if (data) $('thumb').src = data; else $('photo').value = '';
  }

  // Shrinking on the phone keeps uploads small and drops location data from the picture.
  $('photo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      setPhoto(canvas.toDataURL('image/jpeg', 0.8));
    } catch (err) {
      setPhoto('');
      showToast('That photo could not be read. Try a JPG or PNG.');
    }
  });
  $('btn-unphoto').addEventListener('click', () => setPhoto(''));

  function share(link, note, title = 'Your link is ready 💌') {
    view('share');
    $('share-title').textContent = title;
    $('share-note').textContent = note;
    $('link').value = link;
    $('link').hidden = $('btn-copy').hidden = !link;
    $('btn-send').hidden = !link || !navigator.share;
  }

  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    fields = Object.fromEntries(new FormData(e.target));
    if (window.DEMO) { share('', 'This preview has no server, so it can’t make a real link. The hosted site will.', 'Almost there 💌'); return; }
    const base = location.origin + location.pathname;
    $('btn-make').disabled = true;
    try {
      const res = await fetch('/api/gift', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields, photo }) });
      if (!res.ok) throw new Error(res.status);
      const { id } = await res.json();
      share(`${base}?g=${id}`, 'Send it to your friend. They see the postcard, envelope and fireworks.');
    } catch (err) {
      share(`${base}?${new URLSearchParams(fields)}`, photo ? 'Photo storage isn’t reachable, so this backup link has your words but NOT your photo.' : 'Send it to your friend.');
    } finally {
      $('btn-make').disabled = false;
    }
  });

  const copy = () => navigator.clipboard.writeText($('link').value).then(() => showToast('Link copied'), () => { $('link').select(); showToast('Press and hold to copy'); });
  $('btn-copy').addEventListener('click', copy);
  $('btn-send').addEventListener('click', () => navigator.share({ url: $('link').value }).catch(() => {}));
  $('btn-preview').addEventListener('click', () => { show(new URLSearchParams(fields), photo); $('tools').hidden = false; });
  $('btn-again').addEventListener('click', () => view('maker'));
  $('btn-edit').addEventListener('click', () => view('share'));

  $('btn-start').addEventListener('click', () => goTo(1));
  $('btn-back-memories').addEventListener('click', () => goTo(0));
  $('btn-to-finale').addEventListener('click', () => goTo(2));
  $('btn-replay').addEventListener('click', () => { setOpen(false); goTo(0); });
  $('btn-fireworks').addEventListener('click', () => canvasFX.salvo(3));
  dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.go))));
  wrap.addEventListener('click', () => {
    if (wrap.classList.contains('is-open')) return;
    setOpen(true);
    const r = wrap.getBoundingClientRect();
    popHearts(r.left + r.width / 2, r.top + r.height / 2, 8);
  });
  $('btn-hug').addEventListener('click', (e) => {
    $('hug-num').textContent = ++hugs;
    const r = e.currentTarget.getBoundingClientRect();
    popHearts(r.left + r.width / 2, r.top, 7);
  });

  // A tiny original music-box loop made in the browser, so there is no audio file to license.
  const notes = [523, 659, 784, 880, 784, 659, 587, 659, 523, 587, 659, 784, 659, 587, 523, 392];
  const btn = $('btn-music');
  let audio, timer, step = 0, muted = false;
  function play(on) {
    clearInterval(timer); timer = 0;
    btn.textContent = on ? '🔊' : '🔇';
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
    if (!on) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = audio || new Ctx();
    audio.resume();
    timer = setInterval(() => {
      if (document.hidden) return;
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
      osc.type = 'triangle';
      osc.frequency.value = notes[step++ % notes.length];
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain).connect(audio.destination);
      osc.start(t); osc.stop(t + 0.6);
    }, 380);
  }
  btn.addEventListener('click', () => { muted = Boolean(timer); play(!muted); });
  document.addEventListener('click', (e) => { if (!timer && !muted && !btn.contains(e.target)) play(true); });

  async function open(id) {
    view('none');
    try {
      const res = await fetch(`/api/gift?id=${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error(res.status);
      const gift = await res.json();
      show(new URLSearchParams(gift.fields), gift.photo);
    } catch (err) {
      share('', 'Check your connection and reload, or ask your friend to send it again.', 'This gift could not be opened');
      $('btn-preview').hidden = $('btn-again').hidden = true;
    }
  }

  const start = new URLSearchParams(location.search);
  if (start.has('g')) open(start.get('g'));
  else if (start.has('to')) show(start);
  else view('maker');
})();
