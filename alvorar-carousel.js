(() => {
  function setupCarousel(name) {
    const carousel = document.querySelector(`.${name}-carousel`);
    if (!carousel) return;
    const slides = Array.from(carousel.querySelectorAll(`[data-${name}-slide]`));
    const position = carousel.querySelector(`#${name}-position`);
    let current = 0;

    function move(step) {
      slides[current].hidden = true;
      current = (current + step + slides.length) % slides.length;
      slides[current].hidden = false;
      position.textContent = `${current + 1} / ${slides.length}`;
    }

    carousel.querySelector(`#${name}-prev`).addEventListener('click', () => move(-1));
    carousel.querySelector(`#${name}-next`).addEventListener('click', () => move(1));
    carousel.querySelector('.alvorar-carousel-controls').hidden = false;
  }

  setupCarousel('alvorar');
  setupCarousel('packaging');
})();
