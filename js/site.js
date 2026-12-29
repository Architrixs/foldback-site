// Clips play only while on screen, and not at all for people who asked for less motion.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loops = document.querySelectorAll('video.loop');
if (still) {
  loops.forEach(v => { v.controls = true; });
} else if (loops.length) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) e.target.play().catch(() => { e.target.controls = true; });
    else e.target.pause();
  }), { threshold: 0.35 });
  loops.forEach(v => io.observe(v));
}

// Screenshots open at once on the preview already on the page; the full image is fetched as
// soon as the pointer or focus reaches it, and swapped in when it has loaded.
const box = document.querySelector('.lightbox');
if (box) {
  const shots = [...document.querySelectorAll('.zoom')];
  const big = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  const cache = new Map();
  const fetchFull = b => {
    if (!cache.has(b)) {
      const im = new Image();
      im.src = b.dataset.full;
      cache.set(b, im.decode().then(() => im.src, () => im.src));
    }
    return cache.get(b);
  };
  let current = -1;
  const show = i => {
    current = (i + shots.length) % shots.length;
    const b = shots[current], small = b.querySelector('img');
    big.src = small.currentSrc || small.src;
    big.alt = small.alt;
    cap.textContent = b.closest('li').querySelector('h3').textContent;
    fetchFull(b).then(src => { if (shots[current] === b) big.src = src; });
  };
  shots.forEach((b, i) => {
    b.addEventListener('pointerenter', () => fetchFull(b), { once: true });
    b.addEventListener('focus', () => fetchFull(b), { once: true });
    b.addEventListener('click', () => { show(i); box.showModal(); });
  });
  const wide = matchMedia('(min-width: 681px)');
  box.addEventListener('click', e => {
    if (e.target.closest('.x') || wide.matches) box.close();
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
}
