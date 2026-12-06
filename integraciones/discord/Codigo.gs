function doGet() {
  return ContentService.createTextOutput('Servicio de avisos disponible.');
}

function doPost(e) {
  function responder(texto) {
    return ContentService.createTextOutput(texto);
  }

  var parametros = e && e.parameter ? e.parameter : {};
  var evento = parametros.evento;
  if (evento !== 'visita' && evento !== 'sobre_abierto') {
    return responder('Evento desconocido');
  }

  var propiedades = PropertiesService.getScriptProperties();
  var webhook = propiedades.getProperty('DISCORD_WEBHOOK_URL');
  if (!webhook) return responder('Falta configurar el webhook');

  var esVisita = evento === 'visita';
  var aviso = esVisita ? parametros.aviso : null;
  if (aviso && !/^[a-f0-9]{24}$/.test(aviso)) return responder('Aviso invalido');

  var clave = esVisita ? 'ULTIMA_VISITA' : 'ULTIMO_AVISO';
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return responder('Espera unos segundos');

  try {
    var ahora = Date.now();
    var cache;
    var claveVisita;
    var claveMinuto;
    var totalMinuto;
    if (esVisita) {
      cache = CacheService.getScriptCache();
      claveMinuto = 'visitas-minuto:' + Math.floor(ahora / 60000);
      totalMinuto = Number(cache.get(claveMinuto) || 0);
      if (aviso) {
        claveVisita = 'visita:' + aviso;
        if (cache.get(claveVisita)) return responder('Aviso repetido');
      }
      if (totalMinuto >= 12) return responder('Demasiadas visitas seguidas');
    }

    // Older versions of the page still send events without an id.
    if (!aviso) {
      var ultimoAviso = Number(propiedades.getProperty(clave) || 0);
      if (ahora - ultimoAviso < 60000) return responder('Aviso reciente');
    }

    var hora = Utilities.formatDate(
      new Date(ahora), 'Europe/Madrid', 'dd/MM/yyyy HH:mm'
    );
    var mensaje = esVisita
      ? '\uD83D\uDC40 Alguien entr\u00F3 en la web'
      : '\uD83D\uDC8C Alguien abri\u00F3 el sobre';
    var confirmar = webhook.indexOf('?') >= 0 ? '&wait=true' : '?wait=true';
    UrlFetchApp.fetch(webhook + confirmar, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ content: mensaje + ' el ' + hora + ' (hora peninsular).' })
    });

    if (esVisita) cache.put(claveMinuto, String(totalMinuto + 1), 120);
    if (aviso) cache.put(claveVisita, 'enviado', 600);
    else propiedades.setProperty(clave, String(ahora));
    return responder('Aviso enviado');
  } finally {
    lock.releaseLock();
  }
}
