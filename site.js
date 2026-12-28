(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// Menu shrinks once you scroll
const top = $('.top'), bar = () => top.classList.toggle('on', scrollY > 40); addEventListener('scroll', bar, { passive: true }); bar();
const menu = $('.menu'); document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; }); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });
// Pinned pictures that move as you scroll. Each one is a set of rendered frames.
const pad = i => String(i).padStart(2, '0');
$$('[data-seq]').forEach(box => {
  if (calm.matches) return; if (navigator.connection?.saveData) { box.classList.add('flat'); return; }
  const n = +box.dataset.n, dir = `img/${box.dataset.seq}/`, stage = $('.sun,.dv', box), cv = document.createElement('canvas'), c = cv.getContext('2d'), f = [], yr = $('.yr', box); let at = 0, live = false, near = false, shown = -1;
  cv.setAttribute('aria-hidden', 'true');
  const want = () => { const r = box.getBoundingClientRect(), d = r.height - innerHeight; return d > 0 ? Math.min(1, Math.max(0, -r.top / d)) : 0; };
  const get = i => f[i] ||= new Promise(ok => { const m = new Image; m.onload = () => { m.ok = true; ok(m); }; m.onerror = () => ok(m); m.src = `${dir}${pad(i)}.webp`; f['m' + i] = m; });
  const best = i => { for (let k = 0; k < n; k++) for (const j of [i - k, i + k]) if (f['m' + j]?.ok) return j; return -1; };
  const draw = () => { const x = at * (n - 1), i = best(Math.round(x)); if (i < 0) return; if (i !== shown) { shown = i; c.drawImage(f['m' + i], 0, 0); } if (yr) yr.textContent = Math.max(1, Math.round(at * 1000)).toLocaleString('en-US'); };
  const tick = () => { if (!near) { live = false; return; } const w = want(); at += (w - at) * .14; if (Math.abs(w - at) < .0004) at = w; draw(); requestAnimationFrame(tick); };
  const load = async () => { const a = await get(0); if (!a.ok) { box.classList.add('flat'); return; } cv.width = a.naturalWidth; cv.height = a.naturalHeight; at = want(); draw(); stage.append(cv); for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step * 6) await Promise.all([0, 1, 2, 3, 4, 5].map(k => i + k * step).filter(k => k < n).map(get)); };
  let begun = false; new IntersectionObserver(e => { near = e[0].isIntersecting; if (near && !begun) { begun = true; load(); } if (near && !live) { live = true; requestAnimationFrame(tick); } }, { rootMargin: '900px 0px' }).observe(box);
});
// The board plays once each time it comes into view
const board = $('#board');
if (board && !calm.matches) {
  const list = $('ul', board), rows = $$('li', board), card = $('#bcard'), msg = $('#bmsg'), last = msg.textContent, wait = t => new Promise(r => setTimeout(r, t)); let run = 0;
  const flip = f => { const v = rows.filter(r => r.offsetParent), y = v.map(r => r.getBoundingClientRect().top); f(); v.forEach((r, i) => { const d = y[i] - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.75,.2,1)' }); }); };
  const fly = row => { const chip = $('.chip', row), a = chip.getBoundingClientRect(), z = $('.cv', card).getBoundingClientRect(), o = board.getBoundingClientRect(), g = document.createElement('i'); g.className = 'chip fly ' + row.dataset.s; g.style.left = a.left - o.left + 'px'; g.style.top = a.top - o.top + 'px'; board.append(g); const x = z.left + z.width / 2 - a.left - a.width / 2, y = z.top + z.height / 2 - a.top - a.height / 2;
    return g.animate([{ transform: 'none' }, { transform: 'scale(2.2)', offset: .2 }, { transform: `translate(${x * .4}px,${y * .3 - 24}px) scale(2.4) rotate(10deg)`, offset: .55 }, { transform: `translate(${x}px,${y}px) scale(.6)` }], { duration: 560, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished.then(() => g.remove()); };
  const pop = () => card.animate([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], { duration: 220 });
  const play = async () => { const me = ++run, on = () => me === run; rows.forEach(r => { r.className = ''; list.append(r); }); board.classList.add('play'); card.className = 'card'; msg.textContent = 'Watching 14 agents'; let n = 0, top = 0; await wait(350);
    for (const r of rows) { if (!on()) return; if (!r.offsetParent) { n++; continue; } const k = r.dataset.s, p = fly(r).then(() => { if (!on()) return; n++; r.classList.add('done'); if (k === 'ok') msg.textContent = `${n} checked`; });
      if (k === 'ok') { await wait(150); continue; }
      await p; if (!on()) return; card.className = 'card ' + k; pop(); msg.textContent = `${$('b', r).textContent}: ${$('.did', r).textContent.trim().replace(/^./, c => c.toLowerCase())}`; await wait(k === 'no' ? 620 : 380); if (!on()) return;
      if (k === 'no') { flip(() => { const v = $$('li.up', list); r.classList.add('up'); v.length ? v[v.length - 1].after(r) : list.prepend(r); }); await wait(420); } if (!on()) return; card.className = 'card'; }
    await wait(450); if (on()) { pop(); msg.textContent = last; } };
  new IntersectionObserver(e => { if (e[0].isIntersecting) play(); else run++; }, { threshold: .3 }).observe(board);
}
// The goal scene loads when you get close to it
const goal = $('#goal'); if (goal && !calm.matches) { const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); const f = document.createElement('iframe'); f.src = goal.dataset.src; f.title = 'Three agents circle a goal. One drifts off, is stopped and is brought back.'; f.tabIndex = -1; f.setAttribute('sandbox', 'allow-scripts'); f.onload = () => setTimeout(() => goal.classList.add('on'), 1500); goal.append(f); }, { rootMargin: '700px 0px' }); io.observe(goal); }
// Fields
const tabs = $$('[role=tab]'); const pick = i => tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; });
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); } }; });
// Instructions
$$('.say input').forEach(r => { r.onchange = () => { $('#sa').textContent = r.dataset.a; $('#sb').textContent = r.dataset.b; }; });
// The report. The sheet is cut into strips that bend, so it turns like paper.
const book = $('#book');
if (book) {
  const pages = $$('.pg', book), one = matchMedia('(max-width:1000px)'), out = $('#pno'), prev = $('#prev'), next = $('#next'), N = 20; let n = 0, busy = false;
  const L = k => one.matches ? -1 : 2 * k - 1, R = k => one.matches ? k : 2 * k, shift = k => one.matches ? 0 : k === 0 ? -25 : k === 3 ? 25 : 0;
  const put = (a, b) => pages.forEach((p, i) => { p.classList.toggle('on', i === a || i === b); p.inert = i !== a && i !== b; });
  const label = () => { const max = one.matches ? 5 : 3; out.textContent = one.matches ? `Page ${n + 1} of 6` : n === 0 ? 'Cover' : n === 3 ? 'Last page' : `Pages ${n * 2} and ${n * 2 + 1}`; prev.disabled = n === 0; next.disabled = n === max; };
  const show = () => { put(L(n), R(n)); book.style.translate = shift(n) + '%'; label(); };
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * t * (t * (6 * t - 15) + 10);
  const sheet = (front, back) => { const r = pages[R(0)], W = book.clientWidth / (one.matches ? 1 : 2), H = book.clientHeight, w = W / N, el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('aria-hidden', 'true'); el.style.width = W + 'px'; el.style.height = H + 'px'; let at = el; const strips = [];
    for (let i = 0; i < N; i++) { const st = document.createElement('div'); st.className = 'strip3'; st.style.width = w + 'px'; st.style.left = i ? w + 'px' : 0;
      for (const [cls, src, x] of [['fr', front, -i * w], ['ba', back, -(W - (i + 1) * w)]]) { const face = document.createElement('div'); face.className = 'face ' + cls; face.style.width = w + .7 + 'px'; const c = src ? src.cloneNode(true) : document.createElement('div'); c.removeAttribute('id'); c.className = src ? c.className.replace(' on', '') + ' on still' : 'pg on still blank'; c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.left = x + 'px'; const sh = document.createElement('i'); face.append(c, sh); st.append(face); }
      at.append(st); at = st; strips.push(st); } return { el, strips }; };
  const go = d => { const m = n + d, a = Math.min(n, m), b = Math.max(n, m), btn = d > 0 ? next : prev; if (busy || m < 0 || m > (one.matches ? 5 : 3)) return;
    if (calm.matches) { n = m; show(); if (btn.disabled) (d > 0 ? prev : next).focus(); return; }
    busy = true; const { el, strips } = sheet(pages[R(a)], one.matches ? null : pages[L(b)]); put(L(a), R(b)); book.append(el); n = m; label(); const cast = document.createElement('div'); cast.className = 'cast'; book.append(cast);
    const T = one.matches ? 900 : 1350, t0 = performance.now(), s0 = shift(d > 0 ? a : b), s1 = shift(d > 0 ? b : a);
    const step = now => { const q = Math.min(1, (now - t0) / T), t = d > 0 ? q : 1 - q; let last = 0, pl = 0;
      strips.forEach((st, i) => { const u = i / (N - 1), A = -180 * ease(t * 1.42 - .42 * (1 - u) * (1 - .25 * u)); st.style.transform = `rotateY(${A - last}deg)`; last = A; const lit = Math.sin(-A * Math.PI / 180); const g = (a, b, k, d) => `linear-gradient(${d}deg,rgba(23,38,28,${(a * k).toFixed(3)}),rgba(23,38,28,${(b * k).toFixed(3)}))`; st.children[0].lastChild.style.background = g(pl, lit, .42, 90); st.children[1].lastChild.style.background = g(pl, lit, .3, 270); pl = lit; });
      const m2 = Math.sin(Math.PI * ease(t)); cast.style.opacity = m2 * .5; cast.style.setProperty('--c', one.matches ? '0%' : 50 - 50 * Math.cos(Math.PI * (1 - ease(t))) * .5 + '%'); book.style.translate = s0 + (s1 - s0) * ease(q) + '%';
      if (q < 1) requestAnimationFrame(step); else { el.remove(); cast.remove(); show(); busy = false; if (btn.disabled) (d > 0 ? prev : next).focus({ preventScroll: true }); } };
    requestAnimationFrame(step); };
  prev.onclick = () => go(-1); next.onclick = () => go(1); one.addEventListener('change', () => { n = 0; show(); });
  let sx = null; book.addEventListener('pointerdown', e => { sx = e.clientX; }); book.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx, r = book.getBoundingClientRect(); sx = null; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); else if (Math.abs(d) < 6 && !one.matches && !getSelection().toString()) go(e.clientX > r.left + r.width / 2 ? 1 : -1); }); show();
}
// The call form. There's no server: it writes the email for you, and you press send.
const SEND_TO = 'business@getvectrace.com', form = $('#form');
if (form) form.addEventListener('input', e => { const x = $('#' + e.target.id + 'e'); if (x) { x.remove(); e.target.removeAttribute('aria-invalid'); e.target.removeAttribute('aria-describedby'); } });
if (form) form.addEventListener('submit', e => { e.preventDefault(); $$('.err', form).forEach(x => x.remove()); let bad = null;
  for (const [id, ok, why] of [['fn', v => v.trim(), 'Please add your name.'], ['fe', v => /^\S+@\S+\.\S{2,}$/.test(v.trim()), 'Please add an email like name@company.com.']]) { const el = $('#' + id); const good = ok(el.value); el.setAttribute('aria-invalid', !good); if (!good) { const p = document.createElement('span'); p.className = 'err'; p.id = id + 'e'; p.textContent = why; el.setAttribute('aria-describedby', p.id); el.after(p); bad ||= el; } }
  if (bad) { bad.focus(); return; }
  const m = $('#fmsg'); const v = id => $('#' + id).value.trim().toWellFormed(), line = x => x.replace(/[\r\n]+/g, ' ');
  const body = `Name: ${line(v('fn'))}\nEmail: ${line(v('fe'))}\nCompany: ${line(v('fc')) || '-'}\n\nAgents we run:\n${v('fa') || '-'}\n\nWhat worries us:\n${v('fw') || '-'}`;
  m.hidden = false; const ft = $('#ft'); ft.value = body; ft.style.height = ft.scrollHeight + 6 + 'px'; m.focus();
  location.href = `mailto:${SEND_TO}?subject=${encodeURIComponent('Call request from ' + line(v('fn')))}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`; });
const copy = $('#fcopy'); if (copy) copy.onclick = async () => { const t = $('#ft'); let ok = true; try { await navigator.clipboard.writeText(t.value); } catch { t.select(); ok = document.execCommand('copy'); } if (!ok) { copy.textContent = 'Press Ctrl+C or ⌘C'; return; } copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 2000); };
})();
