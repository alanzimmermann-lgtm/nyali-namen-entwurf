/* The hero shows a still photo first. Once the page has loaded, the fire video fades in over it.
   Visitors who prefer less motion or save data keep the photo. */
const video = document.querySelector('.hero video'), pause = document.querySelector('.pause');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
let stopped = false;

if (!calm) {
  const hero = video.parentElement;
  const pick = () => {
    const name = hero.clientWidth / hero.clientHeight < .69 ? 'fire-phone' : 'fire';
    const src = `img/${name}.${video.canPlayType('video/mp4; codecs="avc1.64001f"') ? 'mp4' : 'webm'}?v=2`;
    if (video.getAttribute('src') === src) return;
    video.src = src;
    if (!stopped) video.play().catch(() => {});
  };
  video.addEventListener('playing', () => { video.classList.add('on'); pause.hidden = false; });
  if (document.readyState === 'complete') pick(); else addEventListener('load', pick);
  addEventListener('resize', pick);

  // no work while the fire is out of sight
  new IntersectionObserver(([e]) => {
    if (!video.src || stopped) return;
    e.isIntersecting ? video.play().catch(() => {}) : video.pause();
  }).observe(hero);

  pause.addEventListener('click', () => {
    stopped = !stopped;
    stopped ? video.pause() : video.play().catch(() => {});
    pause.classList.toggle('stopped', stopped);
    pause.setAttribute('aria-label', stopped ? 'Start the fire' : 'Pause the fire');
  });
}
