(function () {
  var figures = Array.prototype.slice.call(document.querySelectorAll('.screens figure'));
  if (!figures.length) return;

  var probe = document.createElement('dialog');
  if (typeof probe.showModal !== 'function') return;

  var fr = (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  var copy = fr ? {
    enlarge: 'Agrandir la capture',
    close: 'Fermer',
    prev: 'Capture précédente',
    next: 'Capture suivante'
  } : {
    enlarge: 'Enlarge screenshot',
    close: 'Close',
    prev: 'Previous screenshot',
    next: 'Next screenshot'
  };

  var shots = [];
  figures.forEach(function (figure) {
    var img = figure.querySelector('img');
    if (!img) return;
    var caption = figure.querySelector('figcaption');
    var label = caption ? caption.textContent.trim() : (img.alt || '');
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'shot-open';
    button.setAttribute('aria-label', copy.enlarge + (fr ? ' : ' : ': ') + label);
    img.parentNode.insertBefore(button, img);
    button.appendChild(img);
    shots.push({
      button: button,
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || label,
      width: img.getAttribute('width'),
      height: img.getAttribute('height'),
      label: label
    });
  });
  if (!shots.length) return;

  var dialog = document.createElement('dialog');
  dialog.className = 'shot-dialog';
  dialog.setAttribute('aria-labelledby', 'shot-caption');
  dialog.innerHTML = '<div class="shot-panel">' +
    '<div class="shot-bar">' +
      '<p class="shot-caption" id="shot-caption" aria-live="polite"></p>' +
      '<div class="shot-actions">' +
        '<span class="shot-count" aria-hidden="true"></span>' +
        '<button type="button" class="shot-nav" data-shot-prev></button>' +
        '<button type="button" class="shot-nav" data-shot-next></button>' +
        '<button type="button" class="shot-close" data-shot-close></button>' +
      '</div>' +
    '</div>' +
    '<div class="shot-frame"><img alt="" decoding="async"></div>' +
  '</div>';
  document.body.appendChild(dialog);

  var caption = dialog.querySelector('.shot-caption');
  var count = dialog.querySelector('.shot-count');
  var frame = dialog.querySelector('.shot-frame');
  var image = dialog.querySelector('.shot-frame img');
  var prev = dialog.querySelector('[data-shot-prev]');
  var next = dialog.querySelector('[data-shot-next]');
  var close = dialog.querySelector('[data-shot-close]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var current = 0;
  var lastTrigger = null;
  var previousOverflow = '';
  var closing = false;
  var closeTimer = 0;
  var touchStart = null;
  var readySrcs = {};

  prev.setAttribute('aria-label', copy.prev);
  next.setAttribute('aria-label', copy.next);
  close.setAttribute('aria-label', copy.close);
  prev.textContent = '\u2190';
  next.textContent = '\u2192';
  close.textContent = '\u00d7';

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function markImageReady() {
    frame.setAttribute('aria-busy', 'false');
    frame.classList.add('is-ready');
  }

  function showImage(shot) {
    if (readySrcs[shot.src]) {
      markImageReady();
      if (image.getAttribute('src') !== shot.src) image.src = shot.src;
      return;
    }
    frame.setAttribute('aria-busy', 'true');
    frame.classList.remove('is-ready');
    var settle = function () {
      if (image.getAttribute('src') !== shot.src) return;
      readySrcs[shot.src] = true;
      markImageReady();
    };
    image.onload = settle;
    image.onerror = settle;
    image.src = shot.src;
    if (image.complete) {
      if (image.naturalWidth > 0) readySrcs[shot.src] = true;
      markImageReady();
    }
  }

  function render() {
    var shot = shots[current];
    caption.textContent = shot.label;
    image.alt = shot.alt;
    if (shot.width && shot.height) {
      image.setAttribute('width', shot.width);
      image.setAttribute('height', shot.height);
    } else {
      image.removeAttribute('width');
      image.removeAttribute('height');
    }
    showImage(shot);
    count.textContent = pad(current + 1) + ' / ' + pad(shots.length);
    var single = shots.length < 2;
    prev.hidden = single;
    next.hidden = single;
    count.hidden = single;
  }

  function move(delta) {
    if (closing || shots.length < 2) return;
    current = (current + delta + shots.length) % shots.length;
    render();
  }

  function open(index, trigger) {
    current = index;
    lastTrigger = trigger;
    render();
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    close.focus();
  }

  function restorePage() {
    document.body.style.overflow = previousOverflow;
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
  }

  function closeNow() {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
    }
    closing = false;
    dialog.classList.remove('is-closing');
    if (dialog.open) dialog.close();
    restorePage();
  }

  function requestClose() {
    if (closing) return;
    if (reduce.matches) {
      closeNow();
      return;
    }
    closing = true;
    dialog.classList.add('is-closing');
    closeTimer = window.setTimeout(closeNow, 140);
  }

  dialog.addEventListener('cancel', function (event) {
    event.preventDefault();
    requestClose();
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) requestClose();
  });

  dialog.addEventListener('close', function () {
    if (dialog.open) return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
    }
    closing = false;
    dialog.classList.remove('is-closing');
    restorePage();
  });

  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
  });

  frame.addEventListener('touchstart', function (event) {
    if (closing || shots.length < 2) return;
    var touch = event.touches[0];
    if (!touch) return;
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  frame.addEventListener('touchend', function (event) {
    var start = touchStart;
    touchStart = null;
    if (!start || closing || shots.length < 2) return;
    var touch = event.changedTouches[0];
    if (!touch) return;
    var dx = touch.clientX - start.x;
    var dy = touch.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      move(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  frame.addEventListener('touchcancel', function () {
    touchStart = null;
  }, { passive: true });

  prev.addEventListener('click', function () { move(-1); });
  next.addEventListener('click', function () { move(1); });
  close.addEventListener('click', requestClose);

  shots.forEach(function (shot, index) {
    shot.button.addEventListener('click', function () {
      open(index, shot.button);
    });
  });
})();
