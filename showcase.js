(() => {
  'use strict';
  const reel = document.querySelector('[data-reel]');
  if (!reel) return;
  const hr = document.documentElement.lang === 'hr';
  const slides = [...reel.querySelectorAll('[data-product]')];
  const choices = [...reel.querySelectorAll('[data-choice]')];
  const controls = reel.querySelector('.reel-controls');
  const pause = controls.querySelector('[data-move="pause"]');
  const screen = reel.querySelector('.reel-window');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let stopped = motion.matches, visible = false, hovering = false, current = 0;
  let timer, touch, swiped = false;
  function schedule() {
    clearTimeout(timer);
    pause.setAttribute('aria-label', stopped
      ? (hr ? 'Pokreni izmjenu' : 'Start rotation')
      : (hr ? 'Pauziraj izmjenu' : 'Pause rotation'));
    pause.dataset.paused = String(stopped);
    if (!stopped && visible && !hovering && !document.hidden && !touch) {
      timer = setTimeout(() => select(current + 1, false), 6500);
    }
  }
  function loadSlide(index) {
    const img=slides[index].querySelector('img[data-src]');
    if(!img)return;
    img.loading='eager';
    img.src=img.dataset.src;
    delete img.dataset.src;
  }
  function select(index, manual = true) {
    screen.classList.add('reel-interacted');
    current = (index + slides.length) % slides.length;
    loadSlide(current);
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      choices[i].setAttribute('aria-pressed', String(i === current));
    });
    if (manual) {
      stopped = true;
      reel.querySelector('.reel-status').textContent = choices[current].textContent + ' · ' + (current+1) + '/' + slides.length;
    }
    schedule();
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === pause) {
      stopped = !stopped;
      schedule();
    } else if (button.dataset.choice !== undefined) select(Number(button.dataset.choice));
    else select(current + (button.dataset.move === 'next' ? 1 : -1));
  });
  reel.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
    choices[current].focus({preventScroll:true});
  });
  reel.addEventListener('focusin', event => {
    if (event.target !== pause || event.target.matches(':focus-visible')) {
      stopped = true;
      schedule();
    }
  });
  reel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {hovering = true; schedule();}
  });
  reel.addEventListener('pointerleave', () => {hovering = false; schedule();});
  screen.addEventListener('touchstart', event => {
    swiped = false;
    touch = event.touches.length === 1 ? event.touches[0] : null;
    schedule();
  }, {passive:true});
  screen.addEventListener('touchend', event => {
    const start = touch;
    touch = null;
    schedule();
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.5) {
      swiped = true;
      select(current + (dx < 0 ? 1 : -1));
    }
  }, {passive:true});
  screen.addEventListener('touchcancel', () => {touch = null; schedule();});
  screen.addEventListener('click', event => {
    if (swiped && event.detail) event.preventDefault();
    swiped = false;
  }, true);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {stopped = true; schedule();});
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    schedule();
  }, {threshold:[0,.35]}).observe(reel);
  controls.hidden = false;
  new IntersectionObserver(([entry]) => {
    controls.classList.toggle("near-chat", entry.isIntersecting);
  }, {threshold:0}).observe(controls);
  schedule();
})();
