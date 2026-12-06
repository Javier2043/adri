(() => {
  const mini = document.getElementById('fusion-mini');
  const background = document.getElementById('background-music-controls');
  if (!mini || !background) return;

  const disclosure = document.getElementById('background-music-disclosure');
  const mobile = matchMedia('(max-width: 600px)');
  const root = document.documentElement;

  function sync() {
    if (!mini.hidden) {
      root.style.setProperty('--song-bar-height', mini.getBoundingClientRect().height + 'px');
    }
    root.style.setProperty('--background-bar-height', background.getBoundingClientRect().height + 'px');
  }

  function setExpanded(expanded) {
    disclosure.setAttribute('aria-expanded', String(expanded));
    sync();
  }

  disclosure.addEventListener('click', () => {
    setExpanded(disclosure.getAttribute('aria-expanded') === 'false');
  });
  background.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobile.matches || disclosure.getAttribute('aria-expanded') !== 'true') return;
    event.preventDefault();
    setExpanded(false);
    disclosure.focus();
  });
  mobile.addEventListener('change', () => {
    if (!mobile.matches) setExpanded(false);
  });

  const observer = new ResizeObserver(sync);
  observer.observe(mini);
  observer.observe(background);
  new MutationObserver(sync).observe(mini, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', sync);
  sync();
})();
