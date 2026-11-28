(() => {
  const carousel = document.querySelector('.alvorar-carousel');
  if (!carousel) return;
  const slides = Array.from(carousel.querySelectorAll('[data-alvorar-slide]'));
  const position = carousel.querySelector('#alvorar-position');
  let current = 0;

  function move(step) {
    slides[current].hidden = true;
    current = (current + step + slides.length) % slides.length;
    slides[current].hidden = false;
    position.textContent = `${current + 1} / ${slides.length}`;
  }

  carousel.querySelector('#alvorar-prev').addEventListener('click', () => move(-1));
  carousel.querySelector('#alvorar-next').addEventListener('click', () => move(1));
  carousel.querySelector('.alvorar-carousel-controls').hidden = false;
})();
