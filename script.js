for (const button of document.querySelectorAll('[data-carousel]')) {
  button.addEventListener('click', () => {
    const track = document.getElementById(button.dataset.carousel);
    const item = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).gap) || 16;
    const direction = Number(button.dataset.direction);
    const max = track.scrollWidth - track.clientWidth;
    let destination = track.scrollLeft + direction * (item.offsetWidth + gap);
    if (direction === 1 && track.scrollLeft >= max - 5) destination = 0;
    if (direction === -1 && track.scrollLeft <= 5) destination = max;
    track.scrollTo({left:destination,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
}
for (const track of document.querySelectorAll('.carousel')) {
  track.addEventListener('keydown', (event) => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    track.scrollBy({left:direction * 260,behavior:'smooth'});
  });
}
for (const details of document.querySelectorAll('.faq details')) {
  details.addEventListener('toggle', () => {
    if (details.open) for (const other of document.querySelectorAll('.faq details')) if(other !== details) other.open = false;
  });
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => { for (const entry of entries) if(entry.isIntersecting) { entry.target.classList.add('reveal'); observer.unobserve(entry.target); } },{threshold:.12});
  for (const item of document.querySelectorAll('.method-copy h2,.method-copy>p,.collage,.section-title,.offer,.product-scene,.guarantee-box,.faq-inner')) observer.observe(item);
}
