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
// Pick a field: its case and its agents change together
const tabs = $$('[role=tab]'), board = $('#board'); let replay = () => {};
const pick = i => { tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; $('#b' + j).hidden = !on; }); replay(); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); } }; });
// The agents work while the table is on screen
if (board && !calm.matches) {
  const card = $('#bcard'), slot = $('#bface'), name = $('#bname'), msg = $('#bmsg'), logo = [...slot.childNodes], wait = t => new Promise(r => setTimeout(r, t)); let run = 0, seen = false;
  const show = (r, k, m) => { slot.replaceChildren(...(r ? [$('.av', r).cloneNode(true)] : logo.map(n => n.cloneNode(true)))); const n = r && $('.who2>span:last-child', r); name.textContent = r ? `${n.firstChild.textContent}, ${n.lastChild.textContent.toLowerCase()}` : 'Vectrace'; msg.textContent = m; card.className = 'card ' + k; card.animate([{ transform: 'translateY(14px) scale(.96)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1.25)' }); };
  const play = async () => { const me = ++run, on = () => me === run && seen, list = $('ul:not([hidden])', board), rows = $$('li', list).sort((a, b) => a.dataset.k - b.dataset.k);
    while (on()) {
      rows.forEach(r => { r.className = ''; list.append(r); $('em', r).textContent = 'Queued'; }); board.classList.add('play'); show(null, '', 'Watching 8 agents'); await wait(350);
      const top = () => $$('li.up', list);
      const one = async (r, i) => { await wait(i * 190); if (!on()) return; r.classList.add('busy'); $('em', r).textContent = 'Working'; await wait(520 + (i * 137) % 420); if (!on()) return; const k = r.dataset.s, t = $('.did', r).textContent;
        r.classList.add('done'); $('em', r).textContent = { ok: 'Done', fl: 'Flagged', no: 'Stopped' }[k]; $('em', r).animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 220 }); show(r, k, k === 'ok' ? t : `${k === 'no' ? 'Stopped' : 'Flagged'}: ${t.toLowerCase()}`);
        if (k === 'no') { const y = rows.map(x => x.getBoundingClientRect().top), v = top(); r.classList.add('up'); v.length ? v[v.length - 1].after(r) : list.prepend(r); rows.forEach((x, n) => { const d = y[n] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,.75,.2,1)' }); }); } };
      await Promise.all(rows.map(one)); if (!on()) return; await wait(900); if (!on()) return; show(null, '', '8 agents checked, 2 stopped'); await wait(3200);
    } };
  replay = play;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) play(); }, { threshold: .3 }).observe(board);
}
// Search articles by title
const q = $('#q'); if (q) { q.parentElement.hidden = false; const all = $$('.cardsa>li'); q.oninput = () => { const w = q.value.trim().toLowerCase(); let n = 0; all.forEach(l => { l.hidden = !$('h3', l).textContent.toLowerCase().includes(w); n += !l.hidden; }); $('#none').textContent = n ? '' : 'No article has that in its title. Try one word, like “court” or “hospital”.'; }; }
// The robots load when you get close, and only replace the picture once they are drawing
const goal = $('#goal'); if (goal && !calm.matches) { const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); const f = document.createElement('iframe'); f.src = goal.dataset.src; f.title = 'Three robots spiral around a goal as it flies forward. One leaves the line and is stopped.'; f.tabIndex = -1; f.setAttribute('sandbox', 'allow-scripts'); addEventListener('message', m => { if (m.source === f.contentWindow && m.data === 'drawn') goal.classList.add('on'); }); goal.append(f); }, { rootMargin: '900px 0px' }); io.observe(goal); }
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
