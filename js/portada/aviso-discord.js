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

  function avisarVisita() {
    // This value belongs to one page load and is reused only for a retry.
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const aviso = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    const body = new URLSearchParams({ evento: 'visita', aviso });
    const reintentar = () => enviar(body).catch(error => {
      console.warn('No se pudo solicitar el aviso de visita.', error);
    });
    enviar(body).catch(() => {
      if (navigator.onLine) setTimeout(reintentar, 1000);
      else window.addEventListener('online', reintentar, { once: true });
    });
  }

  document.addEventListener('adri-wax-open', () => {
    enviar(new URLSearchParams({ evento: 'sobre_abierto' })).catch(error => {
      console.warn('No se pudo solicitar el aviso de apertura.', error);
    });
  }, { once: true });
  avisarVisita();
})();
