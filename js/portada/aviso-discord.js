(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyttnvhFfKKvoYYoVLJhb_A3J9VWtzgFUEXqt9h8JXVQm1njs3r6LMhaEnhcq7iFcbXKg/exec';

  function enviar(body) {
    return fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      body,
      keepalive: true
    });
  }

  function avisar(evento) {
    // This value is specific to one event and is reused only for its retry.
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const aviso = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    const body = new URLSearchParams({ evento, aviso });
    const reintentar = () => enviar(body).catch(error => {
      console.warn('No se pudo solicitar el aviso de Discord.', error);
    });
    enviar(body).catch(() => {
      if (navigator.onLine) setTimeout(reintentar, 1000);
      else window.addEventListener('online', reintentar, { once: true });
    });
  }

  document.addEventListener('adri-envelope-opened', () => avisar('sobre_abierto'));
  avisar('visita');
})();
