const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = n => Math.min(1, Math.max(0, n));

/* Chargement */
const loader = $('#loader');
const hero = $('.hero');
function start() {
  loader.classList.add('done');
  document.body.classList.remove('loading');
  hero.classList.add('ready');
}
if (calm) start();
else {
  document.body.classList.add('loading');
  const t0 = performance.now();
  const timer = setInterval(() => {
    const p = clamp((performance.now() - t0) / 1300);
    $('#count').textContent = Math.round(p * 100);
    if (p === 1) { clearInterval(timer); setTimeout(start, 150); }
  }, 30);
}

/* Langue */
let lang = 'fr';
const french = new Map($$('[data-en]').map(el => [el, el.textContent]));
const text = {
  fr: { copied: 'Adresse copiée', copy: 'Cliquer pour copier', noCopy: 'Copie impossible, sélectionnez l’adresse', fields: 'Remplissez le nom, un e-mail valide et le message.', sending: 'Envoi en cours…', sent: 'Message envoyé. Vous allez recevoir une confirmation par e-mail.', fail: 'L’envoi n’a pas fonctionné. Écrivez directement à dinarsalwa.20@gmail.com.', close: 'Fermer', hints: ['Votre nom', 'nom@exemple.com', 'Votre offre ou votre question'] },
  en: { copied: 'Address copied', copy: 'Click to copy', noCopy: 'Could not copy, please select the address', fields: 'Fill in your name, a valid email and your message.', sending: 'Sending…', sent: 'Message sent. You will receive a confirmation by email.', fail: 'The message could not be sent. Please write to dinarsalwa.20@gmail.com.', close: 'Close', hints: ['Your name', 'name@example.com', 'Your offer or question'] },
};

function splitTitles() {
  $$('.split').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...words.flatMap((w, i) => {
      const box = document.createElement('span');
      const inner = document.createElement('span');
      box.className = 'w';
      inner.textContent = w;
      inner.style.setProperty('--i', i);
      box.append(inner);
      return i ? [' ', box] : [box];
    }));
  });
  const st = $('#statement');
  let hot = false;
  st.replaceChildren(...st.textContent.trim().split(/\s+/).flatMap((w, i) => {
    const span = document.createElement('span');
    if (w.startsWith('*')) hot = true;
    span.className = hot ? 'w hot' : 'w';
    span.textContent = w.replaceAll('*', '');
    if (w.endsWith('*')) hot = false;
    return i ? [' ', span] : [span];
  }));
}
splitTitles();

$('#lang').addEventListener('click', e => {
  lang = lang === 'fr' ? 'en' : 'fr';
  root.lang = lang;
  french.forEach((fr, el) => { el.textContent = lang === 'en' ? el.dataset.en : fr; });
  e.currentTarget.textContent = lang === 'fr' ? 'EN' : 'FR';
  e.currentTarget.setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer en français');
  $('#status').textContent = '';
  $$('[placeholder]').forEach((el, i) => { el.placeholder = text[lang].hints[i]; });
  splitTitles();
  update();
});

/* Thème */
$('#theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.theme = next; } catch {}
});

/* Menu */
const menu = $('#menu');
const burger = $('.burger');
function openMenu(open) {
  menu.classList.toggle('show', open);
  burger.setAttribute('aria-expanded', open);
  burger.textContent = open ? text[lang].close : 'Menu';
}
burger.addEventListener('click', () => openMenu(!menu.classList.contains('show')));
menu.addEventListener('click', () => openMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });

/* Bandeaux sans fin */
$$('.marquee ul').forEach(ul => {
  for (let i = 0; i < 2; i++) {
    const copy = ul.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    ul.after(copy);
  }
});

/* Révélations */
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  reveal.unobserve(e.target);
  const num = e.target.querySelector('[data-count]');
  if (num && !calm) countUp(num);
}), { threshold: 0.35 });
$$('.split, .months, .num, .card').forEach(el => reveal.observe(el));

function countUp(el) {
  const max = +el.dataset.count;
  const t0 = performance.now();
  (function tick(now) {
    const p = clamp((now - t0) / 1200);
    el.textContent = Math.round(max * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

/* Défilement */
const cards = $$('.card');
const steps = $$('#steps li');
const ticks = $$('#ticks i');
const rule = $('#rule');
const links = [...menu.querySelectorAll('a')];
const sections = links.map(a => $(a.hash)).sort((a, b) => a.offsetTop - b.offsetTop);

function update() {
  const vh = innerHeight;
  const y = scrollY;
  $('#progress').style.transform = `scaleX(${clamp(y / (root.scrollHeight - vh))})`;
  $('#top').classList.toggle('on', y > vh * 0.8);
  if (!calm && y < vh) $('#avatar').style.setProperty('--shift', `${y * 0.12}px`);

  const words = $$('#statement .w');
  const box = $('#statement').getBoundingClientRect();
  const p = calm ? 1 : clamp((vh * 0.85 - box.top) / (vh * 0.45 + box.height * 0.6));
  words.forEach((w, i) => w.style.setProperty('--o', 0.15 + 0.85 * clamp(p * (words.length + 2) - i)));

  cards.forEach(c => c.style.setProperty('--top', `${Math.min(104, vh - c.offsetHeight - 16)}px`));
  if (!calm) cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const top = c.offsetTop;
    const covered = clamp(1 - (next.offsetTop - top) / (c.offsetHeight + 48));
    c.style.setProperty('--s', 1 - covered * 0.06);
    c.style.setProperty('--d', covered * 0.65);
  });

  const m = $('#methode').getBoundingClientRect();
  const along = clamp(-m.top / (m.height - vh));
  const current = Math.min(4, Math.floor(along * 5));
  rule.style.setProperty('--p', calm ? 1 : along);
  steps.forEach((s, i) => { s.classList.toggle('on', i === current); s.classList.toggle('past', i < current); });
  ticks.forEach((t, i) => t.classList.toggle('on', i === current));

  const line = $('#timeline');
  const r = line.getBoundingClientRect();
  const done = clamp((vh * 0.7 - r.top) / r.height);
  line.style.setProperty('--p', done);
  [...line.children].forEach(li => li.classList.toggle('on', li.offsetTop <= done * r.height));

  const here = sections.filter(s => s.getBoundingClientRect().top < vh * 0.4).pop();
  links.forEach(a => a.classList.toggle('on', a.hash === `#${here?.id}`));
}
let queued = false;
function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; update(); });
}
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
update();

/* Heure */
const time = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Casablanca', hour: '2-digit', minute: '2-digit', second: '2-digit' });
function tickClock() { $('#clock').textContent = time.format(new Date()); }
tickClock();
setInterval(tickClock, 1000);

/* Agrandir un document */
const zoom = $('#zoom');
$$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
  const img = b.querySelector('img') || document.getElementById(b.dataset.zoom);
  zoom.querySelector('img').src = img.src;
  zoom.querySelector('img').alt = img.alt;
  zoom.showModal();
}));
zoom.addEventListener('click', e => { if (e.target.tagName !== 'IMG') zoom.close(); });

/* Contact */
$('#copy').addEventListener('click', async () => {
  const note = $('#copied');
  try {
    await navigator.clipboard.writeText('dinarsalwa.20@gmail.com');
    note.textContent = text[lang].copied;
  } catch { note.textContent = text[lang].noCopy; }
  setTimeout(() => { note.textContent = text[lang].copy; }, 2500);
});

const form = $('#form');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const status = $('#status');
  if (!form.checkValidity()) {
    status.textContent = text[lang].fields;
    form.querySelector(':invalid').focus();
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = text[lang].sending;
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang }),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = text[lang].sent;
  } catch { status.textContent = text[lang].fail; }
  button.disabled = false;
});
