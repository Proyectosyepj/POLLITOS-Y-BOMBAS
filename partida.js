// ====== LA PARTIDA ======
// Todo lo que pasa en la mesa: rondas, decisiones del rival, resultado, objetos, cartas, efectos y modo Mesa.
// Usa los datos de datos.js y las pantallas de script.js

// ====== PARTIDA: CONTROL DE TIEMPOS Y CLICS ======
// Cada partida tiene un número. Si sales al menú, lo pendiente de la partida vieja se cancela.
class Cancelada extends Error {}
let partida = 0;
let pendiente = null; // función que recibe el botón elegido
// Cada espera es un reloj que la Pausa puede detener y volver a correr
let enPausa = false, animacionesQuietas = [];
const relojes = new Set();
// Ritmo rápido (Opciones): acorta las pausas para leer. Las cortas son de animaciones y se quedan igual
const conRitmo = ms => opciones.ritmo === 'rapido' && ms >= 1200 ? ms * .6 : ms;
const espera = (ms, exacta = false) => {
    const id = partida;
    if (!exacta) ms = conRitmo(ms);
    return new Promise((ok, no) => {
        const reloj = {
            falta: ms, desde: 0, n: 0,
            corre() {
                this.desde = performance.now();
                this.n = setTimeout(() => { relojes.delete(this); id === partida ? ok() : no(new Cancelada()); }, this.falta);
            },
            para() { clearTimeout(this.n); this.falta = Math.max(0, this.falta - (performance.now() - this.desde)); }
        };
        relojes.add(reloj);
        if (!enPausa) reloj.corre();
    });
};
function congelar(si) {
    if (si === enPausa) return;
    enPausa = si;
    relojes.forEach(r => si ? r.para() : r.corre());
    if (si) {
        animacionesQuietas = document.getAnimations().filter(a => a.playState === 'running' && a.effect.target && a.effect.target.closest('#screen-game, #screen-mesa'));
        animacionesQuietas.forEach(a => a.pause());
    } else animacionesQuietas.splice(0).forEach(a => { if (a.effect.target.isConnected) a.play(); });
}
// Todos los botones de la partida llaman a elegir('id')
function elegir(id) {
    if (!pendiente || usandoObjeto || (guiaPermite && guiaPermite !== id)) return;
    const resolver = pendiente;
    pendiente = null;
    if (id !== 'ver') playSFX('click');
    cerrarGuia();
    resolver(id);
}
function pedir(mensaje, botones) {
    setPanel(mensaje, botones.map(b =>
        `<button class="boton ${b.clase || ''}" data-op="${b.id}" onclick="elegir('${b.id}')">${b.icono ? `<i class="fa-solid ${b.icono}"></i> ` : ''}${b.texto}</button>`).join(''));
    return new Promise(ok => pendiente = ok);
}
function detenerPartida() {
    partida++;
    pendiente = null;
    ['pausa-modal', 'salir-modal'].forEach(id => el(id).classList.add('hidden'));
    congelar(false);
    usandoObjeto = false;
    quitarEfectos();
    document.body.classList.remove('poca-vida');
    ocultarObjetos();
    cerrarTutorial();
    cerrarGuia();
}

// ====== PARTIDA GUARDADA ======
// Al salir se puede guardar: queda una por modo (y por nivel en la Historia) y se reanuda al volver a entrar.
// gameState.fase dice en qué va: 'antes' de repartir, 'ronda' (hay cartas en la mesa), 'puntos' (la ronda ya se contó)
// o 'ganada' (venciste al rival de supervivencia y viene otro)
const claveGuardada = (mode, cuatro) => gameState.torneo ? 'torneo-' + gameState.torneo : cuatro ? 'mesa-' + mode : mode === 'historia' ? 'historia-' + gameState.nivel : mode;
const rivalGuardado = g => g.mode === 'historia' ? nivelActual().rival : buscarRival(g.rival);
function guardarPartida() {
    const s = gameState, r = s.round, marcador = m => ({ c: m.c, b: m.b, extra: m.extra }), hayCartas = s.fase === 'ronda';
    const g = {
        mode: s.mode, ronda: s.ronda, fase: s.fase, final: s.final, vistas: [...s.vistas], usados: r.usados || {}, puntos: r.puntos || null,
        rClaim: hayCartas ? r.rClaim : null, acumuladas: fichasAcumuladas, vencidos: rivalesVencidos,
        hab: s.hab || {}, dicho: s.dicho || [], turno: s.turno || 0, objetosUsados: s.objetosUsados || 0, empates: s.empates || 0,
        clasificados: s.clasificados || []
    };
    if (s.mesa) g.mesa = s.mesa.map(j => ({
        rival: j.rival && j.rival.name, vivo: j.vivo, marcador: marcador(j.marcador), rasgos: j.rasgos, huevo: !!j.huevo,
        carta: hayCartas ? j.carta : null, dijo: hayCartas && j.rival ? j.dijo : null
    }));
    else Object.assign(g, { yo: marcador(s.pScore), el: marcador(s.rScore), rival: currentRival.name, rasgos: s.rasgos, cartas: hayCartas ? [r.pCard, r.rCard] : null });
    userData.guardadas[claveGuardada(s.mode, s.cuatro)] = JSON.parse(JSON.stringify(g));
}
// La saca de la lista: una partida guardada se reanuda una sola vez
function tomarGuardada(mode, cuatro) {
    const clave = claveGuardada(mode, cuatro), g = userData.guardadas[clave];
    if (!g) return null;
    delete userData.guardadas[clave];
    saveData();
    if (g.mesa ? mode !== 'historia' && g.mesa.some(j => j.rival && !buscarRival(j.rival)) : !rivalGuardado(g)) return null;
    fichasAcumuladas = g.acumuladas;
    rivalesVencidos = g.vencidos;
    if (g.fase === 'ganada') return null; // sigue la racha, con un rival nuevo
    return g;
}
// Si la ronda guardada ya se había contado, no se juega otra vez: se pasa directo a revisar quién ganó
function rondaYaContada() {
    const g = gameState.reanuda;
    if (!g || g.fase !== 'puntos') return false;
    gameState.reanuda = null;
    gameState.fase = 'puntos';
    Object.assign(gameState.round, { usados: g.usados, puntos: g.puntos });
    return true;
}

// finalista = último rival de la Mesa: conserva su marcador y sus barras, y tú los tuyos
function initTableGame(mode, sigue = false, finalista = null, guardada = null) {
    detenerPartida();
    if (!sigue) playBGM(mode === 'historia' ? musicaNivel() : mode); // entre rivales de supervivencia la música no se corta
    if (mode === 'tutorial') abrirTutorial();
    // c = fichas, b = bombas que le explotaron, extra = vidas ganadas con Corazón de Pollo
    if (!finalista) gameState.pScore = { c: 0, b: 0, extra: 0 };
    gameState.rScore = guardada ? guardada.el : finalista ? finalista.marcador : { c: 0, b: 0, extra: mode === 'historia' ? (nivelActual().vidaJefe || nivelActual().vida) - nivelActual().vida : 0 };
    if (guardada) Object.assign(gameState.pScore, guardada.yo);
    gameState.reanuda = guardada;
    gameState.fase = 'antes';
    gameState.dicho = guardada ? guardada.dicho : [];
    gameState.turno = guardada ? guardada.turno : 0;
    gameState.empates = guardada && guardada.empates || 0;
    gameState.objetosUsados = guardada && guardada.objetosUsados || 0; // para las estrellas de la Historia
    gameState.mesa = null;
    usarTablero('mesa');
    gameState.mode = mode;
    gameState.ronda = guardada ? guardada.ronda : 1;
    el('kato-canje').innerHTML = mode === 'historia' && gameState.nivel > 1 ? fotoKato() : ''; // en el nivel 1 no está junto a la tienda
    gameState.rasgos = guardada ? guardada.rasgos : finalista ? finalista.rasgos : nuevosRasgos(mode);
    gameState.final = guardada ? guardada.final : null;
    if (!finalista) gameState.clasificados = guardada && guardada.clasificados || []; // torneo de Mesa: quienes ya pasaron
    if (!finalista) gameState.vistas = new Set(guardada ? guardada.vistas : []);
    guiaHistorial = [];

    // Jugador
    el('player-display-name').innerText = userData.name || 'Pollito';
    el('player-avatar').className = `w-8 h-8 rounded-lg border-2 border-white flex items-center justify-center text-slate-900 shadow-md ${claseFondo()}`;
    el('player-avatar').innerHTML = avatarHTML(miAvatar(), 'text-sm');

    // Rival
    const otros = gameState.torneo ? rivalesTorneo() : rivalesDe(mode).filter(r => r !== currentRival); // no repite al anterior
    currentRival = guardada ? rivalGuardado(guardada) : finalista ? finalista.rival : mode === 'historia' ? nivelActual().rival : otros[Math.floor(Math.random() * otros.length)];
    ponerFotoRival(currentRival);
    pintarRasgos();
    mostrarObjetivo();
    el('rival-display-name').innerText = currentRival.name;
    el('rival-avatar').innerHTML = `<i class="fa-solid ${currentRival.icon}"></i>`;
    vestirHistoria();

    clearTableSlots();
    setPanel('', '');
    el('mazo').innerHTML = `<div class="mazo-carta">${renderCardBackHTML()}</div>`.repeat(10);
    el('mazo').className = '';
    el('screen-mesa').classList.add('hidden');
    el('screen-game').classList.remove('hidden');
    medirMesa();
    updateScoreBoard();

    (mode === 'historia' ? bucleHistoria() : buclePartida(mode)).catch(e => { if (!(e instanceof Cancelada)) throw e; });
}

// Los rivales saludan al empezar una partida nueva. quienes = [[globo, rival], …]
// "Será un honor jugar con usted" se desbloquea al vencer al último jefe de la Historia. Quien tiene su propio saludo lo dice siempre
async function saludar(quienes) {
    if (!['facil', 'normal', 'dificil'].includes(gameState.mode) || gameState.reanuda) return;
    if (!vencido(FASE_2)) quienes = quienes.filter(([, r]) => r.saludo);
    if (!quienes.length) return;
    await espera(600);
    for (const [id, r] of quienes) { // en Mesa, uno por uno para que las burbujas no se encimen
        decir(id, r.saludo || SALUDO);
        await espera(r.saludo ? 4000 : quienes.length > 1 ? 1700 : 2800);
        decir(id, null);
    }
}
async function buclePartida(mode) {
    if (mode === 'tutorial') await paso(0, 'inicio');
    if (!gameState.cuatro) await saludar([['rival', currentRival]]);

    for (let ronda = gameState.ronda; ; ronda++) {
        gameState.ronda = ronda;
        if (ronda > 1) pintarRasgos(); // en supervivencia se ocultan desde la tercera
        if (!rondaYaContada()) await jugarRonda(ronda);
        if (mode === 'tutorial') {
            await paso(ronda, 'fin');
            if (ronda < 2) continue;
            recordGame('tutorial', true);
            cerrarTutorial();
            el('tutorial-rules-modal').classList.remove('hidden');
            return;
        }
        if (!gameState.final) await rellenarVidas([gameState.pScore, gameState.rScore]);
        const gano = revisarFin();
        mostrarObjetivo();
        if (gano === 'empate' && gameState.cuatro) {
            // Empate con el oponente final de Mesa: juego nuevo entre los dos
            await mostrarCartel('¡Empate!', 'Desempate');
            gameState.pScore = { c: 0, b: 0, extra: 0 };
            return initTableGame(mode, true, { rival: currentRival, marcador: { c: 0, b: 0, extra: 0 }, rasgos: gameState.rasgos });
        } else if ((gano === null || gano === 'empate') && await avisarEmpates()) {
            continue;
        } else if (gano === 'empate') {
            setPanel('¡Empate! Se define en otra ronda.', '');
            await espera(1800);
        } else if (gano && mode === 'supervivencia') {
            // Al ganar pasa solo al siguiente rival; la ventana final solo sale al perder
            const premio = registrarResultado(true);
            gameState.fase = 'ganada';
            playSFX('victoria');
            setPanel(`<b>${mensajeFinal(true)}</b><br>+${premio} ${premio === 1 ? 'ficha' : 'fichas'} · Viene otro rival…`, '');
            mostrarObjetivo();
            await espera(2600);
            return initTableGame(mode, true);
        } else if (gano !== null) return triggerGameOver(gano);
    }
}

let fichasAcumuladas = 0; // supervivencia: se juntan hasta perder o salir

function mostrarObjetivo() {
    if (gameState.mode === 'historia') { el('objetivo').innerHTML = objetivoHistoria(); return el('objetivo').classList.remove('hidden'); }
    const { fichas, vida } = metaActual();
    if (vaMuerteSubita() && !gameState.final) {
        el('objetivo').innerHTML = '<strong class="font-pixel">Muerte súbita</strong>Haz un punto y ganas. Si te explota una bomba, pierdes.';
        return el('objetivo').classList.remove('hidden');
    }
    el('objetivo').innerHTML = (gameState.torneo && !gameState.cuatro ? letreroTorneo() : gameState.cuatro ? '<strong class="font-pixel">Oponente final</strong>' : '') + `Consigue ${fichas} ${fichas === 1 ? 'ficha' : 'fichas'} o haz que el rival explote ${vida} ${vida === 1 ? 'vez' : 'veces'}` +
        (gameState.mode === 'supervivencia' ? `<br><b>Racha: ${rivalesVencidos} · Acumuladas: ${fichasAcumuladas}</b>` : '') +
        (valorRonda() > 1 ? `<br><b>Puntos ${valorRonda() === 2 ? 'dobles' : 'triples'}</b>` : '');
    el('objetivo').classList.toggle('hidden', gameState.mode === 'tutorial');
}
// Mientras carga la foto, o si el rival no tiene, se ve su ícono
function ponerFotoRival(rival, caja = el('foto-rival')) {
    caja.rival = rival;
    caja.innerHTML = `<i class="fa-solid ${rival.icon}"></i>`;
    if (!rival.foto) return;
    const img = new Image();
    img.alt = rival.name;
    img.onload = () => { if (caja.rival === rival) caja.replaceChildren(img); };
    if (rival.respaldo) img.onerror = () => { img.onerror = null; img.src = `assests/imagenes/${rival.respaldo}.png`; };
    img.src = `assests/imagenes/${encodeURI(rival.foto)}.png`;
}
function updateScoreBoard() {
    ['screen-game', 'screen-mesa'].forEach(id => el(id).classList.toggle('pagan-rojas', pagoDe(gameState.mode).color === 'roja'));
    const m = metaActual();
    avisarPocaVida(m.vida, gameState.pScore);
    if (gameState.mesa) return gameState.mesa.forEach(j => pintarMarcador(j.id, j.marcador, j.rival && j.rival.meta ? { ...m, fichas: j.rival.meta } : m)); // los guardias de la Historia tienen su meta
    pintarMarcador('jugador', gameState.pScore, m);
    pintarMarcador('rival', gameState.rScore, m);
}
// Con poca vida parpadea el botón de Objetos; en el Modo Historia, la tienda de Kato (en su Mesa se entra por Objetos)
function avisarPocaVida(vida, { b, extra }) {
    const total = vida + extra, queda = total - b, poca = total > 1 && queda > 0 && queda <= Math.max(1, Math.floor(vida / 3));
    document.body.classList.toggle('poca-vida', poca);
}
function pintarMarcador(quien, { c, b, extra }, meta) {
    const vida = meta.vida + extra, queda = Math.max(0, vida - b), barra = el('vida-' + quien), fichas = el('fichas-' + quien);
    barra.className = 'vida' + (queda <= 1 && vida > 1 ? ' critica' : '');
    barra.setAttribute('aria-label', `Vida ${queda} de ${vida}`);
    barra.innerHTML = '<i class="fa-solid fa-heart"></i>' + Array.from({ length: vida }, (_, i) => `<span class="${i < queda ? 'llena' : ''}"></span>`).join('');
    fichas.setAttribute('aria-label', `${c} de ${meta.fichas} fichas`);
    fichas.innerHTML = Array.from({ length: Math.max(meta.fichas, c) }, (_, i) => `<span class="${i < c ? 'ganada' : ''}"></span>`).join('');
}

let rivalesVencidos = 0; // de la racha actual de supervivencia
// Supervivencia empieza con 3 divisiones y suma 1 cada 2 rivales vencidos, hasta 10.
// Desde la tercera ronda con el mismo rival, sus barras dejan de verse
function reglasRasgos(mode = gameState.mode) {
    if (mode === 'historia') return barrasHistoria();
    if (mode !== 'supervivencia') return RASGOS[mode];
    const max = Math.min(10, 3 + Math.floor(rivalesVencidos / 2));
    return { max, desde: 1, hasta: max, piso: 1, tope: max, visible: gameState.ronda < 3 };
}
function nuevosRasgos(mode) {
    if (mode === 'historia') return { cred: nivelActual().cred, conf: nivelActual().conf };
    const cfg = reglasRasgos(mode), azar = () => cfg.desde + Math.floor(Math.random() * (cfg.hasta - cfg.desde + 1));
    return { cred: azar(), conf: azar() };
}
// Al terminar la ronda, el rival ajusta sus barras con lo que descubrió. Con cada una sube o baja 1.
// ¿Esa carta hizo efecto en ese lado? Si se desactivó no, y entonces ninguna barra cambia.
// golpe y sinDano = la bomba sí le llegó al jefe, aunque su habilidad evitó el daño
const hizoEfecto = (res, carta) => !!(res.points || res.golpe || res.sinDano) && (!res.activas || res.activas.includes(carta));
// Cada barra se mueve por su lado y solo cuentan las cartas del intercambio. cuentas = [tú, rival]
function ajustarRasgos(cuentas) {
    const { pCard, rCard, pClaim, rClaim, pAction: teQuedaste, rAction: seQuedo } = gameState.round;
    const cred = cambioCred(pClaim, pCard, seQuedo, hizoEfecto(cuentas[seQuedo ? 1 : 0], pCard));
    if (cred) moverRasgo('cred', cred);
    const conf = cambioConf(rClaim, rCard, !teQuedaste, hizoEfecto(cuentas[teQuedaste ? 0 : 1], rCard));
    if (conf) moverRasgo('conf', conf);
}
// CREDIBILIDAD: qué tanto cree lo que le dicen, con la carta que recibió. Al ver la carta nota si era cierto:
// la verdad la sube y la mentira la baja. Excepción: si le dijeron bomba, la regresó y era pollito, también sube
function cambioCred(dijo, carta, seLaQuedo, efecto) {
    if (!efecto) return 0;
    return dijo === carta.type || (carta.type === 'pollito' && !seLaQuedo) ? 1 : -1;
}
// CONFIANZA, con la carta que entregó y aunque nadie le haya preguntado. Repite lo que le funciona:
// le salió bien si recuperó su pollito o si su bomba le explotó al otro; mal si regaló su pollito o su bomba le explotó a él.
// Verdad que sale bien o mentira que sale mal: sube. Mentira que sale bien o verdad que sale mal: baja
function cambioConf(dijo, carta, regreso, efecto) {
    if (!efecto) return 0;
    const salioBien = (carta.type === 'pollito') === regreso;
    return (dijo === carta.type) === salioBien ? 1 : -1;
}
function pintarRasgos() {
    const cfg = reglasRasgos(), visible = !!cfg && cfg.visible;
    el('rasgos').classList.toggle('hidden', !visible);
    if (!visible) return;
    ['cred', 'conf'].forEach(k => {
        const valor = gameState.rasgos[k], barra = el('rasgo-' + k).querySelector('.barra');
        barra.setAttribute('aria-label', `${valor} de ${cfg.max}`);
        barra.innerHTML = Array.from({ length: cfg.max }, (_, i) => `<span class="${i < valor ? 'llena' : ''}"></span>`).join('');
        barra.nextElementSibling.textContent = tipoRasgo(k, valor, cfg.max);
    });
}
// A cuánto llega una barra. Algunos jefes la tienen fija o "salta": si baja de 2 sube a 6 y si sube de 5 baja a 1
function siguienteRasgo(cfg, antes, cambio) {
    if (cfg.fijas) return antes;
    const nuevo = antes + cambio;
    if (cfg.salta) return nuevo < 2 ? 6 : nuevo > 5 ? 1 : nuevo;
    return Math.min(cfg.tope, Math.max(cfg.piso, nuevo));
}
function moverRasgo(cual, cambio) {
    const cfg = reglasRasgos();
    const antes = gameState.rasgos[cual], nuevo = siguienteRasgo(cfg, antes, cambio);
    if (nuevo === antes) return;
    gameState.rasgos[cual] = nuevo;
    pintarRasgos();
    if (!cfg.visible) return;
    const caja = el('rasgo-' + cual), flecha = document.createElement('em');
    flecha.className = nuevo > antes ? 'sube' : 'baja';
    flecha.textContent = nuevo > antes ? '▲' : '▼';
    caja.firstElementChild.append(flecha);
    setTimeout(() => flecha.remove(), 2600);
    sacudir(caja);
}

// ====== UNA RONDA COMPLETA ======
async function jugarRonda(ronda) {
    const r = gameState.round;
    gameState.fase = 'antes';
    clearTableSlots();
    setPanel('Barajando…', '');
    await animarBarajeo();

    prepararMazo(ronda);
    setPanel('Repartiendo…', '');
    const naipeMio = await repartir();
    await paso(ronda, 'reparto');
    await habilidad('alRepartir');

    await faseMencion(ronda, naipeMio);

    // Intercambio: tu carta pasa al rival y la suya a ti
    ocultarObjetos();
    decir('rival', null); decir('jugador', null);
    setPanel('Intercambiando…', '');
    await intercambiar();
    if (r.usados.lupa) await mirarConLupa(); // la usaste antes de recibirla
    await habilidad('alCambiar');

    const meQuedo = await (habilidad('alDecidir') || faseDecision(ronda)); // con el Caldo se decide sobre 2 cartas
    await resolverRonda(meQuedo, decidirAccionRival());
}

// El rival decide qué decirte la primera vez que hace falta: así el Contrato sirve antes de preguntarle
const mencionRival = () => gameState.round.rClaim = gameState.round.rClaim || decidirMencionRival();

function prepararMazo(ronda) {
    const mazo = [...POLLITO_CARDS.map(c => ({ ...c, type: 'pollito' })), ...BOMBA_CARDS.map(c => ({ ...c, type: 'bomba' }))];
    for (let i = mazo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
    }
    gameState.deck = mazo;
    // Partida reanudada: se reparten las mismas cartas y siguen puestos los objetos que ya habías usado
    const g = gameState.reanuda;
    gameState.reanuda = null;
    gameState.fase = 'ronda';
    if (gameState.mesa) return g;
    // En el tutorial la ronda 1 es de pollitos y la 2 de bombas
    const sacar = () => {
        if (gameState.mode !== 'tutorial') return mazo.pop();
        const tipo = ronda === 1 ? 'pollito' : 'bomba';
        return mazo.splice(mazo.findIndex(c => c.type === tipo), 1)[0];
    };
    const [pCard, rCard] = g && g.cartas || (() => { const jefe = () => habilidad('cartaNueva'), mia = jefe() || tocaEspecial() || sacar(); return [mia, jefe() || tocaEspecial(mia.id) || sacar()]; })();
    const { usados, rClaim } = g && g.cartas ? g : { usados: {}, rClaim: null };
    gameState.round = Object.assign(gameState.round, { pCard, rCard, pClaim: null, rClaim, pAction: null, rAction: null, usados, intercambiadas: false });
    pintarActivos();
}

// Tira los dados para cada carta repartida; nunca salen dos especiales iguales en la misma ronda
function tocaEspecial(yaSalio) {
    if (gameState.mode === 'tutorial' || (enHistoria() && nivelActual().sinEspeciales)) return null;
    let dado = Math.random();
    const carta = ESPECIALES.find(c => (dado -= c.prob) < 0);
    if (carta && carta.especial === 'huevo' && gameState.mode === 'historia') return null; // ganaría el nivel de golpe
    return carta && carta.id !== yaSalio ? { ...carta } : null;
}
// Explica abajo las especiales que salen por primera vez en la partida. Devuelve true si hubo alguna
function explicarEspeciales(cartas) {
    const nuevas = cartas.filter(c => c.especial && !gameState.vistas.has(c.id));
    if (!nuevas.length) return false;
    nuevas.forEach(c => gameState.vistas.add(c.id));
    el('aviso-especial').innerHTML = nuevas.map(c => `<p><i class="fa-solid ${c.icon}"></i> <b>${c.name}:</b> ${c.desc}</p>`).join('');
    el('aviso-especial').classList.remove('hidden');
    return true;
}
// El sonido de una carta especial suena una sola vez: la primera vez que tú la levantas
function sonarEspecial(cartas) {
    cartas.filter(c => c.especial && !c.sono).forEach(c => { c.sono = true; playSFX(c.especial); });
}
const ocultarAviso = () => el('aviso-especial').classList.add('hidden');

const tuCartaEs = tipo => tipo === 'pollito' ? 'un pollito' : 'una bomba';

// El rival pregunta, tú miras tu carta y decides qué decir
async function faseMencion(ronda, naipe) {
    const r = gameState.round, real = r.pCard.type, otro = real === 'pollito' ? 'bomba' : 'pollito';
    let vista = false;
    decir('rival', '¿Qué carta tienes?');
    while (true) {
        const botones = [];
        if (vista) botones.push(
            { id: 'verdad', texto: `Verdad: ${nombreTipo(real)}`, clase: 'verde' + (r.pClaim === real ? ' elegido' : '') },
            { id: 'mentira', texto: `Mentira: ${nombreTipo(otro)}`, clase: 'morado' + (r.pClaim === otro ? ' elegido' : '') });
        if (r.pClaim) botones.push({ id: 'cambiar', texto: 'Intercambiar cartas', icono: 'fa-right-left', clase: 'oro pulso' });
        const respuesta = pedir(vista ? '¿Qué piensas decir?' : 'Primero revela tu carta', botones);
        el('btn-ver-texto').textContent = vista ? 'Volver a ver' : 'Revelar carta';
        el('btn-ver').classList.remove('hidden');
        mostrarBotonObjetos();
        await paso(ronda, !vista ? 'ver' : !r.pClaim ? 'mencion' : 'cambiar');

        const op = await respuesta;
        if (op === 'ver') {
            el('btn-ver').classList.add('hidden');
            setPanel(`Tu carta es: <b>${r.pCard.especial ? r.pCard.name : nombreTipo(real)}</b>`, '');
            voltear(naipe, true);
            sonarEspecial([r.pCard]);
            unlockCards([r.pCard]);
            await espera(explicarEspeciales([r.pCard]) ? 4500 : 1800);
            ocultarAviso();
            await habilidad('alRevelar', naipe);
            voltear(naipe, false);
            vista = true;
        } else if (op === 'cambiar') {
            el('btn-ver').classList.add('hidden');
            return;
        } else {
            r.pClaim = op === 'verdad' ? real : otro;
            decir('jugador', `Tengo ${tuCartaEs(r.pClaim)}`);
            decir('rival', null);
            setPanel('', '');
            await espera(700);
            decir('rival', 'Es hora de intercambiar las cartas');
        }
    }
}

// Ya con la carta del rival: preguntar, recordar, quedarse o aventar
async function faseDecision(ronda) {
    const r = gameState.round;
    r.intercambiadas = true;
    let mensaje = '¿Qué haces con la carta que recibiste?', pregunto = false, recordo = false;
    while (true) {
        const respuesta = pedir(mensaje, [
            { id: 'quedar', texto: 'Quedarse con la carta', icono: 'fa-hand', clase: 'azul' },
            { id: 'aventar', texto: 'Aventar carta', icono: 'fa-share', clase: 'rojo' },
            { id: 'preguntar', texto: 'Preguntar al rival', icono: 'fa-comment' }
        ]);
        el('btn-recordar').classList.remove('hidden');
        mostrarBotonObjetos();
        await paso(ronda, !pregunto ? 'preguntar' : !recordo && ronda === 1 ? 'recordar' : 'decision');

        const op = await respuesta;
        if (op === 'preguntar') {
            pregunto = true;
            decir('rival', habilidad('alPreguntar') || `Yo te entregué ${tuCartaEs(mencionRival())}`);
        } else if (op === 'recordar') {
            recordo = true;
            mensaje = `La carta que tiene el rival es: <b>${nombreTipo(r.pCard.type)}</b>`;
        } else {
            el('btn-recordar').classList.add('hidden');
            ocultarObjetos();
            return op === 'quedar';
        }
    }
}

// ====== DECISIONES DEL RIVAL ======
// Siempre actúa con lógica: quiere quedarse con los pollitos y que las bombas sean tuyas.
// Las barras solo deciden, por probabilidad, si es sincero contigo y si te cree.

// Qué te dice de la carta que te dio. Le conviene mentir: si era pollito dirá "bomba" para que se lo
// regreses, y si era bomba dirá "pollito" para que te la quedes. La confianza es la probabilidad de que no mienta
function decidirMencionRival() {
    const { rCard } = gameState.round, { rasgos, mode } = gameState;
    const leConviene = rCard.type === 'pollito' ? 'bomba' : 'pollito';
    return Math.random() < rasgos.conf / reglasRasgos(mode).max ? rCard.type : leConviene;
}
// Qué hace con la carta que le diste. La credibilidad es la probabilidad de que te crea;
// si no te cree, piensa que es lo contrario. true = se la queda (cree que es pollito), false = te la avienta
function decidirAccionRival() {
    const { pClaim } = gameState.round, { rasgos, mode } = gameState;
    const yaSabe = habilidad('decide'); // algunos jefes ya saben qué hacer
    if (yaSabe !== undefined) return yaSabe;
    const teCree = Math.random() < rasgos.cred / reglasRasgos(mode).max;
    const creeQueEs = teCree ? pClaim : pClaim === 'pollito' ? 'bomba' : 'pollito';
    return creeQueEs === 'pollito';
}

// ====== RESULTADO ======
async function resolverRonda(meQuedo, elSeQueda) {
    const r = gameState.round;
    mencionRival(); // si no le preguntaste, aquí decide si te habría mentido: su confianza también aprende de eso
    r.pAction = meQuedo;
    // Escudo: si te la avienta, se queda con él. Imán: si se la queda, regresa a ti
    const choque = r.usados.escudo && !elSeQueda ? ['escudo', '¡Tu escudo la rechazó! Se queda con el rival.']
        : r.usados.iman && elSeQueda ? ['iman', '¡Tu imán la atrajo! La carta regresa a ti.'] : null;
    r.rAction = choque ? !elSeQueda : elSeQueda;
    const suyo = habilidad('defiende', meQuedo); // el objeto de Noir
    if (suyo) r.pAction = !meQuedo;
    const extra = habilidad('extras') || {}; // las cartas de más del Caldo
    const tuya = extra.suya && !elSeQueda && !choque; // te avienta también su carta extra
    // Los puntos se cuentan desde ya y lo demás es animación: así, si pausas y sales a media jugada, el resultado no cambia
    const meta = metaActual(), valor = valorRonda(), fichasAntes = [gameState.pScore.c, gameState.rScore.c];
    const cuentas = [[r.pAction && r.rCard, !r.rAction && r.pCard], [r.rAction && r.pCard, !r.pAction && r.rCard]].map((c, i) => {
        const cartas = [...c, ...(i ? [!tuya && extra.suya, extra.seVa && extra.mia] : [tuya && extra.suya, !extra.seVa && extra.mia])].filter(Boolean), res = habilidad('cuenta', cartas, i === 1) || conValor(evalCards(cartas), valor);
        contarPuntos(i ? gameState.rScore : gameState.pScore, res, meta);
        if (res.efectos.includes('huevo')) gameState.final = { gano: !i, causa: 'huevo' };
        if (res.efectos.includes('nuclear')) gameState.final = { gano: !!i, causa: 'nuclear' };
        return res;
    });
    r.puntos = cuentas.map(c => c.points);
    r.golpe = cuentas[1].golpe; // bomba que no le hizo daño al jefe
    contarEmpate(...r.puntos);
    gameState.fase = 'puntos';
    setPanel('', '');
    decir('jugador', extra.mia && meQuedo === !!extra.seVa ? 'Te aviento una' : extra.mia ? (meQuedo ? 'Me quedo con las dos' : 'Te aviento las dos') : meQuedo ? 'Yo me la quedo' : 'Yo te la aviento');
    decir('rival', extra.suya ? (elSeQueda ? 'Me quedo con todas' : 'Te las aviento todas') : elSeQueda ? 'Yo me la quedo' : 'Yo te la aviento');
    await espera(900);

    const [suya, mia] = huecos();
    if (choque) {
        elSeQueda = !elSeQueda;
        setPanel(`<b>${choque[1]}</b>`, '');
        playSFX(choque[0]);
        sacudir(suya.firstElementChild);
        await espera(1300);
    }
    if (suyo) {
        meQuedo = !meQuedo;
        setPanel(`<b>${suyo[1]}</b>`, '');
        playSFX(suyo[0]);
        sacudir(mia.firstElementChild);
        await espera(1300);
    }
    const regresan = [!elSeQueda && suya.children[0], tuya && suya.children[1]].filter(Boolean), seVan = [!meQuedo && mia.children[0], extra.seVa && mia.children[1]].filter(Boolean);
    if (regresan.length || seVan.length) await mover(() => {
        suya.append(...seVan);
        mia.append(...regresan);
    });
    await espera(500);
    habilidad('alMostrar');

    // Se voltean solas
    const lados = [[mia, 'jugador', gameState.pScore], [suya, 'rival', gameState.rScore]]
        .map(([hueco, quien, marcador], i) => ({ naipes: [...hueco.children], quien, marcador, res: cuentas[i] }));
    lados.forEach(l => l.naipes.forEach(n => voltear(n, true)));
    sonarEspecial(lados[0].naipes.map(n => n.carta)); // solo las de tu lado que no habías visto
    unlockCards([r.pCard, r.rCard, extra.mia, extra.suya].filter(Boolean));
    await espera(explicarEspeciales([r.pCard, r.rCard]) ? 4200 : 1100);

    // Pollito vibra, bomba explota, los dos juntos vibran un segundo y se detienen
    const sonidos = new Set();
    lados.forEach(({ naipes, res }) => {
        if (!naipes.length) return;
        sonidos.add(res.points > 0 ? 'punto' : res.points < 0 ? 'explosion' : 'desactivacion');
        if (res.efectos.includes('nuclear')) destelloNuclear();
        naipes.forEach(n => res.points < 0 && (!res.activas || res.activas.includes(n.carta)) ? explotarNaipe(n) : n.classList.add('vibrando')); // las anuladas no explotan
    });
    sonidos.forEach(playSFX);
    setPanel(`Tú: <b>${lados[0].res.msg}</b><br>Rival: <b>${lados[1].res.msg}</b>`, '');
    await espera(1000);
    lados.forEach(l => l.naipes.forEach(n => n.classList.remove('vibrando')));
    await espera(500);

    // Desaparecen y el marcador muestra los puntos
    lados.forEach(({ naipes, quien, res }) => {
        naipes.forEach(n => n.classList.add('desaparece'));
        if (naipes.length) puntosFlotantes(quien, res.points);
        if (res.points < 0) sacudir(el('vida-' + quien));
    });
    updateScoreBoard();
    lados.forEach((l, i) => lanzarFichas(l.quien, fichasAntes[i]));
    if (lados.some((l, i) => l.marcador.c > fichasAntes[i])) playSFX('ficha');
    ajustarRasgos(cuentas);
    await espera(2000);
    ocultarAviso();
}

// Ronda doble o triple: multiplica los puntos y lo dice en el resultado
function conValor(res, valor) {
    if (valor === 1 || !res.points) return res;
    return { ...res, points: res.points * valor, msg: res.msg.replace(/^([+-])(\d+)/, (_, signo, n) => signo + n * valor) + (valor === 2 ? ' · Doble' : ' · Triple') };
}
// En muerte súbita gana quien sume un punto y pierde a quien le explote una bomba
function contarEmpate(mios, suyos) {
    if (!hayDesempate()) return;
    if (mios === suyos) { gameState.empates++; return; }
    if (vaMuerteSubita() && !gameState.final) gameState.final = { gano: mios > suyos, causa: 'subita', bomba: mios < 0 || suyos < 0 };
    gameState.empates = 0;
}
async function avisarEmpates() {
    if (!hayDesempate() || gameState.empates < EMPATES_DOBLE) return false;
    const subita = vaMuerteSubita(), valor = valorRonda();
    mostrarObjetivo();
    await mostrarCartel(`¡${gameState.empates} empates seguidos!`, subita ? 'Muerte súbita' : valor === 2 ? 'Puntos dobles' : 'Puntos triples');
    return true;
}

// El pollito suma ficha. La bomba solo quita vida: las fichas que ya ganaste se quedan contigo
function contarPuntos(marcador, res, meta) {
    if (res.points > 0) marcador.c += res.points;
    else marcador.b -= res.points;
    marcador.extra += res.vidas;
    if (res.points > 0 && enHistoria() && marcador === gameState.pScore) historia.fichas.amarilla += res.points; // también van a tu montón
    if (res.efectos.includes('huevo')) marcador.c = Math.max(marcador.c, meta.fichas);
    if (res.efectos.includes('nuclear')) marcador.b = meta.vida + marcador.extra;
}

// Suma las cartas de un lado. Con cartas contrarias (total 0) se desactivan y las especiales no hacen efecto
function evalCards(cartas) {
    const nada = msg => ({ points: 0, vidas: 0, efectos: [], msg });
    if (!cartas.length) return nada('Sin cartas (0)');
    // Cada pollito se desactiva con una bomba (primero las especiales). En Mesa puede sobrar una carta: esa sí cuenta
    const de = t => cartas.filter(c => c.type === t).sort((a, b) => !!b.especial - !!a.especial);
    const pollitos = de('pollito'), bombas = de('bomba'), pares = Math.min(pollitos.length, bombas.length);
    if (pares) {
        const sobran = [...pollitos.slice(pares), ...bombas.slice(pares)];
        if (!sobran.length) return nada('Desactivación (0)');
        const res = evalCards(sobran);
        return { ...res, activas: sobran, msg: `${res.msg} · 1 par desactivado` };
    }
    const peso = c => c.x2 ? 2 : 1; // objeto Multiplicador
    const especiales = cartas.filter(c => c.especial), efectos = especiales.map(c => c.especial);
    const n = cartas.reduce((s, c) => s + peso(c), 0) * (efectos.includes('dobles') || efectos.includes('mellizas') ? 2 : 1);
    const pollito = cartas[0].type === 'pollito';
    const base = pollito ? `+${n} ${n > 1 ? 'Pollitos' : 'Pollito'}` : `-${n} ${n > 1 ? 'Bombas' : 'Bomba'}`;
    return {
        points: pollito ? n : -n, efectos,
        vidas: especiales.reduce((s, c) => s + (c.especial === 'corazon' ? peso(c) : 0), 0),
        msg: [base, ...especiales.map(c => c.name)].join(' · ')
    };
}

// ====== OBJETOS EN LA PARTIDA ======
let usandoObjeto = false;
const miNaipe = () => el(gameState.mesa ? 'hueco-m0' : 'player-card-slot').firstElementChild;
// En Mesa, el Regalo es para quien recibe tu carta y el Contrato para quien te da la suya
const rasgosPara = id => !gameState.mesa ? gameState.rasgos : (id === 'regalo' ? recibeDe : leDaA)(gameState.mesa[0]).rasgos;
// En la historia se juntan los objetos comprados ahí con los de la tienda normal
const cuantosObjetos = id => (userData.objetos[id] || 0) + (gameState.mode === 'historia' ? historia.objetos[id] || 0 : 0);
const totalObjetos = () => OBJETOS.reduce((s, o) => s + cuantosObjetos(o.id), 0);
function mostrarBotonObjetos() {
    if (gameState.mode === 'tutorial' || (enHistoria() && nivelActual().sinObjetos)) return;
    el('objetos-total').textContent = totalObjetos();
    el('btn-objetos').classList.remove('hidden');
    el('btn-canjear').classList.toggle('hidden', gameState.mode !== 'historia');
}
function ocultarObjetos() {
    ['btn-objetos', 'objetos-modal', 'btn-canjear', 'tienda-kato'].forEach(id => el(id).classList.add('hidden'));
}
function pintarActivos() {
    const u = gameState.round.usados || {};
    document.querySelectorAll('.objetos-activos').forEach(caja => caja.innerHTML = OBJETOS.filter(o => u[o.id]).map(o => `<i class="fa-solid ${o.icon}" title="${o.name}"></i>`).join(''));
}
// Devuelve por qué no se puede usar ahora, o '' si sí se puede
function impedimento(id) {
    const { usados } = gameState.round, cfg = reglasRasgos();
    if (!cuantosObjetos(id)) return 'No tienes';
    if (usados[id]) return 'Ya lo usaste en esta ronda';
    if ((id === 'escudo' && usados.iman) || (id === 'iman' && usados.escudo)) return 'No se combina con ' + (id === 'escudo' ? 'el imán' : 'el escudo');
    const rasgo = { regalo: 'cred', contrato: 'conf' }[id];
    if (rasgo && cfg.fijas) return 'Sus barras no se mueven';
    if (rasgo && cfg.visible && rasgosPara(id)[rasgo] >= cfg.max) return 'Su barra ya está llena';
    if (id === 'contrato' && gameState.round.rClaim) return 'Ya te dijo qué carta te dio';
    return '';
}
function abrirObjetos() {
    if (!pendiente || usandoObjeto) return;
    playSFX('click');
    el('objetos-lista').innerHTML = totalObjetos() ? OBJETOS.filter(o => cuantosObjetos(o.id)).map(o => {
        const no = impedimento(o.id);
        return `<div class="articulo"><div class="articulo-dibujo"><i class="fa-solid ${o.icon}"></i></div><b>${o.name} ×${cuantosObjetos(o.id)}</b><small>${no || (gameState.mesa && DESC_MESA[o.id]) || o.desc}</small><button class="boton oro" onclick="usarObjeto('${o.id}')" ${no ? 'disabled' : ''}>Usar</button></div>`;
    }).join('') : '<p>No tienes objetos. Cómpralos en la Tienda con las fichas que ganes jugando.</p>';
    if (enHistoria() && gameState.mesa) el('objetos-lista').insertAdjacentHTML('beforeend', '<button class="boton oro ir-con-kato" onclick="abrirTiendaKato()"><i class="fa-solid fa-store"></i> Tienda de Kato</button>');
    el('objetos-modal').classList.remove('hidden');
}
function cerrarObjetos() { playSFX('click'); el('objetos-modal').classList.add('hidden'); }

async function usarObjeto(id) {
    if (!pendiente || usandoObjeto || impedimento(id)) return;
    const r = gameState.round;
    (gameState.mode === 'historia' && historia.objetos[id] ? historia : userData).objetos[id]--;
    r.usados[id] = true;
    gameState.objetosUsados++;
    saveData();
    el('objetos-modal').classList.add('hidden');
    el('objetos-total').textContent = totalObjetos();
    pintarActivos();
    playSFX('objeto');
    showToast(`<i class="fa-solid ${OBJETOS.find(o => o.id === id).icon}"></i> ¡Usaste ${OBJETOS.find(o => o.id === id).name}!`);
    if (id === 'vida') { gameState.pScore.extra++; updateScoreBoard(); sacudir(el(gameState.mesa ? 'vida-m0' : 'vida-jugador')); }
    if (id === 'multiplicador') {
        const naipe = miNaipe();
        naipe.carta.x2 = true;
        naipe.classList.add('potenciada');
    }
    if (id === 'regalo' || id === 'contrato') {
        const cual = id === 'regalo' ? 'cred' : 'conf';
        gameState.mesa ? moverRasgoMesa((id === 'regalo' ? recibeDe : leDaA)(gameState.mesa[0]), cual, 2) : moverRasgo(cual, 2);
    }
    if (id === 'lupa' && r.intercambiadas) {
        usandoObjeto = true;
        try { await mirarConLupa(); usandoObjeto = false; }
        catch (e) { if (!(e instanceof Cancelada)) throw e; }
    }
}
async function mirarConLupa() {
    const naipe = miNaipe();
    voltear(naipe, true);
    sonarEspecial([naipe.carta]);
    unlockCards([naipe.carta]);
    await espera(explicarEspeciales([naipe.carta]) ? 4500 : 2200);
    ocultarAviso();
    voltear(naipe, false);
    await espera(600);
}

// Si a todos les explotó una bomba y se quedaron sin vida a la vez, cada quien recupera 1 y la partida sigue
async function rellenarVidas(marcadores) {
    const { vida } = metaActual();
    if (marcadores.some(s => vida + s.extra - s.b > 0)) return false;
    marcadores.forEach(s => s.b = vida + s.extra - 1);
    updateScoreBoard();
    setPanel('¡Empate! Cada quien recupera 1 vida.', '');
    await espera(2200);
    return true;
}
// true = ganaste, false = perdiste, 'empate' = los dos llegaron igual, null = sigue la partida
function revisarFin() {
    if (gameState.final) return gameState.final.gano;
    const m = metaActual(), p = gameState.pScore, r = gameState.rScore;
    const vida = s => m.vida + s.extra - s.b;
    const gano = p.c >= m.fichas || vida(r) <= 0, perdio = r.c >= m.fichas || vida(p) <= 0;
    if (gano !== perdio) return gano;
    if (!gano) return null;
    // Llegaron al mismo tiempo: gana quien quedó con más fichas y vida
    const ventaja = gameState.cuatro ? p.c - r.c : p.c + vida(p) - r.c - vida(r); // en Mesa solo cuentan las fichas
    return ventaja ? ventaja > 0 : 'empate';
}
function mensajeFinal(gano) {
    const causa = gameState.final && gameState.final.causa, m = metaActual();
    const exploto = s => m.vida + s.extra - s.b <= 0;
    if (causa === 'subita') return 'Muerte súbita: ' + (gameState.final.bomba ? (gano ? 'al rival le explotó una bomba.' : 'te explotó una bomba.') : gano ? 'hiciste el punto primero.' : 'el rival hizo el punto primero.');
    if (gano) return causa === 'huevo' ? '¡Te quedaste con el Huevo Dorado!' : causa === 'nuclear' ? '¡Al rival le explotó la Bomba Nuclear!'
        : exploto(gameState.rScore) ? '¡Hiciste explotar al rival!' : 'Has conseguido más fichas que el rival.';
    return causa === 'huevo' ? 'El rival se quedó con el Huevo Dorado.' : causa === 'nuclear' ? 'Te explotó la Bomba Nuclear.'
        : exploto(gameState.pScore) ? 'Has explotado.' : 'El rival consiguió más fichas que tú.';
}

// Guarda el resultado y paga las fichas amarillas con las que terminaste. Devuelve cuántas fueron
function registrarResultado(isWin) {
    const m = gameState.mode, s = userData.stats, { color, vale } = pagoDe(m), premio = gameState.pScore.c * vale;
    userData.extra[isWin ? 'ganadas' : 'perdidas']++;
    // Racha de supervivencia = partidas ganadas sin perder desde que entraste (o desde la partida guardada)
    if(m === 'supervivencia') s.super = isWin ? ++rivalesVencidos : 0;
    else if(gameState.torneo) ; // el torneo no cuenta como victoria de esa dificultad
    else if(isWin) { s[gameState.cuatro ? 'mesa' : m]++; if(gameState.cuatro) s.mesaPor[m]++; }
    s.superStreak = Math.max(s.superStreak, s.super);
    userData.fichas[color] += premio;
    if(m === 'supervivencia') fichasAcumuladas += premio;
    saveData();
    updateGlobalPoints();
    recordGame(gameState.torneo ? 'torneo' : gameState.cuatro ? 'mesa' : m, isWin);
    return premio;
}

const partidasGanadas = n => `${n} ${n === 1 ? 'partida ganada' : 'partidas ganadas'}`;
function triggerGameOver(isWin, mensaje = mensajeFinal(isWin)) {
    const m = gameState.mode, cuatro = gameState.cuatro, sobrevive = m === 'supervivencia', premio = registrarResultado(isWin);
    const mod = el('game-over-modal');
    el('game-over-title').innerText = isWin ? '¡VICTORIA!' : '¡DERROTA!';
    el('game-over-title').className = `text-2xl font-pixel ${isWin?'text-emerald-400':'text-rose-500'}`;
    el('game-over-msg').innerText = mensaje;
    el('game-over-rewards').innerText = sobrevive ? `Racha: ${partidasGanadas(rivalesVencidos)}\nMejor racha: ${partidasGanadas(userData.stats.superStreak)}\nFichas acumuladas: ${fichasAcumuladas}`
        : premio ? `+${premio} ${premio === 1 ? 'ficha ' + pagoDe(m).color : 'fichas ' + pagoDe(m).color + 's'} para la Tienda` : '';
    fichasAcumuladas = rivalesVencidos = 0;
    el('btn-menu-final').innerText = sobrevive ? 'Salir' : 'Menú';
    el('btn-menu-final').onclick = returnToMenu;
    el('btn-menu-final').classList.remove('hidden');
    el('btn-play-again').innerText = 'Jugar de Nuevo';
    el('salir-modal').classList.add('hidden');
    playSFX(isWin ? 'victoria' : 'derrota');
    el('btn-play-again').onclick = () => { playSFX('click'); mod.classList.add('hidden'); startGame(m, cuatro); };
    if (gameState.torneo) finRondaTorneo(isWin);
    mod.classList.remove('hidden');
}

function closeTutorialRules() {
    playSFX('click');
    document.getElementById('tutorial-rules-modal').classList.add('hidden');
    returnToMenu();
}

// ====== CARTAS EN LA MESA ======
const nombreTipo = t => t === 'pollito' ? 'Pollito' : 'Bomba';
const huecos = () => [el('rival-card-slot'), el('player-card-slot')];

// Tamaño de las cartas según el espacio real de la mesa, nunca menos de 56 px.
// Cambia 170 para el tamaño máximo.
function medirMesa() {
    const m = el('mesa');
    if (m.clientHeight) m.style.setProperty('--w', Math.round(Math.max(44, Math.min(m.clientWidth * .25, m.clientHeight * .33, 170))) + 'px');
}
new ResizeObserver(medirMesa).observe(el('mesa'));

function clearTableSlots() {
    decir('rival', null); decir('jugador', null);
    ['btn-ver', 'btn-recordar'].forEach(id => el(id).classList.add('hidden'));
    huecos().forEach(h => h.innerHTML = '');
}
// Globos de diálogo. texto null = ocultar
function decir(quien, texto) {
    const g = el('globo-' + quien);
    g.classList.add('hidden');
    if (!texto) return;
    g.textContent = texto;
    g.classList.toggle('largo', texto.length > 45);
    g.innerHTML = g.innerHTML.replace('♪', '<i class="fa-solid fa-music"></i>').replace(/pollitos?|bombas?/g, p => `<b class="${p[0] === 'p' ? 'dice-pollito' : 'dice-bomba'}">${p}</b>`); // la carta resalta
    void g.offsetWidth; // reinicia la animación de entrada
    g.classList.remove('hidden');
}
function crearNaipe(carta) {
    const n = document.createElement('div');
    n.className = 'naipe-mesa';
    n.carta = carta;
    n.innerHTML = renderCardBackHTML();
    return n;
}
// Mismo volteo de siempre (flipCard); la cara cambia a la mitad, cuando la carta está de canto
function voltear(n, deFrente) {
    playSFX('carta');
    n.classList.remove('voltea');
    void n.offsetWidth;
    n.classList.add('voltea');
    setTimeout(() => n.innerHTML = deFrente ? renderCardHTML(n.carta) : renderCardBackHTML(), 300);
}

// En el tutorial la mesa se ve reducida: esto convierte píxeles de pantalla a píxeles de la mesa
const escalaMesa = () => el('mesa').getBoundingClientRect().width / el('mesa').offsetWidth || 1;

// Mueve cartas entre huecos: mide, cambia de lugar y anima desde donde estaban
async function mover(cambio, ms = 1100) {
    const naipes = [...document.querySelectorAll('#mesa .naipe-mesa, #tapete .naipe-mesa')];
    const antes = naipes.map(n => n.getBoundingClientRect());
    naipes.forEach(n => n.classList.remove('voltea')); // si no, el volteo se repite al cambiar de lugar
    cambio();
    playSFX('carta');
    const k = escalaMesa();
    naipes.forEach((n, i) => {
        const d = n.getBoundingClientRect(), x = (antes[i].left - d.left) / k, y = (antes[i].top - d.top) / k;
        if (!x && !y) return;
        const cruza = Math.abs(y) > 20, curva = cruza ? n.offsetWidth * .68 * Math.sign(y) : 0;
        n.animate([{ translate: `${x}px ${y}px`, scale: 1 }, { translate: `${x / 2 + curva}px ${y / 2}px`, scale: cruza ? 1.15 : 1 }, { translate: '0 0', scale: 1 }],
            { duration: ms, easing: 'ease-in-out' });
    });
    await espera(ms);
}
function intercambiar() {
    const [suya, mia] = huecos(), a = suya.firstElementChild, b = mia.firstElementChild;
    return mover(() => { suya.append(b); mia.append(a); });
}

// Baraja: regresa al centro, se parte en dos y se entrelaza tres veces
async function animarBarajeo() {
    const mazo = el('mazo');
    if (mazo.classList.contains('lado')) {
        mazo.classList.remove('lado');
        await espera(750);
    }
    // El sonido se repite en cada barajeo. Si barajar.mp3 dura más, la animación lo espera (hasta 1.5 s)
    const dura = Math.min(1500, Math.max(620, (audio.barajar && audio.barajar.duration || 0) * 1000));
    for (let vez = 0; vez < 3; vez++) {
        playSFX('barajar');
        [...mazo.children].forEach((c, i) => {
            const s = i % 2 ? 1 : -1, y = -i * 1.5;
            c.animate([
                { transform: 'none' },
                { transform: `translate(${s * 62}%, ${y}px) rotate(${s * 10}deg)`, offset: .35 },
                { transform: `translate(${s * 56}%, ${y - 14}px) rotate(${s * 4}deg)`, offset: .6 },
                { transform: 'none' }
            ], { duration: 460, delay: i * 14, easing: 'ease-in-out' });
        });
        await espera(dura);
    }
}
// Una carta volteada para cada quien y la baraja se va a la derecha. Devuelve la tuya
async function repartir() {
    const mazo = el('mazo'), r = gameState.round;
    let naipe;
    for (const [i, hueco] of huecos().entries()) {
        naipe = crearNaipe(i ? r.pCard : r.rCard);
        hueco.append(naipe);
        const a = mazo.getBoundingClientRect(), d = naipe.getBoundingClientRect(), k = escalaMesa();
        naipe.animate([{ translate: `${(a.left - d.left) / k}px ${(a.top - d.top) / k}px`, rotate: '0deg' }, { translate: '0 0', rotate: '360deg' }],
            { duration: 550, easing: 'ease-out' });
        playSFX('carta');
        await espera(600);
    }
    mazo.classList.add('lado');
    await espera(750);
    return naipe;
}

// ====== EFECTOS ======
function chispas(x, y, cuantas = 26, alcance = 130) {
    const colores = ['#ffe04d', '#ff8a1f', '#ff3b30', '#ffffff', '#2b2e40'];
    for (let i = 0; i < cuantas; i++) {
        const p = document.createElement('i'), a = Math.random() * 6.28, d = alcance * (.35 + Math.random() * .65), t = alcance / 24 + Math.floor(Math.random() * 3) * alcance / 36;
        p.className = 'chispa-px';
        p.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t}px;background:${colores[i % 5]}`;
        document.body.append(p);
        p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }],
            { duration: 500 + Math.random() * 400, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => p.remove();
    }
}
function explotarNaipe(n) {
    const c = n.getBoundingClientRect();
    n.classList.add('explota');
    setTimeout(() => chispas(c.left + c.width / 2, c.top + c.height / 2, 30, c.width * 1.6), 180);
}
// Las fichas nuevas salen de las cartas y vuelan al marcador de quien las ganó
function lanzarFichas(quien, desde) {
    const origen = (el('hueco-' + quien) || el(quien === 'rival' ? 'rival-card-slot' : 'player-card-slot')).getBoundingClientRect();
    [...el('fichas-' + quien).querySelectorAll('.ganada')].slice(desde).forEach((f, i) => {
        const d = f.getBoundingClientRect();
        const k = escalaMesa();
        const x = (origen.left + origen.width / 2 - d.left - d.width / 2) / k, y = (origen.top + origen.height / 2 - d.top - d.height / 2) / k;
        f.animate([{ translate: `${x}px ${y}px`, scale: 0 }, { translate: `${x}px ${y}px`, scale: 2.6, offset: .25 }, { translate: '0 0', scale: 1 }],
            { duration: 900, delay: i * 180, easing: 'ease-in-out', fill: 'backwards' });
    });
}
function sacudir(n) {
    n.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '-4px' }, { translate: '4px' }, { translate: '0' }], { duration: 450 });
}
function destelloNuclear() {
    const f = document.createElement('div');
    f.className = 'destello-nuclear';
    document.body.append(f);
    f.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 1500, delay: 500, fill: 'backwards' }).onfinish = () => f.remove();
}
function puntosFlotantes(quien, puntos) {
    const m = el('marcador-' + quien), p = document.createElement('b');
    p.className = 'puntos-flotantes ' + (puntos > 0 ? 'mas' : puntos < 0 ? 'menos' : '');
    p.textContent = puntos > 0 ? '+' + puntos : puntos;
    m.append(p);
    if (quien === 'jugador' || quien === 'm0') vibrar(puntos < 0 ? [110, 60, 110] : puntos > 0 ? 35 : 0);
    setTimeout(() => p.remove(), 1500);
}

// ====== MODO MESA: 4 JUGADORES ======
// Asientos en orden hacia la derecha: m0 = tú (abajo), m1 = derecha, m2 = arriba, m3 = izquierda.
// Cada jugador: { id, nombre, vivo, marcador: { c, b, extra }, rasgos, rival, carta, dijo, destino }
const vivosMesa = () => gameState.mesa.filter(j => j.vivo);
// El siguiente jugador que sigue en la mesa: 1 = a la derecha, -1 = a la izquierda
function vecino(j, lado) {
    const v = vivosMesa();
    return v[(v.indexOf(j) + lado + v.length) % v.length];
}
// El sentido de entrega se invierte cada ronda: 1 = a la derecha, -1 = a la izquierda
const recibeDe = j => vecino(j, gameState.sentido);  // a quién le entrega su carta
const leDaA = j => vecino(j, -gameState.sentido);    // quién le entrega la suya
const ladoMesa = sentido => sentido > 0 ? 'derecha' : 'izquierda';
const vidaMesa = j => metaActual().vida + j.marcador.extra - j.marcador.b;

// La baraja, los botones y el ojo son los mismos en las dos pantallas: aquí se cambian de lugar
function usarTablero(cual) {
    const cuatro = cual === 'tapete', cartas = el(cual), pantalla = el(cuatro ? 'screen-mesa' : 'screen-game');
    ['mazo', 'btn-ver'].forEach(id => { if (el(id).parentElement !== cartas) cartas.append(el(id)); });
    ['action-panel', 'btn-objetos'].forEach(id => { if (el(id).parentElement !== pantalla) pantalla.append(el(id)); });
}
function medirTapete() {
    const t = el('tapete');
    if (t.clientHeight) t.style.setProperty('--w', Math.round(Math.max(38, Math.min(t.clientWidth * .19, t.clientHeight / 4.7, 130))) + 'px');
}
new ResizeObserver(medirTapete).observe(el('tapete'));

function iniciarMesa(mode, guardada = null) {
    detenerPartida();
    playBGM(mode === 'historia' ? musicaNivel() : mode);
    const libres = gameState.torneo ? rivalesTorneo() : [...rivalesDe(mode)], fijos = mode === 'historia' && [null, ...rivalesMesa()]; // en la Historia se sientan el jefe y sus guardias
    gameState.mesa = guardada ? guardada.mesa.map((j, i) => {
        const rival = i ? fijos ? fijos[i] : buscarRival(j.rival) : null;
        return { ...j, id: 'm' + i, rival, nombre: i ? rival.name.split(',')[0] : userData.name };
    }) : [0, 1, 2, 3].map(i => {
        const rival = i ? fijos ? fijos[i] : libres.splice(Math.floor(Math.random() * libres.length), 1)[0] : null;
        return { id: 'm' + i, rival, nombre: i ? rival.name.split(',')[0] : userData.name, vivo: true, marcador: { c: 0, b: 0, extra: rival && rival.vida ? rival.vida - metaActual().vida : 0 }, rasgos: i ? fijos ? { cred: rival.cred, conf: rival.conf } : nuevosRasgos(mode) : null };
    });
    gameState.pScore = gameState.mesa[0].marcador;
    gameState.sentido = 1;
    gameState.final = null;
    gameState.ronda = guardada ? guardada.ronda : 1;
    gameState.reanuda = guardada;
    gameState.fase = 'antes';
    gameState.vistas = new Set(guardada ? guardada.vistas : []);
    gameState.clasificados = guardada && guardada.clasificados || [];
    usarTablero('tapete');

    const cfg = reglasRasgos(mode), color = claseFondo();
    const barra = (k, nombre) => `<div class="rasgo ${k}" id="${k}-ID"><span>${nombre}</span><div class="barra"></div><b class="rasgo-tipo"></b></div>`;
    gameState.mesa.forEach((j, i) => {
        const a = el('asiento-' + j.id);
        a.classList.remove('fuera', 'clasificado');
        a.classList.toggle('vacio', !j.vivo);
        a.innerHTML = `<div class="ficha-asiento"><div class="foto-asiento ${i ? '' : color}">${i ? '' : avatarHTML(miAvatar())}</div>
            <div class="datos-asiento"><b class="nombre-asiento"></b>${i ? '' : '<span class="objetos-activos"></span>'}
            <span class="marcador" id="marcador-${j.id}"><span id="vida-${j.id}" class="vida"></span><span id="fichas-${j.id}" class="fichas"></span></span></div>
            ${i && (cfg.visible || fijos) ? `<div class="rasgos-asiento">${(barra('cred', 'Credibilidad') + barra('conf', 'Confianza')).replaceAll('ID', j.id)}</div>` : ''}</div>
            <div id="globo-${j.id}" class="globo hidden"></div>`;
        a.querySelector('.nombre-asiento').textContent = j.nombre;
        if (i) { ponerFotoRival(j.rival, a.querySelector('.foto-asiento')); pintarRasgosMesa(j); }
    });
    el('objetivo-mesa').innerHTML = fijos ? objetivoHistoria() : `${letreroTorneo()}Meta: ${metaActual().fichas} fichas o ser el último en la mesa`;
    vestirHistoria();
    limpiarTapete();
    setPanel('', '');
    el('mazo').innerHTML = `<div class="mazo-carta">${renderCardBackHTML()}</div>`.repeat(10);
    el('mazo').className = '';
    el('screen-game').classList.add('hidden');
    el('screen-mesa').classList.remove('hidden');
    medirTapete();
    updateScoreBoard();
    (fijos ? bucleMesaHistoria() : bucleMesa(mode)).catch(e => { if (!(e instanceof Cancelada)) throw e; });
}
function limpiarTapete() {
    el('btn-ver').classList.add('hidden');
    gameState.mesa.forEach(j => { decir(j.id, null); el('hueco-' + j.id).innerHTML = ''; });
}

async function bucleMesa(mode) {
    const yo = gameState.mesa[0];
    await saludar(gameState.mesa.slice(1).map(j => [j.id, j.rival]));
    for (let ronda = gameState.ronda; ; ronda++) {
        gameState.ronda = ronda;
        if (!rondaYaContada()) await jugarRondaMesa();

        // 1. ¿Alguien llegó a la meta? El Huevo Dorado gana solo; si no, gana quien tenga más fichas.
        // Si empatan en fichas, se hace un juego nuevo solo entre ellos
        let llegaron = vivosMesa().filter(j => j.marcador.c >= metaActual().fichas && vidaMesa(j) > 0);
        const cupos = lugaresLibres(); // cuántos pasan todavía: 1, o 2 en la primera ronda del torneo de Mesa
        if (cupos > 1 && llegaron.length) {
            const orden = [...llegaron].sort((a, b) => !!b.huevo - !!a.huevo || b.marcador.c - a.marcador.c || vidaMesa(b) - vidaMesa(a) || (b === yo) - (a === yo));
            const pasan = orden.slice(0, cupos), otros = pasan.filter(j => j !== yo);
            const gane = pasan.includes(yo), lleno = pasan.length === cupos;
            clasificar(otros);
            if (gane) return triggerGameOver(true, yo.huevo ? '¡Te quedaste con el Huevo Dorado!' : '¡Conseguiste las fichas de la meta!');
            if (lleno) return triggerGameOver(false, `${otros.map(j => j.nombre).join(' y ')} consiguieron las fichas primero.`);
            await despedir(otros);
            llegaron = [];
        }
        if (cupos === 1 && llegaron.some(j => j.huevo)) llegaron = llegaron.filter(j => j.huevo);
        if (llegaron.length) {
            const primeros = conMasFichas(llegaron);
            if (!primeros.includes(yo)) return triggerGameOver(false, `${primeros[0].nombre} consiguió ${llegaron.includes(yo) ? 'más fichas que tú' : 'las fichas primero'}.`);
            if (primeros.length === 1) return triggerGameOver(true, yo.huevo ? '¡Te quedaste con el Huevo Dorado!' : '¡Conseguiste las fichas antes que todos!');
            if (await desempatar(mode, primeros)) return;
            ronda = 0; // juego nuevo: vuelve a empezar hacia la derecha
            continue;
        }
        // 2. Quien se quedó sin vida sale de la mesa. Si explotaron todos a la vez, recuperan 1 vida y siguen
        if (await rellenarVidas(vivosMesa().map(j => j.marcador))) continue;
        const salen = vivosMesa().filter(j => vidaMesa(j) <= 0), enPie = vivosMesa().filter(j => vidaMesa(j) > 0);
        if (salen.length && enPie.length < lugaresLibres() && !enPie.includes(yo)) {
            // Quedó un lugar de más: quien sigue en pie pasa y los que explotaron recuperan 1 vida para pelear el otro
            clasificar(enPie);
            await despedir(enPie);
            await rellenarVidas(salen.map(j => j.marcador));
        } else if (salen.length) {
            setPanel(salen.map(j => j === yo ? '<b>Te quedaste sin vida</b>' : `<b>${j.nombre}</b> sale de la mesa`).join('<br>'), '');
            salen.forEach(j => el('asiento-' + j.id).classList.add('fuera'));
            await espera(2200);
            if (salen.includes(yo)) return triggerGameOver(false, 'Te quedaste sin vida y saliste de la mesa.');
            salen.forEach(j => { j.vivo = false; el('asiento-' + j.id).classList.add('vacio'); });
        }
        const quedan = vivosMesa();
        if (quedan.length <= lugaresLibres()) {
            clasificar(quedan.filter(j => j !== yo));
            return triggerGameOver(true, quedan.length === 1 ? '¡Eres el último en la mesa!' : '¡Quedaron los dos lugares y uno es tuyo!');
        }
        if (quedan.length === 2) return irAlOponenteFinal(mode, quedan[1]);
    }
}
// TORNEO DE MESA: cuando pasan dos, quien consigue su lugar se levanta y los demás siguen jugando por el que falta
const lugaresLibres = () => (gameState.torneo ? pasanEnRonda(gameState.torneo) : 1) - gameState.clasificados.length;
function clasificar(jugadores) {
    jugadores.forEach(j => { j.vivo = false; gameState.clasificados.push(j.rival.name); });
}
async function despedir(jugadores) {
    setPanel(jugadores.map(j => `<b>${j.nombre}</b> ya pasó a la siguiente ronda`).join('<br>') + '<br>Queda 1 lugar', '');
    jugadores.forEach(j => el('asiento-' + j.id).classList.add('clasificado'));
    playSFX('ficha');
    await espera(2600);
    jugadores.forEach(j => el('asiento-' + j.id).classList.add('vacio'));
}
const conMasFichas = lista => { const mas = Math.max(...lista.map(j => j.marcador.c)); return lista.filter(j => j.marcador.c === mas); };
async function mostrarCartel(arriba, abajo) {
    const cartel = el('cartel-final');
    setPanel('', '');
    cartel.firstElementChild.textContent = arriba;
    cartel.lastElementChild.textContent = abajo;
    cartel.classList.remove('hidden');
    playSFX('premio');
    try { await espera(2400); } finally { cartel.classList.add('hidden'); }
}
// Quedan dos: sigue como partida sencilla, con las fichas, la vida y las barras que ya tenían
async function irAlOponenteFinal(mode, rival) {
    await mostrarCartel('¡Solo quedan dos!', gameState.clasificados.length ? 'Por el último lugar' : 'Oponente final');
    initTableGame(mode, true, rival);
}
// Juego nuevo solo entre quienes empataron: fichas y vida desde cero. Devuelve true si son dos (pasa a partida sencilla)
async function desempatar(mode, empatados) {
    await mostrarCartel(`¡Empate entre ${empatados.length}!`, 'Desempate');
    empatados.forEach(j => Object.assign(j.marcador, { c: 0, b: 0, extra: 0 }));
    if (empatados.length === 2) { initTableGame(mode, true, empatados.find(j => j.rival)); return true; }
    gameState.mesa.forEach(j => {
        j.vivo = empatados.includes(j);
        el('asiento-' + j.id).classList.remove('fuera');
        el('asiento-' + j.id).classList.toggle('vacio', !j.vivo);
    });
    updateScoreBoard();
    return false;
}

// ====== UNA RONDA EN LA MESA ======
async function jugarRondaMesa() {
    const yo = gameState.mesa[0], r = gameState.round;
    gameState.sentido = gameState.ronda % 2 ? 1 : -1;
    gameState.fase = 'antes';
    limpiarTapete();
    pintarSentido();
    setPanel(`Esta ronda se entrega a la <b>${ladoMesa(gameState.sentido)}</b>`, '');
    await animarBarajeo();

    // Reparto: una carta para cada quien
    const g = prepararMazo(), mismas = g && g.fase === 'ronda';
    Object.assign(r, { usados: mismas ? g.usados : {}, intercambiadas: false, rClaim: null });
    pintarActivos();
    const especiales = new Set();
    vivosMesa().forEach(j => {
        if (mismas) return;
        const e = tocaEspecial(), nueva = habilidad('cartaNueva');
        j.carta = nueva ? nueva : e && !especiales.has(e.id) ? e : gameState.deck.pop();
        if (j.carta.especial) especiales.add(j.carta.id);
        j.dijo = j.destino = null;
        j.huevo = false;
    });
    setPanel('Repartiendo…', '');
    await repartirMesa();

    // Dices qué carta vas a dar y todos pasan la suya hacia el mismo lado
    await mencionMesa(yo);
    ocultarObjetos();
    vivosMesa().forEach(j => {
        if (j !== yo && !j.dijo) j.dijo = Math.random() < j.rasgos.conf / reglasRasgos().max ? j.carta.type : j.carta.type === 'pollito' ? 'bomba' : 'pollito';
        // Tú lo dices antes de entregarla; los rivales, cuando ya la dieron
        decir(j.id, `${j === yo ? 'Te doy' : recibeDe(j) === yo ? 'Te di' : 'Di'} ${tuCartaEs(j.dijo)}`);
    });
    const quienDa = leDaA(yo);
    r.rClaim = quienDa.dijo;
    setPanel(`Todos pasan su carta a la ${ladoMesa(gameState.sentido)}…`, '');
    const pasos = vivosMesa().map(j => [el('hueco-' + j.id).firstElementChild, recibeDe(j)]);
    await mover(() => pasos.forEach(([n, a]) => el('hueco-' + a.id).append(n)));
    vivosMesa().forEach(j => { if (j !== quienDa) decir(j.id, null); });
    if (r.usados.lupa) await mirarConLupa(); // la usaste antes de recibirla

    await decisionMesa(yo, quienDa);
    vivosMesa().forEach(j => { if (j !== yo) j.destino = destinoRival(j); });
    await resolverMesa(yo);
}

// Flecha en la esquina de la mesa: hacia dónde se entregan las cartas en esta ronda
function pintarSentido() {
    const s = el('sentido-mesa'), derecha = gameState.sentido > 0;
    s.innerHTML = `<i class="fa-solid fa-rotate-${derecha ? 'left' : 'right'}"></i>`;
    s.title = 'Se entrega a la ' + ladoMesa(gameState.sentido);
    s.animate([{ scale: 1 }, { scale: 1.7 }, { scale: 1 }], { duration: 700, easing: 'ease-in-out' });
}

async function repartirMesa() {
    const mazo = el('mazo');
    for (const j of vivosMesa()) {
        const naipe = crearNaipe(j.carta);
        el('hueco-' + j.id).append(naipe);
        const a = mazo.getBoundingClientRect(), d = naipe.getBoundingClientRect();
        naipe.animate([{ translate: `${a.left - d.left}px ${a.top - d.top}px`, rotate: '0deg' }, { translate: '0 0', rotate: '360deg' }], { duration: 450, easing: 'ease-out' });
        playSFX('carta');
        await espera(420);
    }
    mazo.classList.add('lado');
    await espera(500);
}

// Miras tu carta y le dices a quien la recibe qué le vas a dar
async function mencionMesa(yo) {
    const real = yo.carta.type, otro = real === 'pollito' ? 'bomba' : 'pollito', quien = recibeDe(yo), lado = ladoMesa(gameState.sentido), naipe = miNaipe();
    let vista = false;
    decir(quien.id, '¿Qué carta me vas a dar?');
    while (true) {
        const botones = [];
        if (vista) botones.push(
            { id: 'verdad', texto: `Verdad: ${nombreTipo(real)}`, clase: 'verde' + (yo.dijo === real ? ' elegido' : '') },
            { id: 'mentira', texto: `Mentira: ${nombreTipo(otro)}`, clase: 'morado' + (yo.dijo === otro ? ' elegido' : '') });
        if (yo.dijo) botones.push({ id: 'cambiar', texto: 'Entregar carta', icono: 'fa-arrow-' + (gameState.sentido > 0 ? 'right' : 'left'), clase: 'oro pulso' });
        const respuesta = pedir(vista ? `Dile al de tu ${lado} qué carta le das` : 'Primero revela tu carta', botones);
        el('btn-ver-texto').textContent = vista ? 'Volver a ver' : 'Revelar carta';
        el('btn-ver').classList.remove('hidden');
        mostrarBotonObjetos();

        const op = await respuesta;
        if (op === 'ver') {
            el('btn-ver').classList.add('hidden');
            setPanel(`Tu carta es: <b>${yo.carta.especial ? yo.carta.name : nombreTipo(real)}</b>`, '');
            voltear(naipe, true);
            sonarEspecial([yo.carta]);
            unlockCards([yo.carta]);
            await espera(explicarEspeciales([yo.carta]) ? 4500 : 1800);
            ocultarAviso();
            voltear(naipe, false);
            vista = true;
        } else if (op === 'cambiar') {
            el('btn-ver').classList.add('hidden');
            return;
        } else {
            yo.dijo = op === 'verdad' ? real : otro;
            decir(yo.id, `Te doy ${tuCartaEs(yo.dijo)}`);
            decir(quien.id, null);
        }
    }
}

// Con la carta que te dieron: quedártela o aventarla a un lado
async function decisionMesa(yo, quienDa) {
    const r = gameState.round;
    r.intercambiadas = true;
    const pregunta = `<b>${quienDa.nombre}</b> dice que te dio ${tuCartaEs(quienDa.dijo)}. ¿Qué haces?`;
    let mensaje = pregunta;
    while (true) {
        const respuesta = pedir(mensaje, [
            { id: 'quedar', texto: 'Quedármela', icono: 'fa-hand', clase: 'azul' },
            ...(vivosMesa().length > 2 ? [{ id: 'izquierda', texto: 'Aventar a la izquierda', icono: 'fa-arrow-left', clase: 'rojo' },
            { id: 'derecha', texto: 'Aventar a la derecha', icono: 'fa-arrow-right', clase: 'rojo' }]
                : [{ id: 'derecha', texto: 'Aventar carta', icono: 'fa-share', clase: 'rojo' }]), // solo en la Historia se queda la mesa con dos
            { id: 'recordar', texto: 'Recordar carta que di', icono: 'fa-brain', clase: 'chico' }
        ]);
        mostrarBotonObjetos();
        const op = await respuesta;
        if (op === 'recordar') { mensaje = `Tú diste: <b>${nombreTipo(yo.carta.type)}</b><br>${pregunta}`; continue; }
        ocultarObjetos();
        yo.destino = op === 'quedar' ? yo : vecino(yo, op === 'derecha' ? 1 : -1);
        return;
    }
}
// Un rival ya recibió una carta. Su credibilidad es la probabilidad de que crea lo que le dijeron.
// Si piensa que es pollito se la queda; si piensa que es bomba se la avienta al vecino que lleva más fichas
function destinoRival(j) {
    const dijo = leDaA(j).dijo, cree = Math.random() < j.rasgos.cred / reglasRasgos().max;
    if ((dijo === 'pollito') === cree) return j;
    const a = vecino(j, -1), b = vecino(j, 1), dif = a.marcador.c - b.marcador.c;
    return dif > 0 || (!dif && Math.random() < .5) ? a : b;
}

async function resolverMesa(yo) {
    const r = gameState.round, todos = vivosMesa(), cambios = [];
    setPanel('', '');
    // jugada: la carta que recibió cada quien, a dónde la mandó (plan) y a dónde llega (a)
    const jugadas = todos.map(j => ({ de: j, dueno: leDaA(j), naipe: el('hueco-' + j.id).firstElementChild, plan: j.destino, a: j.destino }));
    // Escudo: lo que te avienten se queda con quien lo aventó. Imán: la carta que diste regresa a ti
    if (r.usados.escudo && jugadas.some(x => x.a === yo && x.de !== yo)) {
        jugadas.forEach(x => { if (x.a === yo && x.de !== yo) x.a = x.de; });
        cambios.push(['escudo', '¡Tu escudo la rechazó! Nadie pudo aventarte cartas.']);
    }
    if (r.usados.iman) {
        const mia = jugadas.find(x => x.dueno === yo);
        if (mia.a !== yo) { mia.a = yo; cambios.push(['iman', '¡Tu imán la atrajo! La carta que diste regresa a ti.']); }
    }
    // Los puntos se cuentan desde ya y lo demás es animación (igual que en la partida individual)
    const meta = metaActual(), antes = todos.map(j => j.marcador.c);
    const cuentas = todos.map(j => {
        const res = evalCards([...jugadas.filter(x => x.a === j && x.de === j), ...jugadas.filter(x => x.a === j && x.de !== j)].map(x => x.dueno.carta));
        contarPuntos(j.marcador, res, meta);
        if (res.efectos.includes('huevo')) j.huevo = true;
        return res;
    });
    r.puntos = Object.fromEntries(todos.map((j, i) => [j.id, cuentas[i].points]));
    gameState.fase = 'puntos';
    jugadas.forEach(({ de, plan }) => decir(de.id, plan === de ? 'Me la quedo' : plan === yo ? '¡Para ti!' : `Para ${plan.nombre}`));
    await espera(1500);
    for (const [sonido, texto] of cambios) {
        setPanel(`<b>${texto}</b>`, '');
        playSFX(sonido);
        await espera(1300);
    }
    if (jugadas.some(x => x.a !== x.de)) await mover(() => jugadas.forEach(x => { if (x.a !== x.de) el('hueco-' + x.a.id).append(x.naipe); }));
    await espera(400);

    // Se voltean solas
    const lados = todos.map((j, i) => ({ j, naipes: [...el('hueco-' + j.id).children], res: cuentas[i] }));
    todos.forEach(j => decir(j.id, null));
    lados.forEach(l => l.naipes.forEach(n => voltear(n, true)));
    sonarEspecial(lados[0].naipes.map(n => n.carta));
    const cartas = todos.map(j => j.carta);
    unlockCards(cartas);
    await espera(explicarEspeciales(cartas) ? 4200 : 1300);

    const sonidos = new Set();
    lados.forEach(({ naipes, res }) => {
        if (!naipes.length) return;
        sonidos.add(res.points > 0 ? 'punto' : res.points < 0 ? 'explosion' : 'desactivacion');
        if (res.efectos.includes('nuclear')) destelloNuclear();
        naipes.forEach(n => res.points < 0 && (!res.activas || res.activas.includes(n.carta)) ? explotarNaipe(n) : n.classList.add('vibrando'));
    });
    sonidos.forEach(playSFX);
    setPanel(`Tú: <b>${lados[0].res.msg}</b>`, '');
    await espera(1000);
    lados.forEach(l => l.naipes.forEach(n => n.classList.remove('vibrando')));
    await espera(500);

    lados.forEach(({ j, naipes, res }) => {
        naipes.forEach(n => n.classList.add('desaparece'));
        if (naipes.length) puntosFlotantes(j.id, res.points);
        if (res.points < 0) sacudir(el('vida-' + j.id));
    });
    updateScoreBoard();
    lados.forEach((l, i) => lanzarFichas(l.j.id, antes[i]));
    if (lados.some((l, i) => l.j.marcador.c > antes[i])) playSFX('ficha');

    // Las barras de cada rival cambian con las mismas reglas que en la partida individual
    jugadas.forEach(({ de, dueno, naipe, a }) => {
        const carta = naipe.carta, efecto = hizoEfecto(lados.find(l => l.j === a).res, carta);
        const cred = de !== yo && cambioCred(dueno.dijo, carta, a === de, efecto);
        if (cred) moverRasgoMesa(de, 'cred', cred);
        const conf = dueno !== yo && cambioConf(dueno.dijo, carta, a === dueno, efecto);
        if (conf) moverRasgoMesa(dueno, 'conf', conf);
    });
    await espera(2000);
    ocultarAviso();
}

// ====== BARRAS DE CADA RIVAL EN LA MESA ======
function pintarRasgosMesa(j) {
    const cfg = reglasRasgos();
    if (!cfg.visible) return;
    ['cred', 'conf'].forEach(k => {
        const valor = j.rasgos[k], barra = el(`${k}-${j.id}`).querySelector('.barra');
        barra.setAttribute('aria-label', `${valor} de ${cfg.max}`);
        barra.innerHTML = Array.from({ length: cfg.max }, (_, i) => `<span class="${i < valor ? 'llena' : ''}"></span>`).join('');
        barra.nextElementSibling.textContent = tipoRasgo(k, valor, cfg.max);
    });
}
function moverRasgoMesa(j, cual, cambio) {
    const cfg = reglasRasgos(), antes = j.rasgos[cual], nuevo = siguienteRasgo(cfg, antes, cambio);
    if (nuevo === antes) return;
    j.rasgos[cual] = nuevo;
    if (!cfg.visible) return;
    pintarRasgosMesa(j);
    const caja = el(`${cual}-${j.id}`), flecha = document.createElement('em');
    flecha.className = cambio > 0 ? 'sube' : 'baja';
    flecha.textContent = cambio > 0 ? '▲' : '▼';
    caja.firstElementChild.append(flecha);
    setTimeout(() => flecha.remove(), 2600);
    sacudir(caja);
}