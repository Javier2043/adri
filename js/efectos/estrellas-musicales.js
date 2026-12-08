(() => {
  const sky = document.createElement('div');
  sky.className = 'music-stars';
  sky.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 5; i++) sky.append(document.createElement('i'));
  document.body.prepend(sky);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const playing = new Set();
  let analyser, spectrum, previous, frame = 0;
  let mean, deviation, lastAttack, nextBeat, period, lastSample;
  const attacks = [];

  function reset() {
    attacks.length = 0;
    mean = deviation = period = nextBeat = 0;
    lastSample = lastAttack = -Infinity;
    previous?.fill(0);
    delete sky.dataset.bpm;
  }

  // Score possible beat intervals against recent attacks, allowing missing beats.
  function estimatePeriod() {
    let best = 0, bestScore = 0;
    for (let bpm = 60; bpm <= 175; bpm++) {
      const interval = 60000 / bpm;
      let score = 0;
      for (let i = 1; i < attacks.length; i++) {
        for (let j = Math.max(0, i - 4); j < i; j++) {
          const gap = attacks[i] - attacks[j];
          const beats = Math.round(gap / interval);
          if (beats < 1 || beats > 4) continue;
          const error = Math.abs(gap - beats * interval);
          score += Math.max(0, 1 - error / 65) / beats;
        }
      }
      if (score > bestScore) { bestScore = score; best = interval; }
    }
    return bestScore >= 2 ? best : 0;
  }

  function pulse() {
    for (const star of sky.children) {
      star.animate([{opacity: .88, transform: 'scale(1.16)'}, {opacity: .36, transform: 'scale(1)'}],
        {duration: 250, easing: 'ease-out'});
    }
  }

  function sample(now) {
    frame = requestAnimationFrame(sample);
    if (now - lastSample < 22) return;
    lastSample = now;
    analyser.getByteFrequencyData(spectrum);
    let flux = 0, peak = 0;
    for (let i = 1; i < spectrum.length; i++) {
      const weight = i < 10 ? 3 : 1;
      flux += weight * Math.max(0, spectrum[i] - previous[i]);
      peak = Math.max(peak, spectrum[i]);
    }
    previous.set(spectrum);
    flux /= spectrum.length;
    if (peak < 9 || now - lastAttack > 2400 && attacks.length) reset();
    if (peak < 9) return;
    if (flux > Math.max(2, mean + deviation * 1.65) && now - lastAttack > 190) {
      lastAttack = now;
      attacks.push(now);
      if (attacks.length > 16) attacks.shift();
      if (attacks.length >= 4) {
        const estimate = estimatePeriod();
        if (estimate) {
          if (!period) nextBeat = now;
          period = estimate;
          sky.dataset.bpm = String(Math.round(60000 / period));
          // Correct the phase gently when an attack lands near the predicted beat.
          const offset = now - nextBeat;
          const error = offset - Math.round(offset / period) * period;
          if (Math.abs(error) < 95) nextBeat += error * .35;
        }
      }
    }
    deviation += .09 * (Math.abs(flux - mean) - deviation);
    mean += .09 * (flux - mean);
    if (period && now >= nextBeat) {
      pulse();
      nextBeat += (1 + Math.floor((now - nextBeat) / period)) * period;
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    reset();
    if (playing.size && !document.hidden && !reduced.matches) frame = requestAnimationFrame(sample);
  }

  window.adriEstrellas = {conectar(audio, gain) {
    if (!analyser) {
      analyser = gain.context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = .12;
      spectrum = new Uint8Array(96);
      previous = new Uint8Array(spectrum.length);
    }
    gain.connect(analyser);
    const start = () => { playing.add(audio); sync(); };
    const stop = () => { if (playing.delete(audio)) sync(); };
    audio.addEventListener('playing', start);
    for (const event of ['pause','ended','waiting','emptied','error']) audio.addEventListener(event, stop);
    audio.addEventListener('seeking', reset);
    if (!audio.paused && audio.readyState >= 3) start();
  }};
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
