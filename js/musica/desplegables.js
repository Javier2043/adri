(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const folding = new Set();

  function mark(details, active) {
    details.classList.toggle('song-folding-active', active);
    if (active) folding.add(details);
    else folding.delete(details);
    document.body.classList.toggle('song-folding', folding.size > 0);
  }

  for (const details of document.querySelectorAll('.track details')) {
    const summary = details.querySelector('summary');
    const list = details.querySelector('ol');
    if (!summary || !list) continue;

    const content = document.createElement('div');
    content.className = 'song-fold-content';
    list.before(content);
    content.append(list);

    let motion = null;
    let targetOpen = details.open;

    function settle(open) {
      motion?.cancel();
      motion = null;
      details.open = open;
      targetOpen = open;
      content.style.removeProperty('height');
      mark(details, false);
    }

    summary.addEventListener('click', event => {
      if (event.target.closest('.art-zoom')) return;
      if (reduced.matches || !content.animate) {
        if (motion) settle(targetOpen);
        return;
      }

      event.preventDefault();
      const opening = motion ? !targetOpen : !details.open;
      const from = details.open ? content.getBoundingClientRect().height : 0;
      motion?.cancel();
      targetOpen = opening;
      mark(details, true);

      let to = 0;
      if (opening) {
        details.open = true;
        content.style.removeProperty('height');
        to = content.getBoundingClientRect().height;
      }

      const distance = Math.abs(to - from);
      if (distance < 1) {
        settle(opening);
        return;
      }

      content.style.height = from + 'px';
      const duration = Math.min(340, 150 + distance * 0.16);
      const animation = content.animate(
        [{ height: from + 'px' }, { height: to + 'px' }],
        { duration, easing: 'cubic-bezier(.35,.05,.22,1)', fill: 'forwards' }
      );
      motion = animation;
      animation.onfinish = () => {
        if (motion === animation) settle(opening);
      };
    });

    details.addEventListener('toggle', () => {
      if (!details.open && motion) settle(false);
    });
  }
})();
