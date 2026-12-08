(() => {
  const primeraLlave = 'refugio';
  const segundaLlave = 'abrazo';
  const pistas = [
    { palabra: 'aventuras', pasaje: 'felicitacion', ayuda: 'En la felicitación, mira qué viene después de «esta nueva etapa venga cargada de».' },
    { palabra: 'barriga', pasaje: 'felicitacion', ayuda: 'En ese mismo párrafo, busca qué te duele de tanto reír.' },
    { palabra: 'rumbo', pasaje: 'paseo', ayuda: 'En el plan de pasar un día juntos, completa «pasear sin ___».' },
    { palabra: 'abrazo', pasaje: 'abrazo', ayuda: 'Al final de la página, busca el gesto que se olvida en cinco minutos. Usa el singular.' },
    { palabra: 'corazon', pasaje: 'carino', ayuda: 'En «Te quiero mucho», busca qué sigue eligiéndote. Cuenta cinco letras desde el principio de esa palabra.' },
    { palabra: 'ojos', pasaje: 'carino', ayuda: 'En «Te quiero mucho», completa «Ojalá pudieras verte con mis ___».' }
  ];

  function normalizar(texto) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function llaveDe(texto) {
    return normalizar(texto).replace(/[^a-z]/g, '');
  }

  function pistaPara(indice, introduccion) {
    const { pasaje, ayuda } = pistas[indice];
    return { texto: introduccion + ' ' + ayuda, pasaje };
  }

  function letraSobrante(larga, corta) {
    for (let i = 0; i < larga.length; i++) {
      if (larga.slice(0, i) + larga.slice(i + 1) === corta) return i;
    }
    return -1;
  }

  function primeraPista(respuesta, intentos) {
    if (respuesta === segundaLlave) return 'Esa es la llave de la carta. Busca otra palabra en las siete líneas del poema.';
    if (respuesta.length !== primeraLlave.length) return 'La primera llave tiene siete letras. Toma la inicial de cada verso, de arriba abajo.';
    const diferencia = [...primeraLlave].findIndex((letra, i) => letra !== respuesta[i]);
    if (intentos > 1) return 'Vuelve a mirar el comienzo del verso ' + (diferencia + 1) + ' y léelo junto a las otras iniciales.';
    return 'Pista: lee las iniciales de las siete líneas en el orden en que aparecen.';
  }

  function segundaPista(texto, respuesta, intentos) {
    if (!respuesta) return 'Busca seis palabras en la primera página de la carta. De cada una saldrá una letra.';
    if (respuesta === primeraLlave) return 'Busca la llave de la carta. Toma las iniciales de las palabras que encuentres y recuerda la excepción de la pista 5.';
    if (respuesta === 'prisa') {
      return pistaPara(2, '«Sin prisa» es para quedar; justo después, al salir a dar una vuelta, mira qué viene después de «pasear sin».');
    }
    if (respuesta === 'abraco') {
      return pistaPara(4, 'Casi lo tienes: en la quinta pista usa la «z» de «corazón» en lugar de la inicial.');
    }
    if (respuesta === pistas.map(pista => pista.palabra[0]).join('')) {
      return pistaPara(4, 'Las iniciales encajan en el orden correcto. Solo debes cambiar cómo sacas la quinta letra.');
    }
    if (respuesta === segundaLlave + 's') return 'Estás muy cerca. La llave tiene seis letras. Prueba en singular.';

    const palabras = normalizar(texto).match(/[a-z]+/g) || [];
    const encontradas = pistas.map(pista => palabras.includes(pista.palabra));
    if (palabras.length > 1 && encontradas.some(Boolean)) {
      const pendiente = encontradas.indexOf(false);
      if (pendiente < 0) return 'Has encontrado las seis palabras. Escribe una sola letra de cada una en el orden de las pistas. Para la quinta, toma la quinta letra de su palabra.';
      return pistaPara(pendiente, 'Ya tienes algunas de las palabras.');
    }
    const hallada = pistas.findIndex(pista => pista.palabra === respuesta);
    if (hallada >= 0) return 'Has encontrado esa palabra. Toma una letra de cada pista y júntalas en orden.';

    if (respuesta.length === segundaLlave.length - 1) {
      const falta = letraSobrante(segundaLlave, respuesta);
      if (falta >= 0) return pistaPara(falta, 'Te falta una letra en la posición ' + (falta + 1) + '.');
    }
    if (respuesta.length === segundaLlave.length + 1 && letraSobrante(respuesta, segundaLlave) >= 0) {
      return 'Tienes las seis letras en orden y sobra una. Escribe una sola letra por pista.';
    }
    if (respuesta.length !== segundaLlave.length) {
      const longitud = 'Tu intento tiene ' + respuesta.length + ' letras. La llave necesita seis, una por pista.';
      return intentos > 1 ? pistaPara(4, longitud) : longitud + ' Lee las pistas en orden y fíjate en la instrucción especial de la quinta.';
    }

    const diferencia = [...segundaLlave].findIndex((letra, i) => letra !== respuesta[i]);
    const mismasLetras = [...respuesta].sort().join('') === [...segundaLlave].sort().join('');
    if (mismasLetras) return pistaPara(diferencia, 'Tienes las letras correctas. Revisa el orden a partir de la posición ' + (diferencia + 1) + '.');
    return pistaPara(diferencia, 'Revisa la letra de la posición ' + (diferencia + 1) + '.');
  }

  window.adriPistasAcceso = {
    letraCorrecta(indice, letra) {
      return indice >= 0 && indice < segundaLlave.length && normalizar(letra) === segundaLlave[indice];
    },
    pistaDe(indice) {
      const pista = pistas[indice];
      return pista ? { ayuda: pista.ayuda, pasaje: pista.pasaje } : null;
    },
    comprobar(texto, etapa, intentos) {
      const respuesta = llaveDe(texto);
      const correcta = respuesta === (etapa === 1 ? primeraLlave : segundaLlave);
      const pista = correcta ? '' : etapa === 1
        ? primeraPista(respuesta, intentos)
        : segundaPista(texto, respuesta, intentos);
      return typeof pista === 'string'
        ? { correcta, pista, pasaje: null }
        : { correcta, pista: pista.texto, pasaje: pista.pasaje };
    }
  };
})();
