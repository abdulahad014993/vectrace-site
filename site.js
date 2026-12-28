(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// Menu shrinks once you scroll
const top = $('.top'), bar = () => top.classList.toggle('on', scrollY > 40); addEventListener('scroll', bar, { passive: true }); bar();
const menu = $('.menu'); document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; }); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });
// Pinned pictures that move as you scroll. Each one is a set of rendered frames.
const pad = i => String(i).padStart(2, '0');
$$('[data-seq]').forEach(box => {
  if (calm.matches || navigator.connection?.saveData) return;
  const n = +box.dataset.n, dir = `img/${box.dataset.seq}/`, stage = $('.sun,.dv', box), cv = document.createElement('canvas'), c = cv.getContext('2d'), f = [], yr = $('.yr', box); let at = 0, live = false, near = false, shown = -1;
  cv.setAttribute('aria-hidden', 'true');
  const want = () => { const r = box.getBoundingClientRect(), d = r.height - innerHeight; return d > 0 ? Math.min(1, Math.max(0, -r.top / d)) : 0; };
  const get = i => f[i] ||= new Promise(ok => { const m = new Image; m.onload = () => { m.ok = true; ok(m); }; m.onerror = () => ok(m); m.src = `${dir}${pad(i)}.webp`; f['m' + i] = m; });
  const best = i => { for (let k = 0; k < n; k++) for (const j of [i - k, i + k]) if (f['m' + j]?.ok) return j; return -1; };
  const draw = () => { const x = at * (n - 1), i = best(Math.round(x)); if (i < 0) return; if (i !== shown) { shown = i; c.drawImage(f['m' + i], 0, 0); } if (yr) yr.textContent = Math.max(1, Math.round(at * 1000)).toLocaleString('en-US'); };
  const tick = () => { if (!near) { live = false; return; } const w = want(); at += (w - at) * .14; if (Math.abs(w - at) < .0004) at = w; draw(); requestAnimationFrame(tick); };
  const load = async () => { box.classList.add('go'); const a = await get(0); if (!a.ok) { box.classList.remove('go'); return; } cv.width = a.naturalWidth; cv.height = a.naturalHeight; at = want(); draw(); stage.append(cv); for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step * 6) await Promise.all([0, 1, 2, 3, 4, 5].map(k => i + k * step).filter(k => k < n).map(get)); };
  let begun = false; new IntersectionObserver(e => { near = e[0].isIntersecting; if (near && !begun) { begun = true; load(); } if (near && !live) { live = true; requestAnimationFrame(tick); } }, { rootMargin: '900px 0px' }).observe(box);
});
// The board plays once each time it comes into view
const board = $('#board');
if (board && !calm.matches) {
  const rows = $$('li', board), card = $('#bcard'), msg = $('#bmsg'), last = msg.textContent, order = [0, 2, 3, 4, 5, 1]; let run = 0;
  const wait = t => new Promise(r => setTimeout(r, t));
  const fly = async (row, bad) => { const chip = $('.chip', row), a = chip.getBoundingClientRect(), z = $('.cv', card).getBoundingClientRect(), o = board.getBoundingClientRect(), g = document.createElement('i'); g.className = 'chip fly' + (bad ? ' bad' : ''); g.style.left = a.left - o.left + 'px'; g.style.top = a.top - o.top + 'px'; board.append(g); const dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2;
    await g.animate([{ transform: 'none', offset: 0 }, { transform: 'scale(2.1)', offset: .22 }, { transform: `translate(${dx * .35}px,${dy * .45}px) scale(2.3) rotate(8deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.7)`, offset: 1 }], { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)' }).finished; g.remove(); };
  const list = $('ul', board), home = rows[1].nextElementSibling;
  const lift = (el, before) => { const y = rows.map(r => r.getBoundingClientRect().top); list.insertBefore(el, before); rows.forEach((r, i) => { const d = y[i] - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.7,.2,1)' }); }); };
  const pop = () => card.animate([{ scale: 1 }, { scale: 1.035 }, { scale: 1 }], { duration: 280 });
  const play = async () => { const me = ++run, on = () => me === run; if (rows[1].nextElementSibling !== home) list.insertBefore(rows[1], home); board.classList.add('play'); card.classList.remove('bad'); rows.forEach(r => r.classList.remove('done')); msg.textContent = 'Checking what each agent just did'; let k = 0, p; await wait(700);
    for (const i of order.slice(0, 5)) { if (!on()) return; p = fly(rows[i]).then(() => { if (!on()) return; rows[i].classList.add('done'); pop(); msg.textContent = `Checked ${++k} of 6. In line.`; }); await wait(420); }
    await p; await wait(500); if (!on()) return; await fly(rows[1], true); if (!on()) return; card.classList.add('bad'); pop(); msg.textContent = 'The invoice agent wants to send a payment. No manager has said yes.'; await wait(2300);
    if (!on()) return; rows[1].classList.add('done'); await wait(550); if (!on()) return; lift(rows[1], list.firstElementChild); await wait(500); if (!on()) return; card.classList.remove('bad'); pop(); msg.textContent = last; };
  new IntersectionObserver(e => { if (e[0].isIntersecting) play(); else { run++; } }, { threshold: .45 }).observe(board);
}
// The goal scene loads when you get close to it
const goal = $('#goal'); if (goal && !calm.matches) { const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); const f = document.createElement('iframe'); f.src = goal.dataset.src; f.title = 'Three agents circle a goal. One drifts off, is stopped and is brought back.'; f.tabIndex = -1; f.onload = () => setTimeout(() => goal.classList.add('on'), 1500); goal.append(f); }, { rootMargin: '700px 0px' }); io.observe(goal); }
// Fields
const tabs = $$('[role=tab]'); const pick = i => tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; });
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); } }; });
// Instructions
$$('.say input').forEach(r => { r.onchange = () => { $('#sa').textContent = r.dataset.a; $('#sb').textContent = r.dataset.b; }; });
// The report. Wide screens turn leaves, phones show one page at a time.
const book = $('#book');
if (book) {
  const leaves = $$('.leaf', book), pages = $$('.pg', book), one = matchMedia('(max-width:1000px)'), out = $('#pno'), prev = $('#prev'), next = $('#next'); let n = 0;
  const show = () => { const max = one.matches ? 5 : 3; n = Math.min(n, max);
    leaves.forEach((l, i) => { const t = !one.matches && i < n; l.classList.toggle('t', t); l.style.zIndex = t ? i + 1 : 10 - i; });
    pages.forEach((p, i) => { const on = one.matches ? i === n : i === n * 2 || i === n * 2 - 1; p.classList.toggle('on', on); p.inert = !on; });
    book.style.transform = one.matches ? '' : `translateX(${n === 0 ? -25 : n === 3 ? 25 : 0}%)`;
    out.textContent = one.matches ? `Page ${n + 1} of 6` : n === 0 ? 'Cover' : n === 3 ? 'Last page' : `Pages ${n * 2} and ${n * 2 + 1}`; prev.disabled = n === 0; next.disabled = n === max; };
  book.style.transition = 'transform 1s cubic-bezier(.45,.05,.2,1)';
  const go = d => { const b = d > 0 ? next : prev; n += d; show(); if (b.disabled) (d > 0 ? prev : next).focus(); }; prev.onclick = () => go(-1); next.onclick = () => go(1); one.addEventListener('change', () => { n = 0; show(); });
  let sx = null; book.addEventListener('pointerdown', e => { sx = e.clientX; }); book.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) { if (d < 0 && !next.disabled) go(1); if (d > 0 && !prev.disabled) go(-1); } }); show();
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
