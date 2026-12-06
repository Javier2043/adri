function doPost(e) {
  const responder = texto => ContentService.createTextOutput(texto);
  const evento = e?.parameter?.evento;
  if (evento !== 'visita' && evento !== 'sobre_abierto') {
    return responder('Evento desconocido');
  }

  const propiedades = PropertiesService.getScriptProperties();
  const webhook = propiedades.getProperty('DISCORD_WEBHOOK_URL');
  if (!webhook) return responder('Falta configurar el webhook');

  const esVisita = evento === 'visita';
  const clave = esVisita ? 'ULTIMA_VISITA' : 'ULTIMO_AVISO';
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return responder('Espera unos segundos');

  try {
    const ahora = Date.now();
    const ultimoAviso = Number(propiedades.getProperty(clave) || 0);
    if (ahora - ultimoAviso < 60_000) return responder('Aviso reciente');

    const hora = Utilities.formatDate(
      new Date(ahora), 'Europe/Madrid', 'dd/MM/yyyy HH:mm'
    );
    const mensaje = esVisita
      ? '👀 Alguien entró en la web'
      : '💌 Alguien abrió el sobre';
    UrlFetchApp.fetch(webhook, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ content: `${mensaje} el ${hora} (hora peninsular).` })
    });

    propiedades.setProperty(clave, String(ahora));
    return responder('Aviso enviado');
  } finally {
    lock.releaseLock();
  }
}
