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
  const n = +box.dataset.n, st = +(box.dataset.step || 1), wd = +(box.dataset.w || 2), sec = +box.dataset.s, dir = `img/${box.dataset.seq}/`, stage = $('.sun,.dv', box), cv = document.createElement('canvas'), c = cv.getContext('2d'), f = [], im = [], yr = $('.yr', box); let at = 0, end = 0, live = false, near = false, shown = -1, last = 0, y0 = scrollY, quiet = 0;
  cv.setAttribute('aria-hidden', 'true');
  const get = i => f[i] ||= new Promise(ok => { const m = new Image; m.onload = () => { m.ok = true; ok(m); }; m.onerror = () => ok(m); m.src = `${dir}${String(i * st).padStart(wd, '0')}.webp`; im[i] = m; });
  const best = i => { for (let k = 0; k < n; k++) for (const j of [i - k, i + k]) if (im[j]?.ok) return j; return -1; };
  const draw = () => { const i = best(Math.round(at * (n - 1))); if (i >= 0 && i !== shown) { shown = i; c.drawImage(im[i], 0, 0); } if (yr) yr.textContent = Math.max(1, Math.round(at * 1000)).toLocaleString('en-US'); };
  // Two resting points only: any scroll down plays it to the end, any scroll up plays it back to the start
  const tick = t => { const d = Math.min(.05, (t - last) / 1000); last = t; at = end ? Math.min(1, at + d / sec) : Math.max(0, at - d / sec * 1.6); draw(); if (at !== end && near) requestAnimationFrame(tick); else { live = false; quiet = t; } };
  const go = () => { if (at !== end && !live && near) { live = true; last = performance.now(); requestAnimationFrame(tick); } };
  const see = () => { const r = box.getBoundingClientRect(), up = scrollY < y0 - 1, down = scrollY > y0 + 1; y0 = scrollY; const stuck = r.top <= innerHeight * .35; if (r.top > innerHeight * .6) end = 0; else if (down && stuck) end = 1; else if (up && r.bottom > innerHeight * 1.02) end = 0; go(); };
  // The opening holds the page still until the rope is tied, then lets go
  const hero = box === $('[data-seq]'), ready = () => im.filter(m => m?.ok).length >= n / 4; let ty = 0, seenWheel = 0;
  const hold = (e, dir) => { const top = scrollY < 5; if (e.ctrlKey || e.metaKey) return; const now = performance.now();
    if (top && dir > 0 && at < 1) { if (!ready()) return; e.preventDefault(); end = 1; go(); seenWheel = now; return; }
    if (top && dir < 0 && at > 0 && !live) { end = 0; go(); return; }
    // swallow what is left of the same flick, so the page doesn't jump the moment it is let go
    if (top && dir > 0 && e.type === 'wheel' && now - seenWheel < 140 && now - quiet < 900) { e.preventDefault(); seenWheel = now; } };
  const wheel = e => hold(e, Math.sign(e.deltaY)), ts = e => { ty = e.touches[0].clientY; }, tm = e => { if (e.cancelable && e.touches.length === 1) hold(e, Math.sign(ty - e.touches[0].clientY)); };
  const key = e => { if (e.target.closest('input,textarea,select,summary,[role=tab]') || (e.key === ' ' && e.target.closest('a,button'))) return; const d = { ArrowDown: 1, PageDown: 1, End: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1, Home: -1 }[e.key]; if (d) hold(e, d); };
  let on = false; const arm = () => { const w = scrollY < innerHeight; if (w === on) return; on = w; const f = w ? addEventListener : removeEventListener; f('wheel', wheel, { passive: false }); f('touchstart', ts, { passive: true }); f('touchmove', tm, { passive: false }); f('keydown', key); };
  const top = () => { const up = scrollY < y0; y0 = scrollY; arm(); if (scrollY < 2 && up) end = 0; else if (scrollY > 5) end = 1; go(); };
  const load = async () => { const a = await get(0); if (!a.ok) { box.classList.add('flat'); return; } cv.width = a.naturalWidth; cv.height = a.naturalHeight; if (box.getBoundingClientRect().bottom < innerHeight) at = end = 1; draw(); stage.append(cv); if (hero) { if (scrollY > 5) at = end = 1; draw(); arm(); addEventListener('scroll', top, { passive: true }); } else { addEventListener('scroll', see, { passive: true }); see(); } for (const s of [8, 4, 2, 1]) for (let i = 0; i < n; i += s * 8) await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(k => i + k * s).filter(k => k < n).map(get)); };
  let begun = false; new IntersectionObserver(e => { near = e[0].isIntersecting; if (near && !begun) { begun = true; load(); } if (near) go(); }, { rootMargin: '900px 0px' }).observe(box);
});
// Pick a field: its case and its agents change together
const tabs = $$('[role=tab]'), board = $('#board'); let replay = () => {};
const pick = i => { tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; $('#b' + j).hidden = !on; }); replay(); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); } }; });
// The agents work while the table is on screen
if (board && !calm.matches) {
  const card = $('#bcard'), slot = $('#bface'), name = $('#bname'), msg = $('#bmsg'), logo = [...slot.childNodes], wait = t => new Promise(r => setTimeout(r, t)); let run = 0, seen = false;
  const show = (r, k, m) => { slot.replaceChildren(...(r ? [$('.av', r).cloneNode(true)] : logo.map(n => n.cloneNode(true)))); const n = r && $('.who2>span:last-child', r); name.textContent = r ? `${n.firstChild.textContent}, ${n.lastChild.textContent.toLowerCase()}` : 'Vectrace'; msg.textContent = m; card.className = 'card ' + k; card.animate([{ transform: 'translateY(14px) scale(.96)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1.25)' }); };
  const hold = []; let busy = false; const say = (r, k, m) => { if (k === 'ok') { if (!busy) show(r, k, m); return; } hold.push([r, k, m]); if (busy) return; busy = true; const me = run; (async () => { while (hold.length) { if (me !== run) { hold.length = 0; break; } show(...hold[0]); await wait(1500); hold.shift(); } busy = false; })(); };
  const play = async () => { hold.length = 0; busy = false; const me = ++run, on = () => me === run && seen, list = $('ul:not([hidden])', board), rows = $$('li', list).sort((a, b) => a.dataset.k - b.dataset.k);
    while (on()) {
      rows.forEach(r => { r.className = ''; list.append(r); $('em', r).textContent = 'Queued'; }); board.classList.add('play'); show(null, '', 'Watching 8 agents'); await wait(350);
      const top = () => $$('li.up', list);
      const one = async (r, i) => { await wait(i * 190); if (!on()) return; r.classList.add('busy'); $('em', r).textContent = 'Working'; await wait(520 + (i * 137) % 420); if (!on()) return; const k = r.dataset.s, t = $('.did', r).textContent;
        r.classList.add('done'); $('em', r).textContent = { ok: 'Done', fl: 'Flagged', no: 'Stopped' }[k]; $('em', r).animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 220 }); say(r, k, k === 'ok' ? t : `${k === 'no' ? 'Stopped' : 'Flagged'}: ${t.toLowerCase()}`);
        if (k === 'no') { const y = rows.map(x => x.getBoundingClientRect().top), v = top(); r.classList.add('up'); v.length ? v[v.length - 1].after(r) : list.prepend(r); rows.forEach((x, n) => { const d = y[n] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,.75,.2,1)' }); }); } };
      await Promise.all(rows.map(one)); if (!on()) return; while (hold.length) await wait(200); await wait(600); if (!on()) return; show(null, '', '8 agents checked, 2 stopped'); await wait(3200);
    } };
  replay = play;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) play(); }, { threshold: .3 }).observe(board);
}
// The waitlist: sends one email address, and can't read anything back
const wl = $('.wl'); if (wl) wl.addEventListener('submit', async e => { e.preventDefault(); const i = $('input', wl), b = $('button', wl), m = $('.wlm', wl), v = i.value.trim(); i.removeAttribute('aria-invalid');
  if (!/^\S+@\S+\.\S{2,}$/.test(v)) { i.setAttribute('aria-invalid', 'true'); m.textContent = 'Please add an email like name@company.com.'; i.focus(); return; }
  b.disabled = true; m.textContent = 'Adding you…';
  try { const r = await fetch(wl.dataset.url + '/rest/v1/rpc/join_waitlist', { method: 'POST', headers: { apikey: wl.dataset.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_email: v }), signal: AbortSignal.timeout(12000) }); if (!r.ok) throw 0; m.textContent = 'You’re on the list. Thank you.'; i.value = ''; } catch { m.textContent = 'That didn’t go through. Try again, or write to business@getvectrace.com.'; } b.disabled = false; });
// Search articles by title
const q = $('#q'); if (q) { q.parentElement.hidden = false; const all = $$('.cardsa>li'); q.oninput = () => { const w = q.value.trim().toLowerCase(); let n = 0; all.forEach(l => { l.hidden = !l.textContent.toLowerCase().includes(w); n += !l.hidden; }); $$('.grp').forEach(g => g.hidden = !$('li:not([hidden])', g)); $('#none').textContent = n ? '' : 'Nothing matches that. Try one word, like “court” or “hospital”.'; }; }
// The robots are a video, so they play in every browser
const goal = $('#goal'), vid = goal && $('video', goal);
if (vid && !calm.matches) {
  const cap = $('.cap', goal), go = () => vid.play().catch(() => { for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, () => vid.play().catch(() => {}), { once: true, passive: true }); });
  vid.muted = true; vid.addEventListener('playing', () => goal.classList.add('on'));
  const line = () => { const t = (vid.currentTime + 56 / 30) % (283 / 30) + .15, m = t < 3.5 ? 'Three agents, one goal.' : t < 4.8 ? 'One leaves the line.' : t < 7.05 ? 'Stopped and logged.' : 'Back in line.'; if (cap.textContent !== m) { cap.textContent = m; cap.classList.toggle('off', t >= 3.5 && t < 7.05); } };
  vid.addEventListener('timeupdate', line);
  new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!vid.src) { vid.src = matchMedia('(max-width:760px)').matches ? 'img/robots-phone.mp4' : 'img/robots.mp4'; vid.preload = 'auto'; vid.load(); } go(); } else if (vid.src) vid.pause(); }, { rootMargin: '500px 0px' }).observe(goal);
} else if (goal) { const c = $('.cap', goal); c.textContent = 'Stopped and logged.'; c.classList.add('off'); }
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
