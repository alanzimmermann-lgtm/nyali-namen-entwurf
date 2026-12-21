const head = document.querySelector('.head'), toggle = document.querySelector('.toggle');
const solid = () => head.classList.toggle('solid', scrollY > 60);
addEventListener('scroll', solid, {passive: true}); solid();

const menu = open => {
  head.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => menu(!head.classList.contains('open')));
head.querySelector('nav').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { menu(false); toggle.focus(); } });
matchMedia('(min-width:961px)').addEventListener('change', () => menu(false));

const form = document.querySelector('form');
form.addEventListener('submit', e => {
  e.preventDefault();
  form.querySelector('output').textContent = 'This is a design draft, so nothing was sent. On the live site your request would reach the restaurant now.';
});
