// ====== PANTALLAS ======
// Sonido, menú, tienda, colección, Jack Pot, logros y tutorial.
// Usa datos.js y partida.js, que se cargan antes. El Modo Historia está en historia.js

// ====== CONFIGURACIÓN Y DATOS ======
const audio = {
    menu: document.getElementById('bgm-menu'),
    facil: document.getElementById('bgm-facil'),
    normal: document.getElementById('bgm-normal'),
    dificil: document.getElementById('bgm-dificil'),
    tutorial: document.getElementById('bgm-tutorial'),
    supervivencia: document.getElementById('bgm-supervivencia'),
    jackpot: document.getElementById('bgm-jackpot'),
    palanca: document.getElementById('sfx-palanca'),
    rodillo: document.getElementById('sfx-rodillo'),
    premio: document.getElementById('sfx-premio'),
    'premio-mayor': document.getElementById('sfx-premio-mayor'),
    moneda: document.getElementById('bgm-moneda'),
    kaboom: document.getElementById('bgm-kaboom'),
    click: document.getElementById('sfx-click'),
    punto: document.getElementById('sfx-punto'),
    explosion: document.getElementById('sfx-explosion'),
    desactivacion: document.getElementById('sfx-desactivacion'),
    barajar: document.getElementById('sfx-barajar'),
    carta: document.getElementById('sfx-carta'),
    cascaron: document.getElementById('sfx-cascaron'),
    ficha: document.getElementById('sfx-ficha'),
    huevo: document.getElementById('sfx-huevo'),
    nuclear: document.getElementById('sfx-nuclear'),
    corazon: document.getElementById('sfx-corazon'),
    dobles: document.getElementById('sfx-dobles'),
    mellizas: document.getElementById('sfx-mellizas'),
    victoria: document.getElementById('sfx-victoria'),
    derrota: document.getElementById('sfx-derrota'),
    compra: document.getElementById('sfx-compra'),
    objeto: document.getElementById('sfx-objeto'),
    escudo: document.getElementById('sfx-escudo'),
    iman: document.getElementById('sfx-iman'),
    habilidad: document.getElementById('sfx-habilidad') // cuando un jefe activa su habilidad
};

const EFECTOS = ['click', 'punto', 'explosion', 'desactivacion', 'barajar', 'carta', 'cascaron',
    'ficha', 'huevo', 'nuclear', 'corazon', 'dobles', 'mellizas', 'victoria', 'derrota', 'compra', 'objeto', 'escudo', 'iman', 'habilidad',
    'palanca', 'rodillo', 'premio', 'premio-mayor'];
let audioUnlocked = false;

// VOLUMEN: de 0 a 1. Música al 75% y efectos al 100%, hasta que la persona los cambie en Opciones.
// Los botones de volumen del celular suben o bajan todo esto junto
const VOLUMEN_INICIAL = { musica: .75, efectos: 1 };
let volumen = { ...VOLUMEN_INICIAL };
try { Object.assign(volumen, JSON.parse(localStorage.getItem('pb_volumen'))); } catch (e) {}
// El iPhone no deja que una página cambie su volumen: ahí solo mandan los botones del teléfono
const volumenFijo = (() => { const a = document.createElement('audio'); a.volume = .5; return a.volume !== .5; })();
// Le dice al celular que esto es música, para que sus botones de volumen controlen el juego
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
function aplicarVolumen() {
    Object.keys(audio).forEach(k => { if (audio[k]) audio[k].volume = EFECTOS.includes(k) ? volumen.efectos : volumen.musica; });
}
function cambiarVolumen(cual, porcentaje) {
    volumen[cual] = porcentaje / 100;
    localStorage.setItem('pb_volumen', JSON.stringify(volumen));
    aplicarVolumen();
    pintarVolumen();
}
function pintarVolumen() {
    ['musica', 'efectos'].forEach(k => {
        const v = Math.round(volumen[k] * 100);
        el('vol-' + k).value = v;
        el('vol-' + k).style.setProperty('--v', v + '%');
        el('vol-' + k + '-num').textContent = v + '%';
    });
    el('vol-controles').classList.toggle('hidden', volumenFijo);
    el('vol-iphone').classList.toggle('hidden', !volumenFijo);
}
let currentBGM = 'menu';

// LA MÚSICA NO SE QUEDA CALLADA: si el celular la detiene (una notificación, una llamada, otra app), vuelve a sonar desde el segundo en que iba.
// debeSonar = el juego quiere música ahora. Lo apaga la explosión antes de los créditos
let debeSonar = false, segundoMusica = 0, idMusica = '', quieta = 0;
function callarMusica() {
    debeSonar = false;
    Object.entries(audio).forEach(([k, a]) => { if (a && !EFECTOS.includes(k)) a.pause(); });
}
function cuidarMusica() {
    const a = audio[currentBGM];
    if (!audioUnlocked || !debeSonar || !a || a.error || document.hidden || (a.ended && !a.loop)) return;
    if (idMusica !== currentBGM) { idMusica = currentBGM; segundoMusica = quieta = 0; }
    if (a.paused) {
        // Algunos celulares la regresan al principio al interrumpirla
        if (segundoMusica > 1 && a.currentTime < .3) a.currentTime = segundoMusica;
        a.play().catch(() => {}); // si el celular todavía no deja, se intenta otra vez en un momento o al tocar la pantalla
        return;
    }
    // Dice que suena pero no avanza: se reinicia en el mismo segundo
    quieta = a.currentTime === segundoMusica && a.readyState > 2 && !a.seeking ? quieta + 1 : 0;
    if (quieta >= 5) { quieta = 0; a.pause(); a.play().catch(() => {}); }
    segundoMusica = a.currentTime;
}
setInterval(cuidarMusica, 700);
document.addEventListener('pause', e => { if (e.target === audio[currentBGM]) setTimeout(cuidarMusica, 120); }, true);
['visibilitychange', 'pointerdown', 'touchend'].forEach(ev => document.addEventListener(ev, cuidarMusica, true));
['focus', 'pageshow'].forEach(ev => addEventListener(ev, cuidarMusica));
try { navigator.audioSession.addEventListener('statechange', () => { if (navigator.audioSession.state === 'active') cuidarMusica(); }); } catch (e) {}

function unlockAudioAndHide() {
    if(!audioUnlocked) EFECTOS.forEach(k => {
        // Safari en iPhone solo deja sonar después lo que se inició con un toque
        const a = audio[k];
        if(!a) return;
        a.muted = true;
        a.play().then(() => { if(!a.usado) { a.pause(); a.currentTime = 0; a.muted = sinSonido; } }).catch(() => {});
    });
    audioUnlocked = true;
    const btn = document.getElementById('audio-unlock-container');
    if(btn) btn.style.display = 'none';
    playBGM(currentBGM);
}

// Si la canción pedida ya es la actual, sigue donde iba: no se corta ni vuelve a empezar.
// Solo se cambia al entrar a un modo (o al regresar de él al menú)
function playBGM(id) {
    const cambia = id !== currentBGM;
    currentBGM = id;
    debeSonar = true;
    if(!audioUnlocked) return;
    Object.keys(audio).forEach(k => {
        if(EFECTOS.includes(k) || !audio[k] || k === id) return;
        audio[k].pause(); audio[k].currentTime = 0;
    });
    const a = audio[id];
    if(!a) return;
    if(cambia) a.currentTime = 0;
    a.volume = volumen.musica;
    if(a.paused) a.play().catch(e => console.warn('No se pudo reproducir ' + id + ': ' + e.message));
}

function playSFX(id) {
    if(!audioUnlocked || !audio[id]) return;
    audio[id].usado = true;
    audio[id].muted = sinSonido;
    audio[id].currentTime = 0;
    audio[id].volume = volumen.efectos;
    audio[id].play().catch(()=>{});
}

// AVISO SI ALGÚN AUDIO NO SE ENCUENTRA (revisa que la carpeta "audio" esté junto a index.html y los nombres coincidan)
const missingAudio = [];
function reportMissingAudio(a) {
    const f = a.getAttribute('src');
    if(missingAudio.includes(f)) return;
    missingAudio.push(f);
    console.warn('No se pudo cargar el audio: ' + f);
    let box = document.getElementById('audio-warning');
    if(!box) {
        box = document.createElement('div');
        box.id = 'audio-warning';
        box.className = 'fixed bottom-1 left-1 z-[200] bg-red-900/90 text-white text-[8px] p-1 rounded max-w-[70%] pointer-events-none';
        document.body.appendChild(box);
    }
    box.innerText = 'Audio no encontrado: ' + missingAudio.join(', ');
}
Object.values(audio).forEach(a => { if(a) a.addEventListener('error', () => reportMissingAudio(a)); });
window.addEventListener('load', () => {
    Object.values(audio).forEach(a => { if(a && (a.error || a.networkState === 3)) reportMissingAudio(a); });
});

// ====== INICIALIZACIÓN ======
document.addEventListener('DOMContentLoaded', () => {
    // Si es estricto el navegador, mostrar el botón de audio
    document.getElementById('audio-unlock-container').classList.remove('hidden');
    // El primer clic en cualquier parte activa el sonido
    document.addEventListener('click', () => {
        if(!audioUnlocked) unlockAudioAndHide();
    }, { once: true, capture: true });

    updateGlobalPoints();
    renderColorOptions();
    renderAvatarDrawer();
    
    if (!userData.name) {
        document.getElementById('screen-name-input').classList.remove('hidden');
    } else {
        showSetupMenu();
    }
});

// Pantalla completa: oculta la barra del navegador en el celular
function enterFullscreen() {
    const raiz = document.documentElement;
    const fn = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    if(!fn || document.fullscreenElement || document.webkitFullscreenElement) return Promise.resolve();
    try { return Promise.resolve(fn.call(raiz)).catch(() => {}); } catch(_) { return Promise.resolve(); }
}
// CELULAR SIEMPRE EN HORIZONTAL. Desde que se abre la página, el juego va dentro de un marco (iframe).
// Con el celular parado, el marco se ve rotado; si lo acuestas, se endereza solo (los estilos están en #marco-girado).
// Dentro del marco la pantalla mide como horizontal, así que todo (animaciones incluidas) se adapta.
// enMarco = este es el juego de adentro.  esMarcoAfuera = esta es la página de afuera, que solo sostiene el marco (se decide en index.html)
const enMarco = location.hash === '#girado';
if(enMarco) document.documentElement.classList.add('en-marco');
document.addEventListener('DOMContentLoaded', () => {
    if(!esMarcoAfuera) return;
    const marco = document.createElement('iframe');
    marco.id = 'marco-girado';
    marco.title = 'Pollitos y Bombas';
    marco.allow = 'autoplay; fullscreen';
    marco.src = location.href.split('#')[0] + '#girado';
    document.body.append(marco);
    marco.addEventListener('load', () => marco.contentWindow.focus());
});
// Con el primer toque, además se pide pantalla completa y que el celular gire de verdad (en Android; el iPhone no lo permite)
async function ponerHorizontal() {
    if(enMarco) { try { await parent.ponerHorizontal(); } catch(_) {} return; }
    if(!matchMedia('(pointer: coarse)').matches) return;
    await enterFullscreen();
    try { await screen.orientation.lock('landscape'); } catch(_) {}
}
// Botón de pantalla completa. En el celular lo pide el marco de afuera, para que el juego siga girado
const paginaCompleta = () => { try { return enMarco ? parent : window; } catch(_) { return window; } };
const enCompleta = () => { const d = paginaCompleta().document; return !!(d.fullscreenElement || d.webkitFullscreenElement); };
const desdeInicio = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches; // abierto desde la pantalla de inicio: ya ocupa todo
async function toggleFullscreen() {
    playSFX('click');
    const p = paginaCompleta(), d = p.document, raiz = d.documentElement;
    if(enCompleta()) { try { await (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch(_) {} }
    else if(raiz.requestFullscreen || raiz.webkitRequestFullscreen) enMarco ? await ponerHorizontal() : await enterFullscreen();
    else el('completa-modal').classList.remove('hidden'); // el iPhone no lo permite desde la página: se explica cómo
    pintarOpciones();
}

// ====== OPCIONES SEGÚN EL MODO ======
// Se guardan en este aparato. ritmo: 'normal' o 'rapido'.  dialogos: 'lentos', 'normales' o 'rapidos'.  vibra: solo Android.  rodillos: sonido del Jack Pot.  iniciales: lo que dicen los jefes al empezar su nivel
const opciones = { ritmo: 'normal', dialogos: 'normales', vibra: false, rodillos: true, iniciales: true };
try { Object.assign(opciones, JSON.parse(localStorage.getItem('pb_opciones'))); } catch (e) {}
const VELOCIDAD_DIALOGO = { lentos: 1.5, normales: 1, rapidos: .6 };
const esTactil = matchMedia('(pointer: coarse)').matches;
function vibrar(como) { if (opciones.vibra && como && navigator.vibrate) try { navigator.vibrate(como); } catch (e) {} }
const seVe = id => !el(id).classList.contains('hidden');
const enPartida = () => seVe('screen-game') || seVe('screen-mesa');
function lugarActual() {
    if (enPartida()) return gameState.mode === 'historia' ? 'historia' : gameState.mode === 'tutorial' ? 'tutorial' : gameState.torneo ? 'torneo' : gameState.mode === 'supervivencia' ? 'supervivencia' : gameState.cuatro ? 'mesa' : 'individual';
    return seVe('screen-jackpot') ? 'jackpot' : seVe('screen-historia') ? 'mapa' : 'menu';
}
function cambiarOpcion(cual, valores) {
    opciones[cual] = valores[(valores.indexOf(opciones[cual]) + 1) % valores.length];
    localStorage.setItem('pb_opciones', JSON.stringify(opciones));
    playSFX('click');
    if (cual === 'vibra') vibrar(80);
    pintarOpciones();
}
function pintarOpciones() {
    const donde = lugarActual(), jugando = enPartida();
    const boton = (accion, icono, texto) => `<button onclick="${accion}" class="boton"><i class="fa-solid ${icono}"></i> ${texto}</button>`;
    const lista = [];
    if (esTactil && !desdeInicio()) lista.push(boton('toggleFullscreen()', 'fa-expand', enCompleta() ? 'Salir de pantalla completa' : 'Pantalla completa'));
    if (jugando && donde !== 'tutorial') lista.push(boton("cambiarOpcion('ritmo', ['normal', 'rapido'])", 'fa-stopwatch', `Ritmo: ${opciones.ritmo === 'rapido' ? 'rápido' : 'normal'}`));
    if (donde === 'historia' || donde === 'mapa') lista.push(boton("cambiarOpcion('dialogos', ['normales', 'rapidos', 'lentos'])", 'fa-comment', `Diálogos: ${opciones.dialogos.replace('rapidos', 'rápidos')}`));
    if (donde === 'jackpot') lista.push(boton("cambiarOpcion('rodillos', [true, false])", 'fa-music', `Sonido de rodillos: ${opciones.rodillos ? 'sí' : 'no'}`));
    if (jugando && esTactil && navigator.vibrate) lista.push(boton("cambiarOpcion('vibra', [true, false])", 'fa-bolt', `Vibración: ${opciones.vibra ? 'sí' : 'no'}`));
    if (donde !== 'menu') lista.push(boton('verReglas()', 'fa-circle-question', { historia: 'Reglas de este nivel', mapa: 'Cómo funciona la Historia', jackpot: 'Cómo funciona', torneo: 'Reglas del torneo' }[donde] || 'Reglas de este modo'));
    el('opciones-modo').innerHTML = lista.join('');
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => { try { paginaCompleta().document.addEventListener(ev, pintarOpciones); } catch(_) {} });
// Lo que explica "Reglas" en cada modo. Los números salen de datos.js
function verReglas() {
    playSFX('click');
    const donde = lugarActual(), m = enPartida() && metaActual(), meta = m && `Ganas si juntas <b>${m.fichas} ${m.fichas === 1 ? 'ficha' : 'fichas'}</b>`;
    const [titulo, renglones] = {
        tutorial: () => ['Tutorial', ['Kato te lleva paso a paso. Aprieta el botón que señala la flecha.', 'Al final se abren las reglas completas.']],
        individual: () => ['Partida individual', [`${meta} o si al rival se le acaban sus <b>${m.vida} vidas</b>.`, `Con ${EMPATES_DOBLE} empates seguidos la ronda vale doble, con ${EMPATES_DOBLE + 1} triple y con ${EMPATES_DOBLE + 2} llega la muerte súbita.`, pagoDe(gameState.mode).texto + '.']],
        supervivencia: () => ['Supervivencia', [`${meta} o si el rival explota ${m.vida === 1 ? 'una vez' : m.vida + ' veces'}. Tú también tienes ${m.vida === 1 ? '1 vida' : m.vida + ' vidas'}.`, 'Al ganar llega otro rival. Cada 2 victorias sus barras tienen una división más.', 'Desde la tercera ronda con el mismo rival ya no ves sus barras.']],
        mesa: () => ['Mesa', [`${meta} antes que todos o si eres el último en la mesa.`, 'Entregas tu carta hacia un lado y en cada ronda el sentido se invierte: mira la flecha de la esquina.', 'Puedes aventar la carta que recibes a cualquiera de tus dos lados.', 'Si quedan dos, la partida sigue contra el oponente final.']],
        torneo: () => ['Torneo', [`<b>${rondaTorneo()}.</b> ${meta} o si ${gameState.cuatro ? 'los demás se quedan sin vida' : 'el rival se queda sin vida'}.`, pasanEnRonda(gameState.torneo) > 1 ? 'De esta mesa pasan <b>2</b>. Si alguien consigue su lugar antes, los demás siguen jugando por el que falta.' : 'Solo pasa <b>1</b>.', 'Si pierdes, quedas fuera y empiezas otro torneo.']],
        historia: () => { const { rival } = nivelActual(), h = habilidadesVisibles(); return [rival.name, [`${meta} o si le quitas todas sus vidas.`, ...h.map(x => `<b>${x.nombre}:</b> ${x.desc}`), nivelActual().sinObjetos ? 'En este nivel no hay tienda ni objetos.' : 'En la tienda de Kato puedes canjear fichas y comprar objetos sin salir de la partida.', 'Estrellas: ' + METAS_ESTRELLA.join(' · ') + '.']]; },
        mapa: () => ['Modo Historia', ['Elige a qué jefe enfrentar. Cada uno tiene su habilidad y son más difíciles conforme avanzas.', `Derrota a ${NIVELES[0].rival.name} para abrir los niveles 2 al 8.`, ...Object.entries(JEFES_PARA_ABRIR).map(([n, j]) => `El nivel ${n} se abre al derrotar a ${j} jefes.`), 'Las fichas que ganas aquí se gastan en la tienda de Kato.', 'Estrellas: ' + METAS_ESTRELLA.join(' · ') + '.']],
        jackpot: () => ['Jack Pot', ['Junta 3 figuras iguales en la línea.', '<b>Manual:</b> tú paras cada rodillo. El orden de las figuras siempre es el mismo.', '<b>Automático:</b> es pura suerte.', 'La bomba da un avatar, un fondo o unas cartas al azar.']],
        menu: () => ['Opciones', []]
    }[donde]();
    el('reglas-titulo').textContent = titulo;
    el('reglas-texto').innerHTML = renglones.map(r => `<li>${r}</li>`).join('');
    el('reglas-modal').classList.remove('hidden');
}

function updateGlobalPoints() {
    el('total-ganadas').innerText = userData.extra.ganadas;
    el('total-perdidas').innerText = userData.extra.perdidas;
    document.querySelectorAll('.monedero').forEach(m => m.innerHTML = Object.keys(userData.fichas).map(c => `<span><i class="moneda ${c}"></i>${userData.fichas[c]}</span>`).join(''));
}

function saveNameAndProceed() {
    const nombre = document.getElementById('input-name').value.trim();
    if (!nombre) { el('input-name').focus(); abrirTeclado(el('input-name')); return; } // abrirTeclado está en teclado.js
    // Las reglas están en nombres.js. El nombre que ya tenías se respeta
    if (nombre !== userData.name && !nombrePermitido(nombre)) { el('aviso-nombre').textContent = AVISO_NOMBRE; sacudir(el('input-name')); el('input-name').focus(); return; }
    userData.name = nombre;
    userData.prof = document.getElementById('input-profession').value.trim();
    saveData(); playSFX('click');
    document.getElementById('screen-name-input').classList.add('hidden');
    showSetupMenu();
}

function saveData() {
    localStorage.setItem('pb_user_data', JSON.stringify(userData));
    window.dispatchEvent(new Event('progreso')); // cuenta.js lo sube a la cuenta
}

function showSetupMenu() {
    document.getElementById('display-welcome-name').innerText = userData.name;
    document.getElementById('input-profession').value = userData.prof || '';
    
    document.getElementById('motivation-container').innerText = `"${MOTIVATIONAL[Math.floor(Math.random()*MOTIVATIONAL.length)]}"`;
    
    el('super-guardada').classList.toggle('hidden', !hayGuardada('supervivencia'));
    document.getElementById('screen-setup').classList.remove('hidden');
    updatePreviewAvatar();
    pintarNuevas();
    el('btn-tutorial').classList.toggle('primera-vez', !userData.vioTutorial);
    pintarPlaca(); // la gana quien termina la Historia
    mostrarEleccion(); // si jugaste a la vez en otro aparato
    playBGM('menu');
}

// ====== RENDER MENÚ ======
function renderColorOptions() {
    const c = document.getElementById('color-options-container');
    c.innerHTML = COLORS.map(col => `
        <label class="color-label cursor-pointer border-2 p-1 rounded bg-slate-900 flex flex-col items-center transition ${userData.color === col.id ? 'data-selected border-white' : 'border-transparent'}" onclick="selectColor('${col.id}')">
            <span class="w-4 h-4 rounded-full ${col.hex} border border-white"></span>
        </label>
    `).join('');
}

function selectColor(id) {
    registrarColor(id);
    userData.color = id;
    userData.fondo = 'liso'; // para que el color se vea
    renderColorOptions();
    renderFondos();
    updatePreviewAvatar();
    playSFX('click');
    saveData();
    checkAchievements();
}

// Avatar de ícono o de imagen. Si la imagen no existe, se ve el ícono
function avatarHTML(a, clases = '', id = '') {
    const icono = `<i ${id ? `id="${id}"` : ''} class="fa-solid ${a.icon} ${clases}"></i>`;
    return a.foto ? `<img class="avatar-foto" loading="lazy" decoding="async" src="assests/imagenes/${encodeURIComponent(a.foto)}.png" alt="${a.name}" onerror="if(this.nextElementSibling)this.nextElementSibling.hidden=false;this.remove()"><span hidden>${icono}</span>` : icono;
}
// Lo que va detrás del avatar: el fondo que tienes puesto o, si es liso, tu color
const claseFondo = (id = userData.fondo) => id !== 'liso' ? 'con-fondo fondo-' + id : COLORS.find(c => c.id === userData.color)?.hex || 'bg-yellow-400';
const miAvatar = () => STORE_AVATARS.find(a => a.id === userData.avatarId) || STORE_AVATARS[0];

function renderAvatarDrawer() {
    const d = document.getElementById('avatar-drawer');
    d.innerHTML = STORE_AVATARS.filter(a => userData.unlockedAvatars.includes(a.id)).map(a => `
        <div onclick="selectAvatar('${a.id}')" class="avatar-siluette cursor-pointer border-2 p-1 rounded bg-slate-900 flex justify-center items-center h-8 transition ${userData.avatarId === a.id ? 'data-selected border-white' : 'border-transparent'}">
            ${avatarHTML(a, 'text-amber-300')}
        </div>
    `).join('');
}

// Fondos que ya son tuyos, en Editar personaje
function renderFondos() {
    el('fondos-lista').innerHTML = FONDOS.filter(f => userData.fondos.includes(f.id)).map(f =>
        `<button class="${claseFondo(f.id)} ${userData.fondo === f.id ? 'elegido' : ''}" title="${f.name}" aria-label="Fondo ${f.name}" onclick="usarFondo('${f.id}')"></button>`).join('');
}
function usarFondo(id) {
    userData.fondo = id;
    saveData(); playSFX('click');
    renderFondos(); updatePreviewAvatar();
    if(!el('store-modal').classList.contains('hidden')) renderStore();
}

function selectAvatar(id) {
    userData.avatarId = id;
    renderAvatarDrawer();
    updatePreviewAvatar();
    playSFX('click');
    saveData();
    checkAchievements();
}

function updatePreviewAvatar() {
    const box = document.getElementById('preview-avatar-box');
    box.className = `w-16 h-16 rounded-xl border-2 border-white flex items-center justify-center text-slate-900 shadow-xl mb-2 transition-all ${claseFondo()}`;
    
    box.innerHTML = avatarHTML(miAvatar(), 'text-3xl', 'preview-avatar-icon');
}

// ====== TIENDA ======
function toggleStore() {
    const m = document.getElementById('store-modal');
    m.classList.toggle('hidden');
    avisoTienda('');
    faltaCanje = false;
    if(!m.classList.contains('hidden')) renderStore();
    playSFX('click');
    musicaDeTienda(!el('store-modal').classList.contains('hidden'));
}

let pestanaTienda = 'avatares', faltaCanje = false; // faltaCanje = no te alcanzó: la pestaña Canjear se ilumina
const PESTANAS = { avatares: 'Avatares', fondos: 'Fondos', objetos: 'Objetos', reversos: 'Cartas', canje: 'Canjear' };
const fichaHTML = (color, n) => `<span class="precio"><i class="moneda ${color}"></i>${n}</span>`;
const precioAvatar = a => a.precio || (a.caro ? { azul: 1, roja: 1 } : { azul: 1 });
const precioHTML = p => ['azul', 'roja', 'amarilla'].filter(c => p[c]).map(c => fichaHTML(c, p[c])).join(' + ');

function avisoTienda(texto) { el('store-aviso').textContent = texto; }
// Ilumina algo unos segundos y lo deja a la vista
function senalar(n, donde = 'nearest') {
    n.classList.remove('senala');
    void n.offsetWidth;
    n.classList.add('senala');
    n.scrollIntoView({ block: donde, behavior: 'smooth' });
}
function cambiarPestana(p) { pestanaTienda = p; if (p === 'canje') faltaCanje = false; avisoTienda(''); playSFX('click'); renderStore(); el('store-grid').scrollTop = 0; }

function renderStore() {
    updateGlobalPoints();
    el('store-tabs').innerHTML = Object.entries(PESTANAS).map(([id, n]) => `<button class="boton-cab ${id === pestanaTienda ? 'activa' : ''} ${id === 'canje' && faltaCanje ? 'senala' : ''}" data-pestana="${id}" onclick="cambiarPestana('${id}')">${n}</button>`).join('');
    const tarjeta = (id, dibujo, nombre, desc, pie, clase = '') => `<div class="articulo ${clase}" id="store-item-${id}"><div class="articulo-dibujo">${dibujo}</div>${nombre ? `<b>${nombre}</b>` : ''}${desc ? `<small>${desc}</small>` : ''}${pie}</div>`;
    const comprar = (accion, precio) => `<button class="boton oro" onclick="${accion}">${precio}</button>`;
    el('store-grid').className = 'de-' + pestanaTienda;
    el('store-grid').innerHTML = {
        avatares: () => STORE_AVATARS.filter(a => a.foto).map(a => {
            const tuyo = userData.unlockedAvatars.includes(a.id);
            return tarjeta(a.id, avatarHTML(a), a.name, a.desc, userData.avatarId === a.id ? '<em>En uso</em>'
                : tuyo ? `<button class="boton" onclick="usarAvatar('${a.id}')">Usar</button>` : comprar(`buyAvatar('${a.id}')`, precioHTML(precioAvatar(a))), tuyo ? 'tuyo' : '');
        }),
        // Cada fondo se ve con el avatar que tienes puesto
        fondos: () => FONDOS.map(f => {
            const tuyo = userData.fondos.includes(f.id);
            return tarjeta(f.id, `<div class="muestra-fondo ${claseFondo(f.id)}">${avatarHTML(miAvatar())}</div>`, f.name, '', userData.fondo === f.id ? '<em>En uso</em>'
                : tuyo ? `<button class="boton" onclick="usarFondo('${f.id}')">Usar</button>` : comprar(`comprarFondo('${f.id}')`, precioHTML(PRECIO_FONDO)), tuyo ? 'tuyo' : '');
        }),
        objetos: () => OBJETOS.map(o => tarjeta(o.id, `<i class="fa-solid ${o.icon}"></i>`, o.name, o.desc, `<em>Tienes ${userData.objetos[o.id] || 0}</em>` + comprar(`comprarObjeto('${o.id}')`, precioHTML(o.precio)))),
        reversos: () => REVERSOS.map(r => {
            const tuyo = userData.reversos.includes(r.id);
            return tarjeta(r.id, renderCardBackHTML(r.id), r.name, '', userData.reverso === r.id ? '<em>En uso</em>'
                : tuyo ? `<button class="boton" onclick="usarReverso('${r.id}')">Usar</button>` : comprar(`comprarReverso('${r.id}')`, precioHTML(precioReverso(r))), tuyo ? 'tuyo' : '');
        }),
        canje: () => CANJES.map((c, i) => tarjeta('canje' + i, `${fichaHTML(c.da, c.cuantas)} <i class="fa-solid fa-arrow-right"></i> ${fichaHTML(c.recibe, c.n)}`, '', '',
            `<button class="boton oro" onclick="canjear(${i})" ${userData.fichas[c.da] < c.cuantas ? 'disabled' : ''}>Canjear</button>`))
    }[pestanaTienda]().join('');
}

// Cobra en fichas. Cada azul que falte se puede cubrir con 2 rojas
function cobrar({ azul = 0, roja = 0, amarilla = 0 }) {
    const f = userData.fichas, azules = Math.min(azul, f.azul), rojas = roja + (azul - azules) * 2;
    if (f.roja < rojas || f.amarilla < amarilla) return false;
    f.amarilla -= amarilla;
    f.azul -= azules;
    f.roja -= rojas;
    return true;
}
// Paga, entrega y guarda; si no alcanza, avisa y sacude el artículo
// usar = nombre de la función que lo pone, para los avatares, fondos y cartas
function comprarArticulo(id, pagar, entregar, falta, usar) {
    if (!pagar()) {
        avisoTienda(falta);
        faltaCanje = true;
        senalar(document.querySelector('[data-pestana=canje]'));
        sacudir(el('store-item-' + id));
        return playSFX('click');
    }
    entregar();
    faltaCanje = false;
    userData.extra.purchases++;
    saveData();
    checkAchievements();
    avisoTienda('¡Compra lista!');
    const dibujo = usar && el('store-item-' + id).querySelector('.articulo-dibujo').innerHTML;
    renderStore();
    playSFX('compra');
    if (usar) preguntarSiUsar(id, usar, dibujo);
}
// Al comprar un avatar, un fondo o unas cartas, eliges si lo dejas puesto de una vez
function preguntarSiUsar(id, usar, dibujo) {
    el('usar-dibujo').innerHTML = dibujo;
    el('btn-usar').onclick = () => { el('usar-modal').classList.add('hidden'); usar(id); avisoTienda('¡Listo, ya lo tienes puesto!'); };
    el('usar-modal').classList.remove('hidden');
}
function usarDespues() { playSFX('click'); el('usar-modal').classList.add('hidden'); }
function usarAvatar(id) { selectAvatar(id); avisoTienda(''); renderStore(); }
const FALTAN_FICHAS = 'No te alcanza. Gana fichas jugando y cámbialas en Canjear.';
function buyAvatar(id) {
    const a = STORE_AVATARS.find(x => x.id === id);
    comprarArticulo(id, () => cobrar(precioAvatar(a)),
        () => { userData.unlockedAvatars.push(id); renderAvatarDrawer(); }, FALTAN_FICHAS, usarAvatar);
}
function comprarObjeto(id) {
    comprarArticulo(id, () => cobrar(OBJETOS.find(o => o.id === id).precio), () => userData.objetos[id] = (userData.objetos[id] || 0) + 1, FALTAN_FICHAS);
}
function comprarFondo(id) {
    comprarArticulo(id, () => cobrar(PRECIO_FONDO), () => { userData.fondos.push(id); renderFondos(); }, FALTAN_FICHAS, usarFondo);
}
function comprarReverso(id) {
    comprarArticulo(id, () => cobrar(precioReverso(REVERSOS.find(r => r.id === id))), () => userData.reversos.push(id), FALTAN_FICHAS, usarReverso);
}
function usarReverso(id) {
    userData.reverso = id;
    saveData(); avisoTienda(''); renderStore(); playSFX('carta');
}
function canjear(i) {
    const { da, cuantas, recibe, n } = CANJES[i], f = userData.fichas;
    if (f[da] < cuantas) return;
    f[da] -= cuantas;
    f[recibe] += n;
    userData.extra.canjes++;
    saveData(); checkAchievements(); renderStore(); playSFX('ficha');
}

// ====== CONTROL DE MODOS ======
// ====== COLECCIÓN ======
let collectionTab = 'pollito';

// Los avisos hacen fila: el siguiente aparece hasta que el anterior se va, para que no se encimen
const avisosEnFila = [];
let avisoALaVista = false;
function showToast(msg) {
    avisosEnFila.push(msg);
    if(!avisoALaVista) siguienteAviso();
}
function siguienteAviso() {
    avisoALaVista = avisosEnFila.length > 0;
    if(!avisoALaVista) return;
    const wrap = document.createElement('div');
    wrap.className = 'fixed top-16 inset-x-0 flex justify-center z-[150] pointer-events-none';
    wrap.innerHTML = `<div class="toast-pop bg-amber-400 text-slate-950 font-pixel text-[8px] px-3 py-2 rounded-xl border-2 border-white shadow-2xl">${avisosEnFila.shift()}</div>`;
    document.body.appendChild(wrap);
    setTimeout(() => { wrap.remove(); siguienteAviso(); }, 2300);
}

// Desbloquea las cartas vistas durante la partida
function unlockCards(cards) {
    let nuevas = 0;
    cards.forEach(c => {
        if(c && !userData.collection.includes(c.id)) { userData.collection.push(c.id); userData.nuevas.push(c.id); nuevas++; }
    });
    if(nuevas > 0) {
        saveData();
        showToast(`<i class="fa-solid fa-layer-group"></i> ${nuevas === 1 ? '¡Nueva carta en tu colección!' : '¡' + nuevas + ' cartas nuevas en tu colección!'}`);
        checkAchievements();
    }
}

function toggleCollection() {
    const m = document.getElementById('collection-modal');
    m.classList.toggle('hidden');
    if(!m.classList.contains('hidden')) renderCollection();
    playSFX('click');
}

function setCollectionTab(t) {
    collectionTab = t;
    renderCollection();
    playSFX('click');
}

const todasLasCartas = () => ({
    pollito: POLLITO_CARDS.map(c => ({ ...c, type: 'pollito' })),
    bomba: BOMBA_CARDS.map(c => ({ ...c, type: 'bomba' })),
    especial: [...ESPECIALES, ...TROFEOS]
});
// Cartas sin leer: brilla el botón Colección, su pestaña y la carta dice "Nuevo" hasta que la abres
const esNueva = c => userData.nuevas.includes(c.id);
const pintarNuevas = () => el('btn-coleccion').classList.toggle('con-nuevas', userData.nuevas.length > 0);
function renderCollection() {
    const cartas = todasLasCartas();
    const activa = { pollito: 'bg-amber-500 text-slate-950 border-white', bomba: 'bg-blue-600 text-white border-white', especial: 'bg-purple-500 text-white border-white' };
    Object.keys(cartas).forEach(t => {
        el('col-count-' + t).innerText = `${cartas[t].filter(c => userData.collection.includes(c.id)).length}/${cartas[t].length}`;
        el('tab-col-' + t).className = `p-2 rounded-lg text-[9px] font-pixel border-2 ${collectionTab === t ? activa[t] : 'bg-slate-800 text-slate-300 border-slate-600'}${cartas[t].some(esNueva) ? ' con-nuevas' : ''}`;
    });
    el('collection-grid').innerHTML = cartas[collectionTab].map(c => userData.collection.includes(c.id)
        ? `<div class="collection-card cursor-pointer" onclick="openCardDetail('${c.id}')">${renderCardHTML(c)}${esNueva(c) ? '<span class="cinta-nuevo">Nuevo</span>' : ''}</div>`
        : '<div class="collection-card" onclick="shakeLockedCard(this)"><div class="card-locked">?</div></div>').join('');
    pintarFiguras(); // el huevo del trofeo
}

function shakeLockedCard(el) {
    playSFX('click');
    el.classList.remove('card-vibrate');
    void el.offsetWidth;
    el.classList.add('card-vibrate');
    setTimeout(() => el.classList.remove('card-vibrate'), 1000);
}

function openCardDetail(id) {
    const card = Object.values(todasLasCartas()).flat().find(c => c.id === id);
    if(!card) return;
    if(esNueva(card)) {
        userData.nuevas = userData.nuevas.filter(n => n !== id);
        saveData();
        pintarNuevas();
        renderCollection();
    }
    playSFX('click');
    document.getElementById('card-detail-card').innerHTML = `<div class="collection-card">${renderCardHTML(card)}</div>`;
    document.getElementById('card-detail-text').innerText = CARD_TEXTS[id] || card.desc || '';
    pintarFiguras();
    document.getElementById('card-detail-modal').classList.remove('hidden');
}

function closeCardDetail() {
    playSFX('click');
    document.getElementById('card-detail-modal').classList.add('hidden');
}

function returnToMenu() {
    if(!userData.name) return;
    playSFX('click');
    detenerPartida();
    ['screen-name-input', 'screen-game', 'screen-mesa', 'partida-modal', 'puntuacion-modal', 'screen-jackpot', 'game-over-modal', 'tutorial-rules-modal', 'store-modal', 'usar-modal', 'screen-historia', 'screen-torneo', 'torneo-premio', 'tienda-kato', 'collection-modal', 'card-detail-modal', 'achievements-modal', 'salir-modal', 'aviso-especial', 'objetos-modal', 'reglas-modal'].forEach(id => document.getElementById(id).classList.add('hidden'));
    fichasAcumuladas = rivalesVencidos = 0;
    gameState.torneo = null;
    cerrarFondoJackpot();
    saveData();
    showSetupMenu();
}

// PAUSA: detiene la partida. Volver la sigue, Ajustes abre las opciones y Salir pregunta si quieres guardarla
function pausar() {
    if (enPausa) return;
    playSFX('click');
    congelar(true);
    el('pausa-modal').classList.remove('hidden');
}
function quitarPausa() {
    playSFX('click');
    el('pausa-modal').classList.add('hidden');
    congelar(false);
}
function pedirSalir() {
    const tutorial = gameState.mode === 'tutorial';
    playSFX('click');
    el('pausa-modal').classList.add('hidden');
    el('salir-titulo').textContent = tutorial ? '¿Salir del tutorial?' : '¿Guardar la partida?';
    el('salir-texto').textContent = tutorial ? 'Empezará desde el principio la próxima vez.' : gameState.torneo ? 'Si la guardas, la sigues donde se quedó al volver al torneo. Si no, repites esta ronda desde el principio.' : 'Si la guardas, la sigues donde se quedó al volver a entrar a este modo. Si no, empezarás una nueva.';
    el('btn-guardar-salir').classList.toggle('hidden', tutorial);
    el('btn-solo-salir').textContent = tutorial ? 'Sí, salir' : 'Salir sin guardar';
    el('salir-modal').classList.remove('hidden');
}
function cancelarSalir() {
    playSFX('click');
    el('salir-modal').classList.add('hidden');
    if (enPausa) el('pausa-modal').classList.remove('hidden');
}
const hayGuardada = clave => !!userData.guardadas[clave];

// cuatro = modo Mesa, con 4 jugadores
function startGame(mode, cuatro = false) {
    ponerHorizontal();
    playSFX('click');
    userData.prof = document.getElementById('input-profession').value.trim();
    saveData();
    checkAchievements();
    Object.assign(gameState, { mode, cuatro, torneo: null });
    ['screen-setup', 'partida-modal'].forEach(id => el(id).classList.add('hidden'));
    const g = mode === 'tutorial' ? null : tomarGuardada(mode, cuatro);
    if (g) showToast('<i class="fa-solid fa-play"></i> Partida reanudada');
    // Una Mesa guardada en el Oponente final ya es partida de dos
    cuatro && !(g && !g.mesa) ? iniciarMesa(mode, g) : initTableGame(mode, false, null, g);
}

// Pizarrón: victorias por dificultad, mejor racha y totales. El Jack Pot no cuenta aquí
function alternarPuntuacion() {
    playSFX('click');
    const s = userData.stats, sinDificultad = s.mesa - s.mesaPor.facil - s.mesaPor.normal - s.mesaPor.dificil;
    updateGlobalPoints();
    ['facil', 'normal', 'dificil'].forEach(k => { el('stat-' + k).textContent = s[k]; el('mesa-' + k).textContent = s.mesaPor[k]; });
    el('stat-super-streak').textContent = s.superStreak + (s.superStreak === 1 ? ' ganada' : ' ganadas');
    // Antes no se guardaba en qué dificultad ganabas en Mesa
    el('mesa-antes').textContent = sinDificultad > 0 ? `En Mesa llevas ${sinDificultad} más de antes de separarlas por dificultad.` : '';
    el('puntuacion-modal').classList.toggle('hidden');
}

// Partida individual y Mesa: primero se elige la dificultad
function elegirDificultad(cuatro) {
    volverDeAviso = null;
    playSFX('click');
    el('partida-titulo').textContent = cuatro ? 'Mesa' : 'Partida individual';
    el('partida-texto').textContent = cuatro
        ? '4 jugadores. Entregas tu carta al de tu derecha y recibes la del otro lado; en cada ronda el sentido se invierte. Quédatela o aviéntala a cualquiera de los dos lados. Quien pierde su vida sale de la mesa.'
        : 'Tú contra un rival.';
    el('partida-niveles').innerHTML = [['facil', 'Fácil', 'verde'], ['normal', 'Medio', 'azul'], ['dificil', 'Difícil', 'rojo']].map(([m, nombre, color]) =>
        `<button class="boton grande ${color}" onclick="${RASGOS[m].visible ? 'startGame' : 'avisarSinBarras'}('${m}', ${cuatro})">${nombre}<small>${METAS[m].fichas} fichas · ${METAS[m].vida} de vida<br><i class="moneda ${PAGO[m].color}"></i> ${PAGO[m].texto}</small>${hayGuardada(cuatro ? 'mesa-' + m : m) ? '<em class="guardada">Partida guardada</em>' : ''}</button>`).join('') + botonTorneo(cuatro ? 'mesa' : 'individual');
    el('partida-modal').classList.remove('hidden');
}
// Difícil: antes de entrar se explica que no hay barras
function avisarSinBarras(mode, cuatro) {
    playSFX('click');
    el('partida-titulo').textContent = 'Difícil';
    el('partida-texto').innerHTML = `<b class="aviso-dificil"><i class="fa-solid fa-eye-slash"></i> En este modo no hay barras de indicación.</b>Tendrás que deducir cómo ${cuatro ? 'juegan tus rivales' : 'juega tu rival'}. ¡Suerte!`;
    el('partida-niveles').innerHTML = `<button class="boton grande rojo" style="grid-column:1/-1" onclick="startGame('${mode}', ${cuatro})">Entrar</button>`;
    volverDeAviso = () => elegirDificultad(cuatro);
}
let volverDeAviso = null;
function cerrarDificultad() {
    if(volverDeAviso) return volverDeAviso(); // del aviso se regresa a elegir dificultad
    playSFX('click'); el('partida-modal').classList.add('hidden'); }

function startTutorial() { userData.vioTutorial = true; startGame('tutorial'); }

function renderCardHTML(card) {
    if (card.trofeo === 'huevo') return `<div class="vitrina">${figuraHTML('huevo')}<span class="pedestal">${card.name}</span></div>`;
    if (card.trofeo) return `<div class="card-front-bomba card-dorada"><div class="card-inner-bomba"><i class="fa-solid fa-bomb card-main-icon"></i><i class="fa-solid fa-trophy card-sub-icon"></i><span class="card-name">${card.name}</span></div></div>`;
    const p = card.type === 'pollito', tipo = p ? 'fa-kiwi-bird' : 'fa-bomb';
    // Las especiales muestran su símbolo en grande y abajo de qué tipo son
    const [grande, chico] = card.especial ? [card.icon, tipo] : [tipo, card.icon];
    return `<div class="${p ? 'card-front-pollito' : 'card-front-bomba'}${card.especial ? ' card-especial' : ''}"><div class="${p ? 'card-inner-pollito' : 'card-inner-bomba'}">
        <i class="fa-solid ${grande} card-main-icon"></i>
        <i class="fa-solid ${chico} card-sub-icon"></i>
        <span class="card-name">${card.name}</span></div></div>`;
}

function renderCardBackHTML(estilo = userData.reverso) {
    const brilla = (REVERSOS.find(r => r.id === estilo) || {}).brilla;
    return `<div class="card-back w-full h-full reverso-${estilo}"><span class="card-back-text-mid">Pb</span>${brilla ? `<svg class="resplandor" style="--brillo:${brilla}" aria-hidden="true">${['halo', 'luz', 'punta'].map(c => `<rect class="${c}" x="0" y="0" width="100%" height="100%" rx="7" pathLength="100"/>`).join('')}</svg>` : ''}</div>`;
}

const figuraHTML = id => `<canvas width="${PIXELES_FIGURA}" height="${PIXELES_FIGURA}" data-figura="${id}" role="img" aria-label="${figura(id).name}"></canvas>`;
const imagenFigura = {}; // cada imagen se carga una sola vez
function cargarFigura(id) {
    return imagenFigura[id] = imagenFigura[id] || new Promise(ok => {
        const img = new Image();
        img.onload = () => ok(img);
        const delCodigo = 'data:image/png;base64,' + FIGURAS_PIXEL[id];
        img.onerror = () => { img.onerror = null; img.src = delCodigo; };
        img.src = id === 'huevo' ? 'assests/imagenes/jackpot_huevo.png' : delCodigo;
    });
}
async function pintarFigura(c) {
    const img = await cargarFigura(c.dataset.figura), n = PIXELES_FIGURA, g = c.getContext('2d');
    const k = n / Math.max(img.naturalWidth, img.naturalHeight), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    // Si la imagen ya es pixel art a la medida, se copia exacta; si no, se promedia
    g.imageSmoothingEnabled = img.naturalWidth % n > 0 || img.naturalHeight % n > 0;
    g.imageSmoothingQuality = 'high';
    g.clearRect(0, 0, n, n);
    g.drawImage(img, Math.floor((n - w) / 2), Math.floor((n - h) / 2), w, h);
}
function pintarFiguras() { document.querySelectorAll('canvas[data-figura]').forEach(pintarFigura); }

// FONDO DEL JACK POT: un pasillo verde en pixeles con las figuras cayendo despacio. Todo se dibuja con código
const FRUTAS_FONDO = { cuantas: 16, lenta: 7, rapida: 14 }; // velocidad en pixeles grandes por segundo
let fondoJp = null;
function dibujarPasillo(W, H) {
    const lienzo = document.createElement('canvas');
    lienzo.width = W; lienzo.height = H;
    const g = lienzo.getContext('2d'), datos = g.createImageData(W, H), cx = W / 2, cy = H * .46;
    const parte = n => n - Math.floor(n);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (x + .5 - cx) / cx, dy = (y + .5 - cy) / (H / 2), m = Math.max(Math.abs(dx), Math.abs(dy), .001);
        const lejos = 1 / m, tramo = parte(lejos * 1.1), u = dx / m, v = dy / m;
        let color;
        if (m < .17) { // puerta iluminada al fondo
            const px = dx / .17, py = dy / .17;
            color = Math.abs(px) < .5 && py > -.55 ? (Math.abs(px) > .4 || py < -.42 ? [255, 210, 74] : [190, 245, 170]) : [38, 122, 70];
        } else if (Math.abs(dx) >= Math.abs(dy)) { // paredes con columnas, zócalo y moldura
            color = tramo < .16 ? [24, 92, 52] : v > .42 ? [30, 108, 60] : [58, 164, 92];
            if (v > .36 && v <= .42) color = [232, 190, 70];
            if (v > -.5 && v < .12 && tramo > .4 && tramo < .78) color = tramo < .45 || tramo > .73 || v < -.44 || v > .06 ? [232, 190, 70] : [24, 92, 52];
        } else if (dy > 0) color = (Math.floor((u + 1) * 3) + Math.floor(lejos * 2.2)) % 2 ? [126, 214, 120] : [36, 128, 66]; // piso
        else color = Math.abs(u) < .22 && tramo > .35 && tramo < .75 ? [246, 255, 200] : [20, 78, 46]; // techo con lámparas
        const luz = m < .17 ? 1 : .42 + Math.ceil(m * 6) / 6 * .5; // la luz baja por escalones, como en los juegos viejos
        const i = (y * W + x) * 4;
        color.forEach((n, k) => datos.data[i + k] = n * luz);
        datos.data[i + 3] = 255;
    }
    g.putImageData(datos, 0, 0);
    return lienzo;
}
function abrirFondoJackpot() {
    cerrarFondoJackpot();
    const c = el('jp-fondo'), g = c.getContext('2d');
    const f = fondoJp = { cuadro: 0, frutas: [], antes: performance.now(), pintado: 0 };
    f.medir = () => {
        const grande = Math.max(3, Math.round(innerHeight / 180)); // cuánto mide cada pixel del fondo
        c.width = Math.ceil(innerWidth / grande); c.height = Math.ceil(innerHeight / grande);
        f.pasillo = dibujarPasillo(c.width, c.height);
        f.frutas.forEach(n => n.x = n.lugar * (c.width + 20) - 20);
    };
    for (let i = 0; i < FRUTAS_FONDO.cuantas; i++) {
        const dibujo = document.createElement('canvas');
        dibujo.width = dibujo.height = PIXELES_FIGURA;
        dibujo.dataset.figura = FIGURAS[i % FIGURAS.length].id;
        pintarFigura(dibujo);
        // Repartidas a lo ancho y a distintas alturas para que no caigan juntas
        f.frutas.push({ dibujo, lugar: ((i * 5) % FRUTAS_FONDO.cuantas + Math.random() * .7) / FRUTAS_FONDO.cuantas, x: 0, y: Math.random() * 220 - 30,
            v: FRUTAS_FONDO.lenta + Math.random() * (FRUTAS_FONDO.rapida - FRUTAS_FONDO.lenta) });
    }
    f.medir();
    addEventListener('resize', f.medir);
    const pintar = ahora => {
        f.cuadro = requestAnimationFrame(pintar);
        if (ahora - f.pintado < 45) return; // unas 20 veces por segundo: basta y no gasta batería
        f.pintado = ahora;
        const s = Math.min(.2, Math.max(0, ahora - f.antes) / 1000);
        f.antes = ahora;
        g.drawImage(f.pasillo, 0, 0);
        f.frutas.forEach(n => {
            n.y += n.v * s;
            if (n.y > c.height) { n.y = -22 - Math.random() * 30; n.lugar = Math.random(); n.x = n.lugar * (c.width + 20) - 20; }
            g.drawImage(n.dibujo, Math.round(n.x), Math.round(n.y));
        });
    };
    f.cuadro = requestAnimationFrame(pintar);
}
function cerrarFondoJackpot() {
    if (!fondoJp) return;
    cancelAnimationFrame(fondoJp.cuadro);
    removeEventListener('resize', fondoJp.medir);
    fondoJp = null;
}

// SONIDO DE LA RULETA GIRANDO: se genera con código, sin archivo.
// Cada figura que pasa toca una nota; la melodía se repite en cada vuelta y sube con cada rodillo que falta por parar
const NOTAS_GIRO = [523, 659, 784, 1047, 784, 1175, 1047, 659]; // una por figura
let ctxGiro = null;
function prepararGiro() {
    try {
        ctxGiro = ctxGiro || new (window.AudioContext || window.webkitAudioContext)();
        ctxGiro.resume();
    } catch (e) { ctxGiro = null; }
}
function sonarGiro(figuraActual, rodillo, atrasoMs) {
    if (!ctxGiro || !opciones.rodillos || sinSonido || !volumen.efectos || ctxGiro.state !== 'running') return;
    // Se programa un instante después para compensar los saltos entre cuadros y que el ritmo salga parejo
    const t = ctxGiro.currentTime + Math.max(0, .03 - atrasoMs / 1000), subida = [1, 1.122, 1.26][rodillo];
    const nota = (tipo, frec, fuerza, dura) => {
        const o = ctxGiro.createOscillator(), g = ctxGiro.createGain();
        o.type = tipo;
        o.frequency.setValueAtTime(frec, t);
        g.gain.setValueAtTime(fuerza * volumen.efectos, t);
        g.gain.exponentialRampToValueAtTime(.0001, t + dura);
        o.connect(g).connect(ctxGiro.destination);
        o.start(t);
        o.stop(t + dura);
    };
    nota('square', NOTAS_GIRO[figuraActual] * subida, .14, .05); // melodía
    nota('triangle', 170, .4, .025); // golpecito mecánico
}

const jp = { pos: [0, 0, 0], gira: [false, false, false], ritmo: RITMO_JACKPOT, modo: null, cuadro: 0, antes: 0 };

function abrirJackpot() {
    playSFX('click');
    ponerHorizontal();
    el('screen-setup').classList.add('hidden');
    el('screen-jackpot').classList.remove('hidden');
    document.querySelectorAll('.jp-tira').forEach((t, i) => {
        // Se repite el final arriba y el inicio abajo para que la vuelta no se note
        const s = TIRAS[i];
        t.innerHTML = [s[7], ...s, s[0], s[1]].map(id => `<div>${figuraHTML(id)}</div>`).join('');
        pintarRodillo(i);
    });
    el('jp-premios').innerHTML = FIGURAS.map(f => `<div id="jp-premio-${f.id}"><span class="jp-tres">${figuraHTML(f.id).repeat(3)}</span><span>${f.premio === 'sorpresa' ? 'Sorpresa' : precioHTML(f.premio)}</span></div>`).join('');
    pintarFiguras();
    abrirFondoJackpot();
    el('jp-manual').innerHTML = `<b>Manual</b><small>Tú los paras</small>${precioHTML(COSTO_JACKPOT.manual)}`;
    el('jp-auto').innerHTML = `<b>Automático</b><small>Pura suerte</small>${precioHTML(COSTO_JACKPOT.auto)}`;
    el('jp-mensaje').textContent = 'Junta 3 figuras iguales en la línea.';
    updateGlobalPoints();
    playBGM('jackpot');
}
function pintarRodillo(i) {
    const p = ((jp.pos[i] % 8) + 8) % 8;
    document.querySelectorAll('.jp-tira')[i].style.transform = `translateY(${-p / 11 * 100}%)`;
}
const enLinea = i => TIRAS[i][((Math.round(jp.pos[i]) % 8) + 8) % 8];

async function girarJackpot(modo) {
    if (jp.modo) return;
    if (!cobrar(COSTO_JACKPOT[modo])) {
        el('jp-mensaje').textContent = 'Te faltan fichas amarillas. Gánalas jugando o cámbialas en la Tienda.';
        sacudir(el('jp-mensaje'));
        return playSFX('click');
    }
    userData.stats.tiradas++;
    saveData();
    updateGlobalPoints();
    jp.modo = modo;
    document.querySelectorAll('#jp-premios .ganado').forEach(p => p.classList.remove('ganado'));
    el('jp-rodillos').classList.remove('gano');
    el('jp-volver').disabled = true; // no se puede salir con la tirada pagada
    el('jp-jugar').classList.add('hidden');
    el('jp-mensaje').textContent = modo === 'manual' ? 'Agarra el ritmo y para cada rodillo.' : 'Girando…';
    el('jp-palanca').classList.remove('jala');
    void el('jp-palanca').offsetWidth;
    el('jp-palanca').classList.add('jala');
    playSFX('palanca');
    prepararGiro();
    const dormir = ms => new Promise(ok => setTimeout(ok, ms));
    await dormir(420);
    jp.gira = [true, true, true];
    jp.ritmo = modo === 'manual' ? RITMO_JACKPOT : [55, 55, 55];
    jp.antes = performance.now();
    jp.cuadro = requestAnimationFrame(moverRodillos);

    if (modo === 'manual') {
        el('jp-parar').classList.remove('hidden');
        await new Promise(ok => jp.alParar = ok);
        el('jp-parar').classList.add('hidden');
    } else {
        const salida = sortearJackpot();
        for (let i = 0; i < 3; i++) {
            await dormir(i ? 650 : 1100);
            await frenarEn(i, TIRAS[i].indexOf(salida[i]));
        }
    }
    await dormir(350);
    darPremioJackpot();
    jp.modo = null;
    el('jp-volver').disabled = false;
    el('jp-jugar').classList.remove('hidden');
}
function moverRodillos(ahora) {
    const paso = Math.max(0, ahora - jp.antes);
    jp.antes = ahora;
    const suena = jp.gira.indexOf(true); // se oye el siguiente rodillo por parar
    jp.gira.forEach((g, i) => {
        if (!g) return;
        const antes = Math.round(jp.pos[i]);
        jp.pos[i] -= paso / jp.ritmo[i];
        pintarRodillo(i);
        const actual = Math.round(jp.pos[i]);
        if (i === suena && actual !== antes) sonarGiro(((actual % 8) + 8) % 8, i, (actual + .5 - jp.pos[i]) * jp.ritmo[i]);
    });
    if (jp.gira.some(g => g)) jp.cuadro = requestAnimationFrame(moverRodillos);
}
// Automático: primero se decide el premio con su probabilidad exacta; si no toca, salen figuras distintas
function sortearJackpot() {
    let dado = Math.random();
    const gana = FIGURAS.find(f => (dado -= f.prob) < 0);
    if (gana) return [gana.id, gana.id, gana.id];
    const azar = () => FIGURAS[Math.floor(Math.random() * FIGURAS.length)].id;
    let t;
    do t = [azar(), azar(), azar()]; while (t[0] === t[1] && t[1] === t[2]);
    return t;
}
// Acomoda el rodillo en una figura exacta con un pequeño rebote
function asentar(i, desde, hasta, ms) {
    jp.gira[i] = false;
    playSFX('rodillo');
    return new Promise(ok => {
        const t0 = performance.now();
        const paso = t => {
            const k = Math.min(1, Math.max(0, (t - t0) / ms));
            jp.pos[i] = desde + (hasta - desde) * (1 - (1 - k) ** 3);
            pintarRodillo(i);
            k < 1 ? requestAnimationFrame(paso) : ok();
        };
        requestAnimationFrame(paso);
    });
}
const frenarEn = (i, indice) => asentar(i, indice + 3, indice, 380);

// Manual: se queda la figura más cercana a la línea en el instante en que aprietas. No hay truco
function pararRodillo() {
    if (jp.modo !== 'manual') return;
    const i = jp.gira.indexOf(true);
    if (i < 0) return;
    const fin = asentar(i, jp.pos[i], Math.round(jp.pos[i]), 90);
    if (i === 2) fin.then(jp.alParar);
}
document.getElementById('jp-parar').addEventListener('pointerdown', e => { e.preventDefault(); pararRodillo(); });
document.getElementById('jp-rodillos').addEventListener('pointerdown', pararRodillo);
document.addEventListener('keydown', e => {
    if (e.repeat || jp.modo !== 'manual' || (e.code !== 'Space' && e.code !== 'Enter')) return;
    e.preventDefault();
    pararRodillo();
});

function darPremioJackpot() {
    const [a, b, c] = [0, 1, 2].map(enLinea);
    if (a !== b || b !== c) {
        el('jp-mensaje').textContent = a === b || b === c || a === c ? '¡Casi! Te faltó una.' : 'Nada esta vez. ¡Otra!';
        return;
    }
    const f = figura(a), mayor = a === 'huevo';
    userData.stats.jackpot++;
    if (mayor) userData.extra.huevosJackpot++;
    let texto, premio = f.premio;
    if (premio === 'sorpresa') {
        const cosas = [
            ...STORE_AVATARS.filter(x => x.foto && !userData.unlockedAvatars.includes(x.id)).map(x => ({ texto: x.name ? `el avatar ${x.name}` : 'un avatar nuevo', dar: () => { userData.unlockedAvatars.push(x.id); renderAvatarDrawer(); } })),
            ...REVERSOS.filter(x => !userData.reversos.includes(x.id)).map(x => ({ texto: `el reverso ${x.name}`, dar: () => userData.reversos.push(x.id) })),
            ...FONDOS.filter(x => !userData.fondos.includes(x.id)).map(x => ({ texto: `el fondo ${x.name}`, dar: () => userData.fondos.push(x.id) }))
        ];
        const cosa = cosas[Math.floor(Math.random() * cosas.length)];
        if (cosa) { cosa.dar(); texto = cosa.texto; } else premio = { azul: 1 }; // ya tienes todo
    }
    if (!texto) {
        Object.entries(premio).forEach(([color, n]) => userData.fichas[color] += n);
        texto = precioHTML(premio);
    }
    saveData();
    checkAchievements();
    updateGlobalPoints();
    el('jp-mensaje').innerHTML = `<b>${mayor ? '¡PREMIO MAYOR!' : `¡3 ${f.name}!`}</b> Ganaste ${texto}`;
    el('jp-premio-' + a).classList.add('ganado');
    el('jp-rodillos').classList.add('gano');
    playSFX(mayor ? 'premio-mayor' : 'premio');
    const r = el('jp-rodillos').getBoundingClientRect();
    for (let i = 0; i < (mayor ? 6 : 1); i++) setTimeout(() => chispas(r.left + r.width * (mayor ? Math.random() : .5), r.top + r.height * (mayor ? Math.random() : .5), 34, r.width * .6), i * 280);
}

// Registra una partida terminada (win = ganada). El tutorial cuenta como completado al terminar.
function recordGame(mode, win) {
    userData.extra.games++;
    if(win || mode === 'tutorial') userData.extra.modesDone[mode] = true;
    saveData();
    checkAchievements();
}

function checkAchievements() {
    if(!userData.name) return;
    ACHIEVEMENTS.forEach(a => {
        if(!userData.ach[a.id] && a.check()) {
            userData.ach[a.id] = true;
            saveData();
            showToast(`<i class="fa-solid fa-trophy"></i> ¡Logro: ${a.hidden ? 'oculto - ' : ''}${a.name}!`);
        }
    });
}

function toggleAchievements() {
    const m = document.getElementById('achievements-modal');
    m.classList.toggle('hidden');
    if(!m.classList.contains('hidden')) { checkAchievements(); renderAchievements(); }
    playSFX('click');
}

function renderAchievements() {
    const total = ACHIEVEMENTS.length;
    const got = ACHIEVEMENTS.filter(a => userData.ach[a.id]).length;
    document.getElementById('ach-count').innerText = `${got}/${total}`;
    document.getElementById('achievements-grid').innerHTML = ACHIEVEMENTS.map(a => {
        const on = !!userData.ach[a.id];
        if(!on && a.hidden) {
            return `<div class="ach-card" style="background:#000;border-color:#334155;color:#64748b"><i class="fa-solid fa-question ach-icon"></i><div class="ach-name">???</div><div class="ach-desc">Logro oculto</div></div>`;
        }
        if(!on) {
            return `<div class="ach-card" style="background:#334155;border-color:#475569;color:#94a3b8;filter:grayscale(1)"><i class="fa-solid ${a.icon} ach-icon"></i><div class="ach-name">${a.name}</div><div class="ach-desc">${a.desc}</div></div>`;
        }
        const bg = a.hidden ? 'linear-gradient(135deg,#fde047,#d97706)' : a.color;
        const border = a.hidden ? '#fef3c7' : '#ffffff';
        return `<div class="ach-card" style="background:${bg};border-color:${border};color:#0f172a"><i class="fa-solid ${a.icon} ach-icon"></i><div class="ach-name">${a.name}</div><div class="ach-desc">${a.desc}</div></div>`;
    }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    const inp = document.getElementById('input-profession');
    if(inp) inp.addEventListener('change', () => {
        userData.prof = inp.value.trim();
        saveData();
        checkAchievements();
    });
});

// ====== UTILIDADES ======
function setPanel(msg, btns) {
    document.getElementById('action-message').innerHTML = msg;
    document.getElementById('action-buttons').innerHTML = btns;
}

// Eliminar intro 3 seg. Al entrar o salir de una cuenta la página se recarga y ya no se repite
setTimeout(() => {
    const intro = document.getElementById('intro-screen');
    if(intro) intro.style.display = 'none';
}, sessionStorage.getItem('pb_sin_intro') ? 0 : 3000);
sessionStorage.removeItem('pb_sin_intro');
// ====== PORTADA, PERSONAJE Y AJUSTES ======
let sinSonido = false;

// Comenzar -> personaje -> menú
async function comenzar() {
    playSFX('click');
    await ponerHorizontal();
    el('portada').classList.add('hidden');
    playBGM('menu');
    editarPersonaje(true);
}

function editarPersonaje(desdePortada) {
    if (desdePortada !== undefined) vieneDelMenu = !desdePortada;
    else vieneDelMenu = true;
    el('ajustes').classList.add('hidden');
    ['screen-setup', 'screen-game'].forEach(id => el(id).classList.add('hidden'));
    el('input-name').value = userData.name || '';
    el('aviso-nombre').textContent = '';
    el('input-profession').value = userData.prof || '';
    el('editor').classList.add('hidden');
    el('screen-name-input').classList.remove('editando');
    renderColorOptions(); renderAvatarDrawer(); renderFondos(); updatePreviewAvatar();
    el('screen-name-input').classList.remove('hidden');
}
function alternarAjustes() { playSFX('click'); pintarVolumen(); pintarOpciones(); const enMenu = lugarActual() === 'menu'; document.querySelectorAll('.solo-menu').forEach(b => b.classList.toggle('hidden', !enMenu)); if (!vencido(FASE_2)) el('btn-creditos').classList.add('hidden'); /* solo tras vencer al último jefe */ el('ajustes').classList.toggle('hidden'); }
function alternarSonido() {
    sinSonido = !sinSonido;
    document.querySelectorAll('audio').forEach(a => a.muted = sinSonido);
    el('btn-sonido').textContent = sinSonido ? 'Activar sonido' : 'Silenciar sonido';
}
// Después de la intro siempre aparece la portada
document.addEventListener('DOMContentLoaded', () => {
    el('screen-setup').classList.add('hidden');
    el('screen-name-input').classList.add('hidden');
    el('portada').classList.remove('hidden');
});

// ====== EDITOR Y LOGO EN PIXELES ======
// Al editar, arriba va Continuar en lugar de Volver: te regresa a donde escribes tu nombre
function alternarEditor(abrir = el('editor').classList.contains('hidden')) {
    playSFX('click');
    el('editor').classList.toggle('hidden', !abrir);
    el('screen-name-input').classList.toggle('editando', abrir);
}

// Cada letra se arma con cuadritos; O = huevo, Q = bomba
const LETRAS = {
    P:['11110','11011','11011','11110','11000','11000','11000'],
    L:['11000','11000','11000','11000','11000','11000','11111'],
    I:['11111','00100','00100','00100','00100','00100','11111'],
    T:['11111','00100','00100','00100','00100','00100','00100'],
    S:['01111','11000','11000','01110','00011','00011','11110'],
    Y:['11011','11011','11011','01110','00100','00100','00100'],
    B:['11110','11011','11011','11110','11011','11011','11110'],
    M:['10001','11011','11111','10101','10001','10001','10001'],
    A:['01110','11011','11011','11111','11011','11011','11011'],
    O:['00100','01110','11111','11111','11111','11111','01110'],
    Q:['00012','00020','01110','11111','11111','11111','01110']
};
const POLLITO_PX = ['0001111000','0011111100','0112112110','0111331110','4111331114','4411111144','0111111110','0011111100','0003003000','0033033000'];
const TONOS_POLLITO = { 1: '#ffd93b', 2: '#14192e', 3: '#ff8a1f', 4: '#f2b01e' };
// Dibuja una cuadrícula de pixeles; con "svg" la envuelve en su propio <svg>
function dibujarPixeles(filas, t, x0, y0, svg) {
    const r = filas.map((f, y) => [...f].map((v, x) => TONOS_POLLITO[v]
        ? `<rect x="${x0 + x * t}" y="${y0 + y * t}" width="${t * 1.03}" height="${t * 1.03}" fill="${TONOS_POLLITO[v]}"/>` : '').join('')).join('');
    return svg ? `<svg ${svg} shape-rendering="crispEdges">${r}</svg>` : r;
}
// Cada letra es su propio grupo para poder moverla; O = huevo que se rompe, Q = bomba que explota
function palabra(texto, claro, oscuro) {
    const letras = [...texto].map((l, i) => {
        const x0 = i * 6 + 1;
        const partes = { arriba: ['', ''], abajo: ['', ''], mecha: ['', ''] };
        LETRAS[l].forEach((fila, y) => [...fila].forEach((v, x) => {
            if (v === '0') return;
            const px = x0 + x;
            let color = y < 4 ? claro : oscuro, parte = 'abajo';
            if (l === 'O') {
                color = (x > 2 && y > 3) || y === 6 ? '#d8d2c4' : '#fffdf5';
                if (y < 3 || (y === 3 && x % 2 === 0)) parte = 'arriba'; // corte en zigzag
            }
            if (l === 'Q') {
                color = v === '2' ? '#ffb13b' : (x === 1 && y === 3 ? '#9aa0b8' : '#2b2e40');
                if (v === '2') parte = 'mecha';
            }
            partes[parte][0] += `<rect x="${px - .45}" y="${y + .55}" width="1.9" height="2.3"/>`;
            partes[parte][1] += `<rect x="${px}" y="${y + 1}" width="1.03" height="1.03" fill="${color}"/>`;
        }));
        const g = (clase, [borde, relleno]) => `<g class="${clase}"><g fill="#0d0f2b">${borde}</g>${relleno}</g>`;
        const toque = `<rect x="${x0 - .5}" y="0" width="6" height="9" fill="transparent"/>`;
        let dentro;
        if (l === 'O') {
            const grieta = [[0, 4], [.5, 3.5], [1, 4], [1.5, 4.5], [2, 4], [2.5, 3.5], [3, 4], [3.5, 4.5], [4, 4], [4.5, 3.5]]
                .map(([x, y]) => `<rect x="${x0 + x}" y="${y + .5}" width=".5" height=".5" fill="#3a3550"/>`).join('');
            dentro = `<g class="huevo-logo" role="button" tabindex="0" aria-label="Romper huevo">${toque}<g class="pollito-logo">${dibujarPixeles(POLLITO_PX, .5, x0, 2.4)}</g>` +
                g('medio-abajo', partes.abajo) + g('medio-arriba', partes.arriba) + `<g class="grieta">${grieta}</g></g>`;
        } else if (l === 'Q') {
            dentro = `<g class="bomba-logo" role="button" tabindex="0" aria-label="Explotar bomba">${toque}<g class="cuerpo">${g('', partes.abajo)}${g('mecha', partes.mecha)}</g></g>`;
        } else dentro = g('', partes.abajo);
        return `<g class="letra" style="--i:${i}">${dentro}</g>`;
    }).join('');
    const ancho = texto.length * 6 + 1;
    return `<svg viewBox="0 0 ${ancho} 11" style="width:${ancho / 49 * 100}%" shape-rendering="crispEdges">${letras}</svg>`;
}
function romperHuevo(h) {
    if (h.classList.contains('roto')) return;
    playSFX('cascaron');
    h.classList.remove('tiembla', 'nace');
    h.classList.add('roto');
    setTimeout(() => { h.classList.remove('roto'); h.classList.add('nace'); }, 2200);
}
function explotarBombaLogo(b) {
    if (b.classList.contains('rota')) return;
    b.classList.remove('nace');
    b.classList.add('rota');
    setTimeout(() => {
        const c = b.getBoundingClientRect();
        playSFX('explosion');
        chispas(c.left + c.width / 2, c.top + c.height / 2, 34, c.width * 2.4);
    }, 260);
    // desaparece un segundo y luego aparece otra, aunque el celular tenga apagadas las animaciones
    setTimeout(() => b.classList.add('ida'), 300);
    setTimeout(() => { b.classList.remove('rota', 'ida'); b.classList.add('nace'); }, 1300);
}
const LAPIZ = ['00000022','00000222','00001120','00011100','00111000','01110000','33100000','33000000'];
document.addEventListener('DOMContentLoaded', () => {
    const logo = document.querySelector('.logo');
    logo.innerHTML =
        palabra('POLLITOS', '#ffe04d', '#f29d1f') + palabra('Y', '#fff', '#c9cce0') + palabra('BQMBAS', '#5aa8ff', '#2563d9');
    const tocar = e => {
        const h = e.target.closest('.huevo-logo'), b = e.target.closest('.bomba-logo');
        if (h) romperHuevo(h);
        if (b) explotarBombaLogo(b);
    };
    logo.addEventListener('click', tocar);
    logo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e); } });
    // De vez en cuando un huevo tiembla y se agrieta, como si fuera a nacer
    setInterval(() => {
        if (el('portada').classList.contains('hidden')) return;
        const libres = logo.querySelectorAll('.huevo-logo:not(.roto):not(.tiembla)');
        const h = libres[Math.floor(Math.random() * libres.length)];
        if (!h) return;
        h.classList.remove('nace');
        h.classList.add('tiembla');
        setTimeout(() => h.classList.remove('tiembla'), 1100);
    }, 1700);
    const tonos = { 1: '#ffd24a', 2: '#ff7b9c', 3: '#e8c39e' };
    el('btn-editar').innerHTML = '<svg width="26" height="26" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
        LAPIZ.map((f, y) => [...f].map((v, x) => tonos[v] ? `<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${tonos[v]}"/>` : '').join('')).join('') + '</svg> Editar';
});

// ====== POLLITO TUTORIAL ======
// Cada texto: [mensaje, qué resaltar, true si hay que apretar el primero de los resaltados, texto del botón]
const miniCartas = (...tipos) => `<span class="mini-cartas">${tipos.map((t, i) => `<span>${renderCardHTML({ ...(t === 'pollito' ? POLLITO_CARDS[7 + i] : BOMBA_CARDS[2]), type: t })}</span>`).join('')}</span>`;
const PASOS = {
    '0-inicio': [
        ['¡Hola! Me llamo <b>Kato</b>. Este es un juego de cartas basado en el <b>engaño</b>: ves tu carta y la <b>intercambias</b> con tu rival.'],
        ['El intercambio es <b>obligatorio</b>, pero descuida: después puedes <b>quedarte</b> con la carta que te dio el rival o <b>regresársela</b>.'],
        [miniCartas('pollito', 'bomba') + 'Hay dos tipos de cartas: <b class="am">pollito</b> y <b class="az">bomba</b>.'],
        ['Los <b class="am">pollitos</b> te dan <b>fichas</b>. Te conviene quedártelos.', '#fichas-jugador'],
        ['Las <b class="az">bombas</b> te quitan <b>vida</b>. Mejor aviéntalas.', '#vida-jugador'],
        ['Para <b>ganar</b>, junta las fichas de la meta o deja al rival sin vida.', '#marcador-rival, #fichas-jugador'],
        ['Al final de la ronda puedes quedarte con <b>más de una carta</b>.'],
        [miniCartas('pollito', 'pollito') + 'Si son <b>iguales</b>, su efecto se <b>dobla</b>: 2 pollitos dan 2 fichas y 2 bombas quitan el doble.'],
        [miniCartas('pollito', 'bomba') + 'Si son un <b class="am">pollito</b> y una <b class="az">bomba</b>, se <b>desactivan</b> y no pasa nada.'],
        ['Puedes <b>preguntarle</b> al rival qué carta te dio. Tú decides si le crees o no.'],
        ['Él también te preguntará por la tuya. Puedes decir la <b class="si">verdad</b> o <b class="no">mentir</b>.'],
        ['¿Cómo saber qué hará? Con estas dos barras: <b class="cred">Credibilidad</b> y <b class="conf">Confianza</b>. Pueden cambiar en cada ronda.', '#rasgos'],
        ['Veamos dos ejemplos. Ahí te explico cuándo fijarte en cada barra.', '#rasgos']],
    '1-reparto': [['Una carta para cada quien, boca abajo.', '#mesa .naipe-mesa']],
    '1-ver': [['Presta atención a lo que dice: tu rival te pregunta. El letrero te dice qué hacer: revela tu carta.', '#btn-ver, #globo-rival, #action-message', true]],
    '1-mencion': [
        ['Cada carta que revelas se guarda en tu <b>álbum</b>. Míralo en el menú, en Colección.', '#player-card-slot .naipe-mesa'],
        ['Te tocó un <b class="am">pollito</b>, pero debes entregarlo. Sería mejor que él te regresara la carta.', '#player-card-slot .naipe-mesa'],
        ['Al inicio hay que decirle qué carta tenemos. En ese momento fíjate en la <b>primera barra</b>: <b class="cred">Credibilidad</b>.', '#rasgo-cred, #action-message'],
        ['<b class="cred">Credibilidad</b>: qué tanto confía en <b>lo que tú le dices</b>. Si es alta, es mejor <b class="no">mentirle</b>. Si es baja, conviene jugar con su mente diciendo la <b class="si">verdad</b>.', '#rasgo-cred'],
        ['Aquí está llena: te va a creer. <b class="no">Miente</b>: dile que es una <b class="az">bomba</b> para que te lo aviente.', '[data-op=mentira], #rasgo-cred, #action-message', true]],
    '1-cambiar': [
        ['¿Te arrepientes? Antes de intercambiar puedes ver tu carta o cambiar tu respuesta.', '#btn-ver, [data-op=verdad], [data-op=mentira]'],
        ['Presta atención a lo que dicen: ya le <b class="no">mentiste</b>. Ahora intercambien las cartas.', '[data-op=cambiar], #globo-rival, #globo-jugador', true]],
    '1-preguntar': [['Ahora tienes su carta. Pregúntale qué te entregó.', '[data-op=preguntar], #player-card-slot .naipe-mesa', true]],
    '1-recordar': [
        ['Ya te contestó, pero ¿le crees? Cuando le preguntes, fíjate en la <b>segunda barra</b>: <b class="conf">Confianza</b>.', '#rasgo-conf, #globo-rival'],
        ['<b class="conf">Confianza</b>: qué tan probable es que te diga la <b class="si">verdad</b>. Si está alta, <b class="si">créele</b>. Si está baja, <b class="no">desconfía</b>.', '#rasgo-conf'],
        ['Pero las barras no siempre se cumplen: también cuenta la <b>suerte</b>.', '#rasgos'],
        ['¿Olvidaste qué le diste? Aquí lo recuerdas.', '#btn-recordar', true]],
    '1-decision': [['Presta atención a lo que dice: es un <b class="am">pollito</b>. Su <b class="conf">Confianza</b> está llena, así que <b class="si">créele</b>. ¡Quédatelo!', '[data-op=quedar], #globo-rival, #rasgo-conf', true]],
    '1-fin': [
        ['¡Te creyó! Te aventó tu pollito y te quedaste el suyo: ganaste <b>2</b> fichas.', '#fichas-jugador, #globo-rival'],
        ['Ahora veamos qué hacer con una bomba.']],
    '2-ver': [['Otra vez te pregunta. Revela tu carta.', '#btn-ver, #globo-rival, #action-message', true]],
    '2-mencion': [
        ['¡Una <b class="az">bomba</b>! Hay que <b class="no">engañarlo</b> para convencerlo de quedarse con esa carta.', '#player-card-slot .naipe-mesa'],
        ['Primera barra, <b class="cred">Credibilidad</b>: sigue llena. <b class="no">Miente</b>: dile que es un <b class="am">pollito</b>.', '[data-op=mentira], #rasgo-cred, #action-message', true]],
    '2-cambiar': [['Ahora intercambien las cartas.', '[data-op=cambiar], #globo-rival, #globo-jugador', true]],
    '2-preguntar': [['¿Y qué te dio él? Pregúntale.', '[data-op=preguntar], #player-card-slot .naipe-mesa', true]],
    '2-decision': [['Presta atención a lo que dice: es una <b class="az">bomba</b>. Segunda barra, <b class="conf">Confianza</b>: está llena, <b class="si">créele</b>. ¡Aviéntasela!', '[data-op=aventar], #globo-rival, #rasgo-conf', true]],
    '2-fin': [
        ['¡Bum! Las 2 bombas le quitaron <b>2</b> de vida.', '#vida-rival'],
        ['Confiar o no confiar, decir la <b class="si">verdad</b> o <b class="no">mentir</b>, <b>¡que comience el juego!</b>', null, false, '¡A jugar!']]
};
async function paso(ronda, nombre) {
    if (gameState.mode !== 'tutorial') return;
    for (const [texto, foco, accion, boton] of PASOS[`${ronda}-${nombre}`] || [])
        await guia(texto, { foco, accion, boton });
}

let guiaPermite = null; // mientras el pollito habla, solo sirve este botón
let guiaCuadro = 0;
let guiaHistorial = []; // todo lo que ya dijo, para el botón "Anterior"
// accion: el globo no trae "Siguiente"; se cierra al apretar el botón resaltado
function guia(texto, { foco = null, accion = false, boton = 'Siguiente' } = {}) {
    return new Promise(ok => {
        guiaHistorial.push({ texto, foco, accion, boton });
        const ultimo = guiaHistorial.length - 1;
        const terminar = () => { cerrarGuia(); ok(); };
        mostrarIndicacion(ultimo, ultimo, terminar);
        if (accion) ok();
    });
}
// Muestra la indicación i. Las anteriores son solo para releer: no deshacen la jugada
function mostrarIndicacion(i, ultimo, terminar) {
    cerrarGuia();
    const { texto, foco, accion: pideAccion, boton } = guiaHistorial[i], repaso = i < ultimo, accion = pideAccion && !repaso;
    const primero = accion && document.querySelector(foco.split(',')[0]);
    guiaPermite = accion ? (primero.dataset.op || primero.id.replace('btn-', '')) : 'ninguno';
    // Además de lo explicado, siempre se resaltan los globos de diálogo que estén a la vista
    const objetivos = [...document.querySelectorAll((foco ? foco + ', ' : '') + '.globo')].filter(o => o.offsetWidth);
    el('guia-texto').innerHTML = texto;
    el('guia-siguiente').textContent = repaso ? 'Siguiente' : boton;
    el('guia-siguiente').classList.toggle('hidden', accion);
    el('guia-anterior').classList.toggle('hidden', i === 0);
    el('bloqueo').classList.toggle('hidden', accion);
    ['velo', 'guia-globo'].forEach(id => el(id).classList.remove('hidden'));
    objetivos.forEach(o => o.classList.add('foco-tuto'));
    acomodarKato(objetivos);
    seguirResaltado(objetivos, primero);
    el('guia-anterior').onclick = () => { playSFX('click'); mostrarIndicacion(i - 1, ultimo, terminar); };
    el('guia-siguiente').onclick = () => { playSFX('click'); repaso ? mostrarIndicacion(i + 1, ultimo, terminar) : terminar(); };
}
function cerrarGuia() {
    guiaPermite = null;
    cancelAnimationFrame(guiaCuadro);
    ['velo', 'bloqueo', 'guia-globo'].forEach(id => el(id).classList.add('hidden')); // el pollito se queda en su lugar
    document.querySelectorAll('.flecha-tuto').forEach(f => f.classList.add('hidden'));
    document.querySelectorAll('.foco-tuto').forEach(o => o.classList.remove('foco-tuto'));
    acomodarKato();
}
// La mesa del tutorial es igual a la de una partida normal: Kato se pone encima de tu avatar y su globo sale de ahí
function abrirTutorial() {
    document.body.classList.add('en-tutorial');
    el('guia').classList.remove('hidden');
    el('guia-globo').classList.add('hidden');
}
function cerrarTutorial() {
    document.body.classList.remove('en-tutorial');
    el('guia').classList.add('hidden');
}
// El globo busca el lugar más cercano a Kato donde no tape nada de lo resaltado
const encimado = (x, y, ancho, alto, c, m) => Math.max(0, Math.min(x + ancho, c.right + m) - Math.max(x, c.left - m)) * Math.max(0, Math.min(y + alto, c.bottom + m) - Math.max(y, c.top - m));
function acomodarKato(objetivos = [...document.querySelectorAll('.foco-tuto')]) {
    const donde = o => o.getBoundingClientRect(), k = donde(el('player-avatar')), globo = el('guia-globo');
    if (!document.body.classList.contains('en-tutorial') || !k.width) return;
    el('guia-foto').style.cssText = `left:${k.left}px;top:${k.top}px;width:${k.width}px;height:${k.height}px`;
    if (globo.classList.contains('hidden')) return;
    const cajas = [...objetivos, el('player-avatar')].map(donde), grande = innerWidth > 1000 && innerHeight > 520;
    let mejor;
    for (const mide of grande ? [350, 310, 290] : [290, 250, 216]) {
        globo.style.width = mide + 'px';
        const h = globo.offsetHeight;
        mejor = null;
        for (let x = 6; x <= innerWidth - mide - 6; x += 6) for (let y = 6; y <= innerHeight - h - 6; y += 6) {
            // Qué tan lejos queda de Kato, a lo ancho y a lo alto
            const lejosX = Math.max(0, x - k.right - 16, k.left - x - mide), lejosY = Math.max(0, k.top - 16 - y - h, y - k.bottom);
            const tapa = cajas.reduce((s, c) => s + encimado(x, y, mide, h, c, 8), 0), costo = tapa * 100 + lejosX + lejosY + (x + y) / 1000;
            if (!mejor || costo < mejor.costo) mejor = { tapa, costo, x, y, h, mide };
        }
        if (mejor && !mejor.tapa) break;
    }
    if (!mejor) return;
    const { x, y, h, mide } = mejor, arriba = y + h <= k.top, derecha = x >= k.right;
    globo.className = arriba && x < k.right ? 'pico-abajo' : derecha ? '' : 'sin-pico';
    globo.style.left = x + 'px';
    globo.style.top = y + 'px';
    // El pico apunta a Kato
    globo.style.setProperty('--pico', (arriba && x < k.right ? Math.max(8, Math.min(mide - 34, (k.left + k.right) / 2 - x - 14)) : Math.max(8, Math.min(h - 34, (k.top + k.bottom) / 2 - y - 14))) + 'px');
}
addEventListener('resize', () => acomodarKato());
// Los globos crecen al aparecer: si alguno llega a quedar debajo de Kato, se vuelve a acomodar
function revisarKato(objetivos) {
    if (!document.body.classList.contains('en-tutorial')) return;
    const k = el('guia-globo').getBoundingClientRect();
    if (objetivos.some(o => encimado(k.left, k.top, k.width, k.height, o.getBoundingClientRect(), 2))) acomodarKato(objetivos);
}

// Recorta el velo gris alrededor de lo resaltado y, si hay que apretar algo, lo señala con flechas
function seguirResaltado(objetivos, boton) {
    const velo = el('velo'), flechas = [...document.querySelectorAll('.flecha-tuto')];
    let ultimo = '';
    const seguir = () => {
        const w = innerWidth, h = innerHeight, m = 4;
        const huecosVelo = objetivos.map(o => o.getBoundingClientRect()).map(c => `M${c.left - m} ${c.top - m}H${c.right + m}V${c.bottom + m}H${c.left - m}Z`).join(' ');
        const forma = `path(evenodd, "M0 0H${w}V${h}H0Z ${huecosVelo}")`;
        if (forma !== ultimo) {
            ultimo = velo.style.clipPath = forma;
            revisarKato(objetivos);
            if (boton) {
                // Dos flechas en los lados con espacio: izquierda, derecha, arriba o abajo
                const c = boton.getBoundingClientRect(), t = 46, x = (c.left + c.right) / 2, y = (c.top + c.bottom) / 2;
                const lados = [
                    [c.left - t > 0, c.left - t, y, 0], [c.right + t < w, c.right + t, y, 180],
                    [c.top - t > 0, x, c.top - t, 90], [c.bottom + t < h, x, c.bottom + t, -90]
                ].filter(l => l[0]);
                // Primero los lados donde la flecha no tape otra cosa resaltada
                const tapa = ([, fx, fy]) => [...objetivos, el('guia-globo'), el('guia-foto')].some(o => { const r = o !== boton && o.getBoundingClientRect(); return r && r.left < fx + 22 && r.right > fx - 22 && r.top < fy + 22 && r.bottom > fy - 22; });
                const libres = lados.filter(l => !tapa(l));
                if (libres.length) lados.splice(0, lados.length, ...libres);
                flechas.forEach((f, i) => {
                    f.classList.toggle('hidden', !lados[i]);
                    if (lados[i]) f.style.cssText = `left:${lados[i][1]}px;top:${lados[i][2]}px;rotate:${lados[i][3]}deg`;
                });
            }
        }
        guiaCuadro = requestAnimationFrame(seguir);
    };
    seguir();
}
// Si no existe assests/imagenes/pollito_tutorial.png se dibuja este pollito
{
    const foto = document.querySelector('#guia-foto img');
    const respaldo = () => foto.parentElement.innerHTML = dibujarPixeles(POLLITO_PX, 1, 0, 0, 'viewBox="0 0 10 10"');
    // La foto pudo fallar antes de que cargara este archivo
    if (foto.complete && !foto.naturalWidth) respaldo();
    else foto.addEventListener('error', respaldo);
}

// ====== VOLVER ======
let vieneDelMenu = false;
function volverDePersonaje() {
    playSFX('click');
    el('screen-name-input').classList.add('hidden');
    if (vieneDelMenu && userData.name) showSetupMenu();
    else el('portada').classList.remove('hidden');
}
function volverDelMenu() {
    playSFX('click');
    el('screen-setup').classList.add('hidden');
    editarPersonaje(false);
    vieneDelMenu = false;
}
// ====== MÚSICA QUE SE CARGA CUANDO HACE FALTA ======
// tienda.mp3 suena en las dos tiendas. Las de los niveles se agregan en historia.js
// Cada una se carga hasta que hace falta. Si todavía no está el archivo, suena la de "respaldo" para no dejar silencio
function agregarMusica(id, respaldo) {
    const a = new Audio();
    a.preload = 'none';
    a.loop = true;
    a.setAttribute('src', `assests/sonido/${id}.mp3`);
    a.addEventListener('error', () => { reportMissingAudio(a); if (currentBGM === id) playBGM(respaldo()); });
    audio[id] = a;
    document.body.append(a); // para que también le haga caso a Silenciar sonido
}
agregarMusica('tienda', () => antesDeTienda.id);
// Al cerrar la tienda, la canción de antes sigue donde se quedó
let antesDeTienda = { id: 'menu', segundo: 0 };
function musicaDeTienda(abre) {
    if (abre) {
        antesDeTienda = { id: currentBGM, segundo: audio[currentBGM] ? audio[currentBGM].currentTime : 0 };
        return playBGM('tienda');
    }
    if (currentBGM !== 'tienda') return;
    playBGM(antesDeTienda.id);
    if (audio[antesDeTienda.id]) audio[antesDeTienda.id].currentTime = antesDeTienda.segundo;
}

function salirDePartida(guardar) {
    playSFX('click');
    if (guardar) { guardarPartida(); saveData(); showToast('<i class="fa-solid fa-floppy-disk"></i> Partida guardada'); }
    enHistoria() ? mostrarMapa() : gameState.torneo ? verTorneo(gameState.torneo) : returnToMenu();
}