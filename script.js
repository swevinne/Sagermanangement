const MAIL = 'info@sagermanagement.se';

document.getElementById('ar').textContent = new Date().getFullYear();

// Mobilmeny
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('meny');
function setMenu(open) {
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'Stäng' : 'Meny';
}
btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
});

// Formuläret öppnar ett färdigt mejl i besökarens e-postprogram
function mailLink(form) {
  const d = new FormData(form);
  const from = [d.get('namn'), d.get('foretag')].map(s => s.trim()).filter(Boolean).join(', ');
  const body = `${d.get('meddelande').trim()}\n\n${from}`.replace(/\r?\n/g, '\r\n');
  return `mailto:${MAIL}?subject=${encodeURIComponent('Förfrågan: ' + d.get('amne'))}&body=${encodeURIComponent(body)}`;
}
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  window.location.href = mailLink(e.target);
  document.getElementById('status').textContent =
    `Nu ska ditt e-postprogram öppnas. Händer inget? Mejla oss på ${MAIL}.`;
});

// Den stora rubriken glider i sidled när man scrollar
const band = document.querySelector('.band');
const slide = document.querySelector('.slide');
const still = matchMedia('(prefers-reduced-motion: reduce)');
function moveSlide() {
  if (still.matches) { slide.style.transform = ''; return; }
  const r = band.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / (r.height - innerHeight * 0.4)));
  slide.style.transform = `translateX(${(innerWidth - slide.scrollWidth) * p}px)`;
}
addEventListener('scroll', moveSlide, { passive: true });
addEventListener('resize', moveSlide);
if (document.fonts) document.fonts.ready.then(moveSlide);
moveSlide();
