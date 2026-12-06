(() => {
  const dialog = document.getElementById('pdf-dialog');
  const viewport = document.getElementById('letter-pages');
  if (!dialog || !viewport) return;

  const pages = [...viewport.querySelectorAll('.letter-page')];
  if (!pages.length) return;
  const images = pages.map(page => page.querySelector('img'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const zoomButton = document.getElementById('letter-zoom');
  const paperTexture = new Image();
  paperTexture.src = 'assets/imagenes/texturas/hoja-algodon.webp';

  const stage = document.createElement('div');
  stage.className = 'book-stage';
  viewport.append(stage);
  stage.append(...pages);
  const ribbon = document.createElement('span');
  ribbon.className = 'book-ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.className = 'book-curl';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.append(ribbon, canvas);
  const ctx = canvas.getContext('2d');

  const nav = document.createElement('div');
  nav.className = 'letter-nav';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Navegación de la carta');
  nav.innerHTML = '<button type="button" class="btn outline" aria-label="Página anterior">‹ Anterior</button><span class="letter-nav-status" aria-live="polite"></span><button type="button" class="btn outline" aria-label="Página siguiente">Siguiente ›</button>';
  const [prev, status, next] = nav.children;
  viewport.after(nav);
  const hint = document.createElement('p');
  hint.className = 'letter-nav-hint';
  hint.textContent = 'Desliza la hoja o usa las flechas para pasar de página';
  nav.after(hint);

  let index = 0;
  let turning = null;
  let gesture = null;
  let frame = 0;
  let prepared = false;
  let zoomed = false;
  viewport.classList.add('flip-ready');

  function display(page) {
    pages.forEach((element, i) => { element.hidden = i !== page; });
  }

  function updateControls() {
    status.textContent = index === 0 ? 'Cubierta' : `Página ${index} de ${pages.length - 1}`;
    next.textContent = index === 0 ? 'Abrir ›' : 'Siguiente ›';
    stage.classList.toggle('cover-closed', index === 0);
    prev.disabled = Boolean(turning) || index === 0;
    next.disabled = Boolean(turning) || index === pages.length - 1;
    zoomButton.hidden = index === 0;
    zoomButton.disabled = Boolean(turning);
  }

  function setZoom(active) {
    if (active) viewport.style.setProperty('--letter-zoom-width', Math.round(stage.offsetWidth * 1.7) + 'px');
    else viewport.style.removeProperty('--letter-zoom-width');
    zoomed = active;
    viewport.classList.toggle('letter-zoomed', active);
    zoomButton.setAttribute('aria-pressed', String(active));
    zoomButton.textContent = active ? 'Tamaño normal' : 'Ampliar';
    hint.textContent = active
      ? 'Desliza para leer. Usa los botones para pasar de página.'
      : 'Desliza la hoja o usa las flechas para pasar de página';
    viewport.scrollTo(0, 0);
  }

  function settle(destination) {
    cancelAnimationFrame(frame);
    frame = 0;
    turning = null;
    gesture = null;
    canvas.hidden = true;
    if (destination !== index) viewport.scrollTo(0, 0);
    index = destination;
    if (index === 0 && zoomed) setZoom(false);
    display(index);
    updateControls();
  }

  function canTurn(destination) {
    return !turning && destination >= 0 && destination < pages.length && destination !== index;
  }

  function begin(destination) {
    const forward = destination > index;
    const source = forward ? index : destination;
    const image = images[source];
    if (!ctx || !image?.naturalWidth) return false;
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return false;

    // Reserve room on both sides of the spine and cap backing pixels on high-DPI screens.
    const ratio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1100000 / (3.15 * width * height)));
    const canvasWidth = Math.round(width * 2.25 * ratio);
    const canvasHeight = Math.round(height * 1.4 * ratio);
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;

    turning = {
      forward, destination, image, width, height, ratio, progress: 0,
      cover: source === 0, strips: Math.min(34, Math.max(20, Math.round(width / 12))),
      verticalLift: Math.min(40, Math.max(8, (viewport.clientHeight - height) / 2 - 2)),
      paper: source > 0 && paperTexture.naturalWidth ? ctx.createPattern(paperTexture, 'repeat') : null
    };
    display(forward ? destination : index);
    canvas.hidden = false;
    paint();
    updateControls();
    return true;
  }

  function paint() {
    const { forward, image, width, height, ratio, progress, cover, strips, verticalLift, paper } = turning;
    const rotation = forward ? progress : 1 - progress;
    const angle = Math.PI * rotation;
    const lift = Math.sin(angle);
    const curl = lift * (cover ? .1 : 1.64);
    const perspective = width * 4.3;
    const stripWidth = width / strips;
    const sourceWidth = image.naturalWidth / strips;
    const sourceHeight = image.naturalHeight;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio, 0, 0, ratio, width * 1.1 * ratio, height * .2 * ratio);

    if (lift > .01) {
      const shade = ctx.createLinearGradient(0, 0, width * (.38 + lift * .62), 0);
      shade.addColorStop(0, `rgba(46,27,17,${lift * .29})`);
      shade.addColorStop(1, 'rgba(46,27,17,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
    }

    const reverse = ctx.createLinearGradient(-width, 0, width * .12, 0);
    reverse.addColorStop(0, cover ? '#672b40' : '#fff8e67d');
    reverse.addColorStop(.64, cover ? '#834858' : '#e3ccae38');
    reverse.addColorStop(1, cover ? '#593141' : '#876c4d72');

    let x = 0;
    let depth = 0;
    let left = 0;
    let top = 0;
    for (let i = 0; i < strips; i++) {
      const turnAngle = angle + curl * ((i + .5) / strips - .5);
      const cosine = Math.cos(turnAngle);
      x += cosine * stripWidth;
      depth += Math.sin(turnAngle) * stripWidth;
      const scale = perspective / (perspective - depth);
      const right = x * scale;
      const nextTop = -verticalLift * depth / width;
      const strip = right - left;
      if (Math.abs(strip) > .05) {
        const front = strip > 0;
        const edge = Math.sign(strip) * .55;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(left, top);
        ctx.lineTo(right + edge, nextTop);
        ctx.lineTo(right + edge, height - nextTop);
        ctx.lineTo(left, height - top);
        ctx.closePath();
        ctx.clip();

        if (front) {
          ctx.transform((strip + edge) / sourceWidth, (nextTop - top) / sourceWidth, 0,
            (height - top - nextTop) / sourceHeight, left, top);
          ctx.drawImage(image, i * sourceWidth, 0, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
          ctx.fillStyle = `rgba(64,39,23,${(1 - Math.abs(cosine)) * .24})`;
          ctx.fillRect(0, 0, sourceWidth, sourceHeight);
        } else {
          // Fade the back of the sheet as it settles behind the spine.
          ctx.globalAlpha = Math.min(1, (1 - rotation) / .16);
          if (!cover) {
            ctx.fillStyle = paper || '#f7ecda';
            ctx.fillRect(right + edge, nextTop, -strip - edge + .6, height - nextTop * 2);
          }
          ctx.fillStyle = reverse;
          ctx.fillRect(right + edge, nextTop, -strip - edge + .6, height - nextTop * 2);
        }
        ctx.restore();
      }
      left = right;
      top = nextTop;
    }
  }

  function playSound() {
    document.dispatchEvent(new Event('adri-page-turn'));
  }

  function finish(commit) {
    cancelAnimationFrame(frame);
    const current = turning;
    const end = commit ? 1 : 0;
    const destination = commit ? current.destination : index;
    if (commit) playSound();
    if (reduced.matches) {
      settle(destination);
      return;
    }
    const from = current.progress;
    const duration = Math.max(150, Math.abs(end - from) * (current.cover ? 690 : 565));
    let start;
    function tick(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      const eased = t * t * (3 - 2 * t);
      current.progress = from + (end - from) * eased;
      if (t === 1) {
        settle(destination);
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function turn(destination) {
    if (!canTurn(destination)) return;
    if (zoomed || reduced.matches || !begin(destination)) {
      playSound();
      settle(destination);
      return;
    }
    finish(true);
  }

  prev.addEventListener('click', () => turn(index - 1));
  next.addEventListener('click', () => turn(index + 1));
  zoomButton.addEventListener('click', () => {
    if (!turning && index > 0) setZoom(!zoomed);
  });
  stage.addEventListener('pointerdown', event => {
    if (zoomed || turning || !event.isPrimary || event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, direction: 0 };
  });
  stage.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.direction) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        gesture = null;
        return;
      }
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const direction = dx < 0 ? 1 : -1;
      if (!canTurn(index + direction)) {
        gesture = null;
        return;
      }
      gesture.direction = direction;
      stage.setPointerCapture(event.pointerId);
      if (!reduced.matches) begin(index + direction);
    }
    if (!turning) return;
    turning.progress = Math.max(0, Math.min(.95, -gesture.direction * dx / turning.width));
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; paint(); });
  });

  function release(event, cancel) {
    if (gesture?.id !== event.pointerId) return;
    const { direction, x } = gesture;
    gesture = null;
    const commit = direction && !cancel && -direction * (event.clientX - x) > Math.min(62, stage.clientWidth * .19);
    if (turning) finish(commit);
    else if (commit) turn(index + direction);
  }

  stage.addEventListener('pointerup', event => release(event, false));
  stage.addEventListener('pointercancel', event => release(event, true));
  stage.addEventListener('lostpointercapture', event => {
    if (event.target === stage) release(event, true);
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (zoomed && viewport.contains(event.target)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turn(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  document.getElementById('read-letter')?.addEventListener('click', () => {
    settle(0);
    viewport.scrollTop = 0;
    if (prepared) return;
    prepared = true;
    images.forEach(image => image?.decode?.().catch(() => {}));
  });
  dialog.addEventListener('close', () => {
    if (zoomed) setZoom(false);
    settle(index);
  });
  reduced.addEventListener?.('change', () => {
    if (turning && reduced.matches) settle(index);
  });
  settle(0);
})();
