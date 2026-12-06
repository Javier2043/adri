(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyttnvhFfKKvoYYoVLJhb_A3J9VWtzgFUEXqt9h8JXVQm1njs3r6LMhaEnhcq7iFcbXKg/exec';

  function avisar(evento) {
    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams({ evento }),
      keepalive: true
    }).catch(error => console.warn('No se pudo solicitar el aviso de Discord.', error));
  }

  document.addEventListener('adri-wax-open', () => avisar('sobre_abierto'), { once: true });
  avisar('visita');
})();
