// ====== MODO TORNEO ======
// Se entra desde Partida individual y desde Mesa. Todo lo de este modo está aquí; las rondas se juegan con las reglas de siempre (partida.js).
// Se carga al final, después de historia.js, porque toma de ahí a los jefes invitados

// AJUSTES. grupos = cuántos juegan en cada partida de esa ronda. pasan = cuántos ganan en cada una. niveles = dificultad de cada ronda
const TORNEOS = {
    individual: {
        nombre: 'Torneo individual', lugares: 16, grupos: [2, 2, 2, 2], pasan: [1, 1, 1, 1], jefes: [], trofeo: 't1',
        rondas: ['Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'], niveles: ['facil', 'normal', 'normal', 'dificil']
    },
    mesa: {
        // 8 mesas y pasan 2 de cada una; 4 mesas y pasa 1 de cada una; y la mesa final
        nombre: 'Torneo de Mesa', lugares: 32, grupos: [4, 4, 4], pasan: [2, 1, 1], jefes: ['El gran pollo', 'Roberto'], trofeo: 't2',
        rondas: ['Primera ronda', 'Semifinal', 'Mesa final'], niveles: ['facil', 'normal', 'dificil']
    }
};
const NOMBRE_NIVEL = { facil: 'Fácil', normal: 'Medio', dificil: 'Difícil' };
const YO = '*yo*'; // así apareces en el cuadro

// Los jefes van como cualquier rival: sin habilidades
const JEFES_TORNEO = [...new Set(Object.values(TORNEOS).flatMap(t => t.jefes))].map(n => { const { name, foto, icon } = NIVELES.find(v => v.rival.name === n).rival; return { name, foto, icon, jefe: true }; });
const buscarRival = nombre => RIVALES.find(r => r.name === nombre) || JEFES_TORNEO.find(r => r.name === nombre);

// ====== PROGRESO ======
// userData.torneos[tipo] = { cuadro: [participantes de cada ronda, en orden], ronda, fin: '' | 'gano' | 'perdio' }
if (!userData.torneos) userData.torneos = {};
const deTorneo = tipo => userData.torneos[tipo];
// Cuántos participantes hay en cada ronda: 32, 16 y 4 en Mesa
const participantes = tipo => { const { lugares, grupos, pasan } = TORNEOS[tipo]; let n = lugares; return grupos.map((g, r) => { const hay = n; n = n / g * pasan[r]; return hay; }); };
const pasanEnRonda = tipo => TORNEOS[tipo].pasan[deTorneo(tipo).ronda];
// Un torneo que se quedó a medias con otro número de participantes por ronda ya no se puede seguir: se empieza uno nuevo
Object.keys(TORNEOS).forEach(tipo => {
    const t = deTorneo(tipo), hay = [...participantes(tipo), 1];
    if (!t || t.cuadro.every((lista, r) => lista.length === hay[r])) return;
    delete userData.torneos[tipo];
    delete userData.guardadas['torneo-' + tipo];
});
const barajar = lista => lista.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
function nuevoTorneo(tipo) {
    const { lugares, jefes } = TORNEOS[tipo];
    const rivales = barajar(RIVALES.map(r => r.name)).slice(0, lugares - 1 - jefes.length); // un lugar es tuyo
    userData.torneos[tipo] = { cuadro: [barajar([YO, ...jefes, ...rivales])], ronda: 0, fin: '' };
    delete userData.guardadas['torneo-' + tipo];
    saveData();
}
const partirEn = (lista, n) => Array.from({ length: lista.length / n }, (_, i) => lista.slice(i * n, i * n + n));
const miGrupo = tipo => { const t = deTorneo(tipo); return partirEn(t.cuadro[t.ronda], TORNEOS[tipo].grupos[t.ronda]).find(g => g.includes(YO)); };
const rivalesTorneo = () => miGrupo(gameState.torneo).filter(n => n !== YO).map(buscarRival);
// Cierra la ronda. En tu partida pasan quienes de verdad ganaron su lugar y en las otras salen al azar.
// Si perdiste, se juega solo lo que falta para que el cuadro diga quién fue el campeón
function avanzarTorneo(tipo, gano) {
    const t = deTorneo(tipo), { grupos, pasan } = TORNEOS[tipo], { clasificados = [], mesa } = gameState;
    const siguen = [...clasificados, ...barajar(mesa ? mesa.filter(j => j.vivo && j.rival && vidaMesa(j) > 0).map(j => j.rival.name) : gano ? [] : [currentRival.name])];
    const ganadores = (g, n) => {
        const mia = g.includes(YO), otros = g.filter(x => x !== YO);
        const orden = [...new Set([...(mia ? siguen.filter(x => otros.includes(x)) : []), ...barajar(otros)])];
        return (mia && gano ? [YO, ...orden] : orden).slice(0, n);
    };
    do {
        t.cuadro.push(partirEn(t.cuadro[t.ronda], grupos[t.ronda]).flatMap(g => ganadores(g, pasan[t.ronda])));
        t.ronda++;
    } while (!gano && t.ronda < grupos.length);
    if (!gano) t.fin = 'perdio';
    else if (t.ronda === grupos.length) t.fin = 'gano';
    saveData();
}

// ====== ENTRAR Y JUGAR ======
// Botón que sale debajo de las dificultades
function botonTorneo(tipo) {
    const { grupos, lugares, trofeo } = TORNEOS[tipo], t = deTorneo(tipo), sigue = t && !t.fin;
    return `<button class="boton grande torneo" onclick="abrirTorneo('${tipo}')"><i class="fa-solid fa-trophy"></i> Torneo<small>${grupos.length} rondas · ${lugares} participantes · Premio: ${TROFEOS.find(x => x.id === trofeo).name}</small>${sigue ? `<em class="guardada">Vas en: ${TORNEOS[tipo].rondas[t.ronda]}</em>` : ''}</button>`;
}
function abrirTorneo(tipo) {
    playSFX('click');
    if (!deTorneo(tipo) || deTorneo(tipo).fin) nuevoTorneo(tipo);
    verTorneo(tipo);
}
function verTorneo(tipo) {
    detenerPartida();
    ['screen-setup', 'partida-modal', 'screen-game', 'screen-mesa', 'game-over-modal'].forEach(id => el(id).classList.add('hidden'));
    el('screen-torneo').classList.remove('hidden');
    ponerHorizontal();
    playBGM('menu');
    pintarTorneo(tipo);
}
function jugarTorneo(tipo) {
    playSFX('click');
    const t = deTorneo(tipo), mode = TORNEOS[tipo].niveles[t.ronda], cuatro = TORNEOS[tipo].grupos[t.ronda] > 2;
    Object.assign(gameState, { torneo: tipo, mode, cuatro });
    el('screen-torneo').classList.add('hidden');
    const g = tomarGuardada(mode, cuatro);
    if (g) showToast('<i class="fa-solid fa-play"></i> Partida reanudada');
    cuatro && !(g && !g.mesa) ? iniciarMesa(mode, g) : initTableGame(mode, false, null, g);
}
const rondaTorneo = () => TORNEOS[gameState.torneo].rondas[deTorneo(gameState.torneo).ronda];
const letreroTorneo = () => gameState.torneo ? `<strong class="font-pixel">Torneo: ${rondaTorneo()}</strong>${pasanEnRonda(gameState.torneo) > 1 ? 'Pasan 2 · ' : ''}` : '';

// La llama triggerGameOver() al terminar una partida del torneo: adapta la ventana final
function finRondaTorneo(gano) {
    const tipo = gameState.torneo, t = deTorneo(tipo), { rondas, trofeo } = TORNEOS[tipo], jugada = rondas[t.ronda], otra = el('btn-play-again');
    avanzarTorneo(tipo, gano);
    const campeon = t.fin === 'gano';
    el('game-over-title').innerText = campeon ? '¡CAMPEÓN!' : gano ? '¡VICTORIA!' : '¡DERROTA!';
    el('game-over-msg').innerText += '\n' + (campeon ? '¡Ganaste el torneo!' : gano ? `Pasas a: ${rondas[t.ronda]}.` : `Quedaste fuera en: ${jugada}. ${t.cuadro.at(-1)[0]} ganó el torneo.`);
    otra.innerText = campeon ? 'Ver premio' : gano ? 'Seguir' : 'Ver torneo';
    otra.onclick = () => { playSFX('click'); verTorneo(tipo); };
    if (campeon) ganarTrofeo(TROFEOS.find(x => x.id === trofeo));
}
function ganarTrofeo(trofeo) {
    if (userData.collection.includes(trofeo.id)) return;
    userData.collection.push(trofeo.id);
    userData.nuevas.push(trofeo.id);
    saveData();
    showToast('<i class="fa-solid fa-trophy"></i> ¡Nuevo trofeo en tu colección!');
    checkAchievements();
}

// ====== EL CUADRO ======
// La mitad de los participantes va de cada lado y avanzan hacia el centro, donde está el premio
function pintarTorneo(tipo) {
    const t = deTorneo(tipo), { nombre, grupos, pasan, rondas, niveles, trofeo } = TORNEOS[tipo], premio = TROFEOS.find(x => x.id === trofeo), cuantos = participantes(tipo);
    const lugar = (r, i) => { // un participante: r = ronda, i = su lugar en esa ronda
        const quien = (t.cuadro[r] || [])[i], sigue = t.cuadro[r + 1];
        const estado = !quien ? 'vacio' : (quien === YO ? 'yo ' : (buscarRival(quien) || {}).jefe ? 'jefe ' : '') + (sigue ? sigue.includes(quien) ? 'paso' : 'fuera' : r && r === t.ronda ? 'nuevo' : '');
        return `<div class="lugar ${estado}" data-quien="${quien || ''}"><div class="foto-lugar"></div><b></b></div>`;
    };
    const lado = derecho => {
        const columnas = grupos.slice(0, -1).map((g, r) => { // las rondas antes de la final
            const mitad = cuantos[r] / 2, desde = derecho ? mitad : 0;
            return `<div class="columna de-${g}">${partirEn(Array.from({ length: mitad }, (_, i) => lugar(r, desde + i)), g).map(p => `<div class="cruce">${p.join('')}</div>`).join('')}</div>`;
        });
        columnas.push(`<div class="columna finalista">${partirEn(Array.from({ length: cuantos.at(-1) }, (_, i) => lugar(grupos.length - 1, i)), cuantos.at(-1) / 2)[derecho ? 1 : 0].join('')}</div>`);
        return (derecho ? columnas.reverse() : columnas).join('');
    };
    const campeon = t.fin && t.cuadro.at(-1)[0];
    el('torneo-titulo').textContent = nombre;
    el('cuadro').className = tipo;
    el('cuadro').innerHTML = `<div class="lado izq">${lado(false)}</div>
        <div class="centro"><div class="premio-cuadro">${renderCardHTML(premio)}</div>${campeon ? '<p>Campeón</p>' + `<div class="lugar paso ${campeon === YO ? 'yo' : ''}" data-quien="${campeon}"><div class="foto-lugar"></div><b></b></div>` : '<p>Premio</p>'}</div>
        <div class="lado der">${lado(true)}</div>`;
    el('cuadro').querySelectorAll('.lugar').forEach(d => {
        const quien = d.dataset.quien, foto = d.firstElementChild, r = buscarRival(quien);
        d.title = d.lastElementChild.textContent = quien === YO ? userData.name : quien;
        if (quien === YO) { foto.innerHTML = avatarHTML(miAvatar()); foto.classList.add(...claseFondo().split(' ')); }
        else if (r) ponerFotoRival(r, foto);
    });
    const info = el('torneo-info'), boton = el('torneo-jugar');
    if (t.fin) {
        info.innerHTML = t.fin === 'gano' ? '<b>¡Ganaste el torneo!</b> Tu premio está en Colección, en Especiales.' : '<b></b> ganó este torneo. ¡Inténtalo otra vez!';
        if (t.fin === 'perdio') info.firstElementChild.textContent = campeon;
        boton.textContent = 'Nuevo torneo';
        boton.onclick = () => abrirTorneo(tipo);
    } else {
        const rivales = miGrupo(tipo).filter(n => n !== YO), nivel = niveles[t.ronda];
        info.innerHTML = `<b>${rondas[t.ronda]}</b> · ${NOMBRE_NIVEL[nivel]}${RASGOS[nivel].visible ? '' : ', sin barras'}${pasan[t.ronda] > 1 ? ` · Pasan ${pasan[t.ronda]} de ${grupos[t.ronda]}` : ''}<br>Contra ${rivales.join(', ').replace(/, ([^,]*)$/, ' y $1')}`;
        boton.textContent = hayGuardada('torneo-' + tipo) ? 'Continuar' : 'Jugar';
        boton.onclick = () => jugarTorneo(tipo);
    }
    pintarFiguras();
    if (t.fin === 'gano' && !t.festejo) festejarTorneo(premio, t);
}
// La primera vez que ves el cuadro ganado, el premio sale en grande
function festejarTorneo(premio, t) {
    t.festejo = true;
    saveData();
    el('torneo-premio-dibujo').innerHTML = renderCardHTML(premio);
    el('torneo-premio-nombre').textContent = premio.name;
    el('torneo-premio-texto').textContent = premio.desc;
    el('torneo-premio').classList.remove('hidden');
    pintarFiguras();
    playSFX('premio-mayor');
    for (let i = 0; i < 7; i++) setTimeout(() => chispas(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .6), 30, 170), i * 260);
}
function cerrarPremio() { playSFX('click'); el('torneo-premio').classList.add('hidden'); }