/* =====================================================
   COCOON TRAINING ACADEMY — script.js
   Black & Gold Edition
   ===================================================== */

/* ── PARTICLE CANVAS (gold particles only) ── */
(function () {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  addEventListener('resize', resize);

  function mkPt() {
    return {
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      a: Math.random() * 0.4 + 0.05,
      pulse: Math.random() * Math.PI * 2
    };
  }
  for (let i = 0; i < 90; i++) pts.push(mkPt());

  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      p.pulse += 0.015;
      const pr = p.r + Math.sin(p.pulse) * 0.4;

      /* gentle mouse repel */
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 90) { p.vx += dx / d * 0.2; p.vy += dy / d * 0.2; }

      p.vx *= 0.99; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
      ctx.fillStyle = '#C9A84C';
      ctx.globalAlpha = p.a;
      ctx.fill();

      /* connect nearby */
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j];
        const ed = Math.hypot(p.x - q.x, p.y - q.y);
        if (ed < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = '#C9A84C';
          ctx.globalAlpha = (1 - ed / 100) * 0.06;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ── CUSTOM CURSOR (decorative gold ring) ── */
(function () {
  const cur = document.getElementById('cursor');
  if (!cur) return;
  let mx = 0, my = 0, cx = 0, cy = 0, started = false;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!started) {
      started = true;
      cx = mx; cy = my;
      cur.classList.add('visible');
    }
  });

  (function loop() {
    cx += (mx - cx) * 0.13;
    cy += (my - cy) * 0.13;
    cur.style.left = cx + 'px';
    cur.style.top  = cy + 'px';
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, select, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cur.style.width  = '44px';
      cur.style.height = '44px';
      cur.style.background = 'rgba(201,168,76,0.12)';
    });
    el.addEventListener('mouseleave', () => {
      cur.style.width  = '28px';
      cur.style.height = '28px';
      cur.style.background = 'transparent';
    });
  });

  document.addEventListener('mousedown', () => { cur.style.transform = 'translate(-50%,-50%) scale(0.75)'; });
  document.addEventListener('mouseup',   () => { cur.style.transform = 'translate(-50%,-50%) scale(1)'; });
})();

/* ── NAVBAR SCROLL + ACTIVE LINK ── */
(function () {
  const nav = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-menu a');
  const secs = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 60);
    let cur = '';
    secs.forEach(s => { if (scrollY >= s.offsetTop - 140) cur = s.id; });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + cur);
    });
  }, { passive: true });
})();

/* ── MOBILE DRAWER ── */
const burger = document.getElementById('burger');
const drawer = document.getElementById('drawer');
const drawerClose = document.getElementById('drawerClose');

function closeDrawer() {
  drawer.classList.remove('open');
  burger.classList.remove('open');
}
if (burger) burger.addEventListener('click', () => {
  drawer.classList.toggle('open');
  burger.classList.toggle('open');
});
if (drawerClose) drawerClose.addEventListener('click', closeDrawer);

/* ── SCROLL REVEAL ── */
(function () {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  // Safety fallback: if IntersectionObserver never fires, show everything after 1.5s
  const fallback = setTimeout(() => {
    els.forEach(el => { el.classList.add('in-view'); });
  }, 1500);

  // Add will-animate NOW so CSS hides them — only after JS is confirmed running
  els.forEach(el => el.classList.add('will-animate'));

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      clearTimeout(fallback);
      const delay = parseInt(e.target.dataset.delay || 0);
      setTimeout(() => e.target.classList.add('in-view'), delay);
      io.unobserve(e.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ── COUNTER ANIMATION ── */
function animCount(el, target, dur = 2000) {
  const dec = (target % 1 !== 0) ? 1 : 0;
  const start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const val = target * ease;
    el.textContent = dec ? val.toFixed(dec) : Math.floor(val).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = dec ? target.toFixed(dec) : target.toLocaleString();
  })(start);
}

(function () {
  const els = document.querySelectorAll('.strip-num, .num-val');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      animCount(e.target, parseFloat(e.target.dataset.target));
      io.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
})();

/* ── SCHEDULE ── */
const scheduleData = [
  // Monday
  [
    { time: '6:00 AM',  end:'7:00 AM',  name: 'Zumba Fitness',         coach: 'Lakshmi Priya',   level: 'All Levels',   type: 'z', slot: 'morning' },
    { time: '7:30 AM',  end:'8:30 AM',  name: 'Silambam Foundation',   coach: 'Muruganantham',   level: 'Beginner',     type: 's', slot: 'morning' },
    { time: '5:30 PM',  end:'6:30 PM',  name: 'Zumba Advanced',        coach: 'Lakshmi Priya',   level: 'Advanced',     type: 'z', slot: 'evening' },
    { time: '7:00 PM',  end:'8:00 PM',  name: 'Silambam Intermediate', coach: 'Karthikeyan',     level: 'Intermediate', type: 's', slot: 'evening' },
  ],
  // Tuesday
  [
    { time: '6:00 AM',  end:'7:00 AM',  name: 'Zumba Gold',            coach: 'Divya Nair',      level: 'Seniors',      type: 'z', slot: 'morning' },
    { time: '7:30 AM',  end:'8:30 AM',  name: 'Silambam Advanced',     coach: 'Muruganantham',   level: 'Advanced',     type: 's', slot: 'morning' },
    { time: '5:30 PM',  end:'6:30 PM',  name: 'Zumba Kids',            coach: 'Divya Nair',      level: 'Ages 5–12',    type: 'z', slot: 'evening' },
    { time: '7:00 PM',  end:'8:00 PM',  name: 'Competition Prep',      coach: 'Karthikeyan',     level: 'Elite',        type: 's', slot: 'evening' },
  ],
  // Wednesday
  [
    { time: '6:00 AM',  end:'7:00 AM',  name: 'Zumba Fitness',         coach: 'Lakshmi Priya',   level: 'All Levels',   type: 'z', slot: 'morning' },
    { time: '7:30 AM',  end:'8:30 AM',  name: 'Silambam Foundation',   coach: 'Karthikeyan',     level: 'Beginner',     type: 's', slot: 'morning' },
    { time: '5:30 PM',  end:'6:30 PM',  name: 'Zumba Combo Class',     coach: 'Lakshmi Priya',   level: 'All Levels',   type: 'z', slot: 'evening' },
    { time: '7:00 PM',  end:'8:00 PM',  name: 'Silambam Intermediate', coach: 'Muruganantham',   level: 'Intermediate', type: 's', slot: 'evening' },
  ],
  // Thursday
  [
    { time: '6:00 AM',  end:'7:00 AM',  name: 'Zumba Gold',            coach: 'Divya Nair',      level: 'Seniors',      type: 'z', slot: 'morning' },
    { time: '7:30 AM',  end:'8:30 AM',  name: 'Silambam Advanced',     coach: 'Karthikeyan',     level: 'Advanced',     type: 's', slot: 'morning' },
    { time: '5:30 PM',  end:'6:30 PM',  name: 'Zumba Kids',            coach: 'Divya Nair',      level: 'Ages 5–12',    type: 'z', slot: 'evening' },
    { time: '7:00 PM',  end:'8:00 PM',  name: 'Self Defence',          coach: 'Muruganantham',   level: 'All Levels',   type: 's', slot: 'evening' },
  ],
  // Friday
  [
    { time: '6:00 AM',  end:'7:00 AM',  name: 'Zumba Fitness',         coach: 'Lakshmi Priya',   level: 'All Levels',   type: 'z', slot: 'morning' },
    { time: '7:30 AM',  end:'8:30 AM',  name: 'Silambam Foundation',   coach: 'Muruganantham',   level: 'Beginner',     type: 's', slot: 'morning' },
    { time: '5:30 PM',  end:'6:30 PM',  name: 'Zumba Advanced',        coach: 'Lakshmi Priya',   level: 'Advanced',     type: 'z', slot: 'evening' },
    { time: '7:00 PM',  end:'8:00 PM',  name: 'Silambam Intermediate', coach: 'Karthikeyan',     level: 'Intermediate', type: 's', slot: 'evening' },
  ],
  // Saturday
  [
    { time: '7:00 AM',  end:'8:00 AM',  name: 'Zumba Mega Class',      coach: 'All Instructors', level: 'All Levels',   type: 'z', slot: 'morning' },
    { time: '8:30 AM',  end:'9:30 AM',  name: 'Silambam Open Practice',coach: 'Muruganantham',   level: 'All Levels',   type: 's', slot: 'morning' },
    { time: '10:00 AM', end:'11:00 AM', name: 'Zumba Kids Special',    coach: 'Divya Nair',      level: 'Ages 5–12',    type: 'z', slot: 'morning' },
    { time: '11:30 AM', end:'12:30 PM', name: 'Competition Prep',      coach: 'Karthikeyan',     level: 'Elite',        type: 's', slot: 'morning' },
    { time: '5:00 PM',  end:'6:00 PM',  name: 'Zumba Gold',            coach: 'Divya Nair',      level: 'Seniors',      type: 'z', slot: 'evening' },
  ],
  // Sunday
  [
    { time: '7:00 AM',  end:'8:00 AM',  name: 'Zumba Fun Session',     coach: 'Lakshmi Priya',   level: 'All Levels',   type: 'z', slot: 'morning' },
    { time: '8:30 AM',  end:'9:30 AM',  name: 'Silambam Demo Class',   coach: 'Muruganantham',   level: 'All Levels',   type: 's', slot: 'morning' },
    { time: '10:00 AM', end:'11:00 AM', name: 'Family Zumba',          coach: 'Divya Nair',      level: 'Family Batch', type: 'z', slot: 'morning' },
  ],
];

function renderSch(day) {
  const grid = document.getElementById('schGrid');
  if (!grid) return;

  // Fade out, then swap content
  grid.style.opacity = '0';
  grid.style.transform = 'translateY(8px)';

  setTimeout(() => {
    grid.innerHTML = '';
    const classes = scheduleData[day];
    const morning = classes.filter(c => c.slot === 'morning');
    const evening = classes.filter(c => c.slot === 'evening');

    function makeSlot(label, icon, items) {
      if (!items.length) return;
      const section = document.createElement('div');
      section.className = 'sch-slot';
      section.innerHTML = `<div class="sch-slot-label"><span class="sch-slot-icon">${icon}</span>${label}</div>`;
      const row = document.createElement('div');
      row.className = 'sch-row';
      items.forEach((c, i) => {
        const card = document.createElement('div');
        card.className = 'sch-item ' + (c.type === 's' ? 'sil-item' : 'zum-item');
        card.style.animationDelay = (i * 60) + 'ms';
        card.innerHTML = `
          <div class="sch-type-badge">${c.type === 'z' ? '💃 Zumba' : '🥢 Silambam'}</div>
          <div class="sch-name">${c.name}</div>
          <div class="sch-time-row">
            <span class="sch-time">${c.time}</span>
            <span class="sch-arrow">→</span>
            <span class="sch-time">${c.end}</span>
          </div>
          <div class="sch-coach">👤 ${c.coach}</div>
          <span class="sch-level">${c.level}</span>
        `;
        row.appendChild(card);
      });
      section.appendChild(row);
      grid.appendChild(section);
    }

    makeSlot('Morning Batches', '🌅', morning);
    makeSlot('Evening Batches', '🌆', evening);

    if (!classes.length) {
      grid.innerHTML = '<div class="sch-empty">No classes scheduled for this day.</div>';
    }

    // Fade back in
    requestAnimationFrame(() => {
      grid.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      grid.style.opacity = '1';
      grid.style.transform = 'translateY(0)';
    });
  }, 180);
}

(function () {
  const btns = document.querySelectorAll('.day-btn');
  renderSch(0);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    renderSch(i);
  }));
})();

/* ── TESTIMONIALS SLIDER ── */
(function () {
  const track = document.getElementById('testiTrack');
  const dotsEl = document.getElementById('tDots');
  const prev = document.getElementById('tPrev');
  const next = document.getElementById('tNext');
  if (!track) return;

  const cards = track.querySelectorAll('.testi-card');
  const perView = () => window.innerWidth <= 768 ? 1 : 2;
  let cur = 0;

  function pages() { return Math.ceil(cards.length / perView()); }

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i < pages(); i++) {
      const d = document.createElement('div');
      d.className = 't-dot' + (i === cur ? ' active' : '');
      d.addEventListener('click', () => go(i));
      dotsEl.appendChild(d);
    }
  }

  function go(idx) {
    cur = ((idx % pages()) + pages()) % pages();
    const w = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${cur * perView() * w}px)`;
    buildDots();
  }

  buildDots();
  if (prev) prev.addEventListener('click', () => go(cur - 1));
  if (next) next.addEventListener('click', () => go(cur + 1));
  let auto = setInterval(() => go(cur + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(auto));
  track.addEventListener('mouseleave', () => { auto = setInterval(() => go(cur + 1), 5000); });
})();

/* ── CONTACT FORM ── */
function submitForm(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  const form = document.getElementById('contactForm');
  const ok = document.getElementById('formOk');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  setTimeout(() => {
    form.style.display = 'none';
    ok.classList.add('show');
  }, 1400);
}

/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const t = document.querySelector(this.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── CARD TILT ── */
document.querySelectorAll('.class-card, .price-card, .testi-card, .coach-card').forEach(card => {
  card.addEventListener('mousemove', function (e) {
    const r = this.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width  / 2) / r.width;
    const y = (e.clientY - r.top  - r.height / 2) / r.height;
    this.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', function () { this.style.transform = ''; });
});

/* ── RIPPLE ON GOLD BUTTONS ── */
document.querySelectorAll('.btn-gold, .nav-cta, .drawer-cta').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const r = this.getBoundingClientRect();
    const s = document.createElement('span');
    s.style.cssText = `
      position:absolute;border-radius:50%;width:60px;height:60px;
      background:rgba(255,255,255,0.25);transform:scale(0);
      top:${e.clientY - r.top - 30}px;left:${e.clientX - r.left - 30}px;
      animation:rpl 0.55s ease-out forwards;pointer-events:none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(s);
    setTimeout(() => s.remove(), 600);
  });
});

const rippleStyle = document.createElement('style');
rippleStyle.textContent = '@keyframes rpl { to { transform:scale(6); opacity:0; } }';
document.head.appendChild(rippleStyle);

/* ── GOLD SHIMMER ON SECTION HEADINGS ── */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('shimmer-in');
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.sec-h2 em').forEach(el => io.observe(el));
})();

/* ── HERO PARALLAX ── */
window.addEventListener('scroll', () => {
  const y = scrollY;
  const lines = document.querySelectorAll('.bg-line');
  lines.forEach((l, i) => {
    l.style.transform = `translateY(${y * (i % 2 === 0 ? 0.06 : -0.04)}px)`;
  });
}, { passive: true });

/* ── PAGE ENTER ANIMATION ── */
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.7s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => { document.body.style.opacity = '1'; }));
});

console.log('%c🦋 Cocoon Training Academy', 'color:#C9A84C;font-size:18px;font-weight:900;font-family:serif;');
console.log('%cBlack & Gold Edition', 'color:#A07830;font-size:12px;');
