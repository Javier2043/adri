(() => {
  const dialog = document.getElementById('pdf-dialog');
  const viewport = document.getElementById('letter-pages');
  if (!dialog || !viewport) return;

  const pages = [...viewport.querySelectorAll('.letter-page')];
  if (!pages.length) return;
  const images = pages.map(page => page.querySelector('img'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 760px)');
  const zoomButton = document.getElementById('letter-zoom');
  const modeButton = document.getElementById('letter-mode');
  const resumeButton = document.getElementById('letter-resume');
  const storageKey = 'adri-carta-marcapaginas';
  const content = window.adriCartaContenido;
  const hasTranscript = Array.isArray(content) && content.length === pages.length - 1
    && content.every(page => Array.isArray(page) && page.length > 0);
  const paperTexture = new Image();
  paperTexture.src = 'assets/imagenes/texturas/hoja-algodon.webp';

  const stage = document.createElement('div');
  stage.className = 'book-stage';
  viewport.append(stage);
  stage.append(...pages);
  const canvas = document.createElement('canvas');
  canvas.className = 'book-curl';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.append(canvas);
  const ctx = canvas.getContext('2d');

  const nav = document.createElement('div');
  nav.className = 'letter-nav';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Navegación de la carta');
  nav.innerHTML = '<button type="button" class="btn outline" aria-label="Página anterior">‹ Anterior</button><div class="letter-nav-center"><span class="letter-nav-status" aria-live="polite"></span><div class="letter-dots" role="group" aria-label="Páginas de la carta"></div></div><button type="button" class="btn outline" aria-label="Página siguiente">Siguiente ›</button>';
  const [prev, center, next] = nav.children;
  const [status, dotsWrap] = center.children;
  const dots = pages.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = i === 0 ? 'letter-dot letter-dot-cover' : 'letter-dot';
    dot.setAttribute('aria-label', i === 0 ? 'Ir a la cubierta' : `Ir a la página ${i}`);
    dot.title = i === 0 ? 'Cubierta' : `Página ${i}`;
    dot.addEventListener('click', () => {
      if (turning) return;
      if (spread() && index > 0 && i > 0 && first(i) === first(index)) return;
      turn(i);
    });
    dotsWrap.append(dot);
    return dot;
  });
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
  let reading = false;
  let saved = 0;
  try {
    const stored = Number(localStorage.getItem(storageKey));
    if (Number.isInteger(stored) && stored > 0 && stored < pages.length) saved = stored;
  } catch {}

  const fragmentLabels = new Map([...document.querySelectorAll('.song-play[aria-controls]')].map(button => [
    button.getAttribute('aria-controls'),
    [button.closest('.track').querySelector('h3')?.textContent.trim(), button.textContent.match(/\(([^)]+)\)/)?.[1]].filter(Boolean).join(' · ')
  ]));

  function makeHeart() {
    const heart = document.createElement('span');
    heart.className = 'letter-heart';
    heart.setAttribute('aria-hidden', 'true');
    heart.innerHTML = '<svg viewBox="0 0 42 37" fill="none"><path pathLength="1" d="M21 33C18 31 4 22 4 13c0-9 10-12 17-3 6-9 18-7 17 2-1 8-11 17-17 21Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return heart;
  }

  function appendNotes(target, keys) {
    if (!keys?.length) return;
    const notes = document.createElement('span');
    notes.className = 'letter-notes';
    for (const id of keys) {
      if (!fragmentLabels.has(id)) continue;
      const note = document.createElement('button');
      const label = 'Escuchar ' + fragmentLabels.get(id);
      note.type = 'button';
      note.className = 'letter-note';
      note.dataset.letterFragment = id;
      note.setAttribute('aria-pressed', 'false');
      note.setAttribute('aria-label', label);
      note.title = label;
      note.textContent = '♪';
      notes.append(note);
    }
    target.append(notes);
  }

  const ribbons = pages.slice(1).map((page, offset) => {
    const pageNumber = offset + 1;
    const ribbon = document.createElement('button');
    ribbon.type = 'button';
    ribbon.className = 'letter-bookmark';
    ribbon.innerHTML = '<svg aria-hidden="true" width="13" height="17" viewBox="0 0 13 17" fill="none"><path d="M3 3h7v10l-3.5-2.8L3 13Z" stroke="currentColor" stroke-linejoin="round"/></svg>';
    ribbon.addEventListener('click', () => {
      saved = saved === pageNumber ? 0 : pageNumber;
      try {
        if (saved) localStorage.setItem(storageKey, String(saved));
        else localStorage.removeItem(storageKey);
      } catch {}
      updateControls();
    });
    page.append(ribbon);
    if (!hasTranscript) return ribbon;

    const transcript = document.createElement('div');
    transcript.className = 'letter-transcript';
    for (const paragraph of content[offset]) {
      const text = document.createElement('p');
      text.className = 'letter-paragraph';
      text.textContent = paragraph.texto;
      if (paragraph.firma) text.append(makeHeart());
      appendNotes(text, paragraph.pistas);
      transcript.append(text);

      if (paragraph.firma || paragraph.pistas?.length) {
        const margin = document.createElement('span');
        margin.className = 'letter-margin';
        margin.style.setProperty('--letter-margin-top', paragraph.top + '%');
        if (paragraph.firma) {
          margin.classList.add('letter-margin-signature');
          margin.append(makeHeart());
        }
        appendNotes(margin, paragraph.pistas);
        page.append(margin);
      }
    }
    if (pageNumber === pages.length - 1) {
      const code = document.createElement('span');
      code.className = 'letter-transcript-qr';
      code.setAttribute('role', 'img');
      code.setAttribute('aria-label', 'Código QR de la carta original');
      transcript.append(code);
    }
    page.append(transcript);
    return ribbon;
  });

  function spread() {
    return desktop.matches && !reading && !zoomed;
  }

  function first(page) {
    return spread() && page > 0 ? page - (page + 1) % 2 : page;
  }

  function neighbor(direction) {
    if (direction > 0) return index === 0 ? 1 : first(index) + (spread() ? 2 : 1);
    return Math.max(0, first(index) - (spread() ? 2 : 1));
  }

  function display(page, visible = [first(page), ...(spread() && page > 0 ? [first(page) + 1] : [])]) {
    stage.classList.toggle('book-spread', spread() && page > 0);
    pages.forEach((element, i) => { element.hidden = !visible.includes(i); });
  }

  function updateControls() {
    status.textContent = index === 0 ? 'Cubierta' : spread()
      ? `Páginas ${first(index)} y ${first(index) + 1} de ${pages.length - 1}`
      : `Página ${index} de ${pages.length - 1}`;
    next.textContent = index === 0 ? 'Abrir ›' : 'Siguiente ›';
    stage.classList.toggle('cover-closed', index === 0);
    prev.disabled = Boolean(turning) || index === 0;
    next.disabled = Boolean(turning) || neighbor(1) >= pages.length;
    zoomButton.hidden = index === 0 || reading;
    zoomButton.disabled = Boolean(turning);
    if (modeButton) {
      modeButton.hidden = index === 0 || !hasTranscript;
      modeButton.disabled = Boolean(turning);
    }
    if (resumeButton) {
      resumeButton.hidden = index !== 0 || !saved;
      resumeButton.disabled = Boolean(turning);
      resumeButton.textContent = `Retomar en la página ${saved}`;
    }
    const visiblePages = index === 0 ? [0] : (spread() ? [first(index), first(index) + 1] : [index]);
    dots.forEach((dot, i) => {
      const active = visiblePages.includes(i);
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'page' : 'false');
      dot.disabled = Boolean(turning);
    });
    ribbons.forEach((ribbon, offset) => {
      const marked = saved === offset + 1;
      ribbon.setAttribute('aria-pressed', String(marked));
      ribbon.setAttribute('aria-label', `${marked ? 'Quitar' : 'Poner'} marcapáginas en la página ${offset + 1}`);
      ribbon.title = marked ? 'Quitar marcapáginas' : 'Guardar esta página';
    });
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
    display(index);
    updateControls();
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
    dialog.dispatchEvent(new Event('adri-letter-view'));
  }

  function canTurn(destination) {
    return !turning && destination >= 0 && destination < pages.length && destination !== index;
  }

  function begin(destination) {
    const forward = destination > index;
    const spreadTurn = spread() && index > 0 && destination > 0;
    const source = spreadTurn ? first(forward ? index : destination) + 1 : forward ? index : destination;
    const image = images[source];
    const reverseImage = spreadTurn ? images[first(forward ? destination : index)] : null;
    if (!ctx || !image?.naturalWidth) return false;
    const rect = stage.getBoundingClientRect();
    const pageRect = pages[source].getBoundingClientRect();
    const width = stage.classList.contains('book-spread') ? rect.width / 2 : pageRect.width || rect.width;
    const height = rect.height;
    if (!width || !height) return false;

    // Reserve room on both sides of the spine and cap backing pixels on high-DPI screens.
    const ratio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1100000 / (3.15 * width * height)));
    const canvasWidth = Math.round(width * 2.25 * ratio);
    const canvasHeight = Math.round(height * 1.4 * ratio);
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;

    turning = {
      forward, destination, image, reverseImage, width, height, ratio, progress: 0,
      cover: source === 0, strips: Math.min(34, Math.max(20, Math.round(width / 12))),
      verticalLift: Math.min(40, Math.max(8, (viewport.clientHeight - height) / 2 - 2)),
      paper: source > 0 && paperTexture.naturalWidth ? ctx.createPattern(paperTexture, 'repeat') : null
    };
    if (spreadTurn) {
      display(index, forward ? [first(index), first(destination) + 1] : [first(destination), first(index) + 1]);
    } else {
      display(forward ? destination : index);
    }
    canvas.style.setProperty('--curl-width', width + 'px');
    canvas.hidden = false;
    paint();
    updateControls();
    return true;
  }

  function paint() {
    const { forward, image, reverseImage, width, height, ratio, progress, cover, strips, verticalLift, paper } = turning;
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
          ctx.globalAlpha = reverseImage ? 1 : Math.min(1, (1 - rotation) / .16);
          if (!cover) {
            ctx.fillStyle = paper || '#f7ecda';
            ctx.fillRect(right + edge, nextTop, -strip - edge + .6, height - nextTop * 2);
          }
          ctx.fillStyle = reverse;
          ctx.fillRect(right + edge, nextTop, -strip - edge + .6, height - nextTop * 2);
          if (reverseImage?.naturalWidth) {
            const slice = reverseImage.naturalWidth / strips;
            ctx.drawImage(reverseImage, (strips - 1 - i) * slice, 0, slice, reverseImage.naturalHeight,
              right + edge, nextTop, -strip - edge, height - top - nextTop);
            ctx.fillStyle = `rgba(64,39,23,${(1 - Math.abs(cosine)) * .24})`;
            ctx.fillRect(right + edge, nextTop, -strip - edge, height - top - nextTop);
          }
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
    if (zoomed || reading || reduced.matches || !begin(destination)) {
      playSound();
      settle(destination);
      return;
    }
    finish(true);
  }

  prev.addEventListener('click', () => turn(neighbor(-1)));
  next.addEventListener('click', () => turn(neighbor(1)));
  resumeButton?.addEventListener('click', () => {
    turn(saved);
    viewport.focus({ preventScroll: true });
  });
  function setReading(active) {
    if (zoomed) setZoom(false);
    reading = active;
    viewport.classList.toggle('letter-reading', active);
    modeButton.setAttribute('aria-pressed', String(active));
    modeButton.textContent = active ? 'Volver al libro' : 'Modo lectura';
    hint.hidden = active;
    viewport.scrollTo(0, 0);
    settle(index);
  }
  modeButton?.addEventListener('click', () => setReading(!reading));
  zoomButton.addEventListener('click', () => {
    if (!turning && index > 0) setZoom(!zoomed);
  });
  stage.addEventListener('pointerdown', event => {
    if (reading || zoomed || turning || event.target.closest('button') || !event.isPrimary || event.button !== 0) return;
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
      if (!canTurn(neighbor(direction))) {
        gesture = null;
        return;
      }
      gesture.direction = direction;
      stage.setPointerCapture(event.pointerId);
      if (!reduced.matches) begin(neighbor(direction));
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
    else if (commit) turn(neighbor(direction));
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
    turn(neighbor(event.key === 'ArrowRight' ? 1 : -1));
  });
  document.getElementById('read-letter')?.addEventListener('click', () => {
    if (reading) setReading(false);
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
  const syncLayout = () => settle(index);
  if (desktop.addEventListener) desktop.addEventListener('change', syncLayout);
  else desktop.addListener(syncLayout);
  settle(0);
  viewport.classList.add('flip-ready');
})();
