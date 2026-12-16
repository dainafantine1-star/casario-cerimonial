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
    const step = track.firstElementChild.offsetWidth + (parseFloat(getComputedStyle(track).gap) || 16);
    track.scrollBy({left:direction * step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
}
for (const details of document.querySelectorAll('.faq details')) {
  details.addEventListener('toggle', () => {
    if (details.open) for (const other of document.querySelectorAll('.faq details')) if(other !== details) other.open = false;
  });
}
