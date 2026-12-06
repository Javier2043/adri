document.addEventListener('adri-wax-open', () => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyttnvhFfKKvoYYoVLJhb_A3J9VWtzgFUEXqt9h8JXVQm1njs3r6LMhaEnhcq7iFcbXKg/exec';
  fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    body: new URLSearchParams({ evento: 'sobre_abierto' }),
    keepalive: true
  }).catch(error => console.warn('No se pudo solicitar el aviso de apertura.', error));
}, { once: true });
