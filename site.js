(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// Menu shrinks once you scroll
const top = $('.top'), bar = () => top.classList.toggle('on', scrollY > 40); addEventListener('scroll', bar, { passive: true }); bar();
const menu = $('.menu'); document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; }); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });
// The sun: 24 rendered frames. It drifts by itself and follows the pointer.
const sun = $('#sun'), btn = $('#motion'); let paused = calm.matches;
if (sun) {
  const N = 24, f = [], cv = document.createElement('canvas'), c = cv.getContext('2d'); let at = .2, want = null, last = 0, t0 = 0, seen = true, ready = false;
  cv.width = 1920; cv.height = 640; cv.setAttribute('aria-hidden', 'true');
  const draw = () => { const x = at * (N - 1), i = Math.floor(x), k = x - i; c.globalAlpha = 1; c.drawImage(f[i], 0, 0); if (k > .01 && f[i + 1]) { c.globalAlpha = k; c.drawImage(f[i + 1], 0, 0); } };
  const tick = t => { const dt = Math.min(60, t - last); last = t; if (ready && seen && !paused && !document.hidden) { if (want === null) { t0 += dt; at += ((1 - Math.cos(t0 / 16000 * Math.PI + .93)) / 2 - at) * .02; } else at += (want - at) * .05; draw(); } requestAnimationFrame(tick); };
  const load = async () => { try { for (let i = 0; i < N; i += 6) await Promise.all([...Array(Math.min(6, N - i))].map((_, j) => { const m = new Image; m.src = `img/sun/${String(i + j).padStart(2, '0')}.webp`; f[i + j] = m; return m.decode(); })); ready = true; draw(); sun.append(cv); requestAnimationFrame(tick); } catch { /* the still picture stays */ } };
  if (!calm.matches && !navigator.connection?.saveData) { if (document.readyState === 'complete') load(); else addEventListener('load', load); }
  const hero = $('.hero'); hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') want = 1 - e.clientX / innerWidth; }); hero.addEventListener('pointerleave', () => { want = null; });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(sun);
}
if (btn) { const set = () => { btn.setAttribute('aria-pressed', paused); btn.textContent = paused ? 'Play motion' : 'Pause motion'; document.body.classList.toggle('still', paused); }; if (calm.matches) btn.hidden = true; else btn.onclick = () => { paused = !paused; set(); }; }
// Fields
const tabs = $$('[role=tab]'); const pick = i => tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; });
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); } }; });
// Before and after
const cmp = $('#cmp'); if (cmp) $('input', cmp).oninput = e => cmp.style.setProperty('--x', e.target.value + '%');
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
