// ====== TECLADO DEL JUEGO ======
// En el celular el juego se ve horizontal porque gira su propio marco. Si el navegador no deja girar la pantalla de verdad
// (el de Instagram, el de Facebook, Safari en iPhone), el teclado del celular saldría parado: una página no puede rotarlo.
// En ese caso se usa este teclado, que vive dentro del marco y sale horizontal como todo lo demás.
// Si la pantalla sí está girada (o en computadora), no hace nada y se usa el teclado de siempre.

const CAMPOS_TECLADO = ['input-name', 'input-profession', 'cuenta-usuario', 'cuenta-clave'];
// Cada renglón son sus teclas. Las que tienen nombre: mayus, borrar, cambia (letras o signos), espacio y listo
const TECLAS = {
    letras: ['1234567890', 'qwertyuiop', 'asdfghjklñ', ['mayus', ...'zxcvbnm', 'borrar'], ['cambia', 'espacio', 'listo']],
    signos: ['1234567890', 'áéíóúü¿?¡!', '.,-_@#$&*+', ['mayus', ...'\'"/:;()', 'borrar'], ['cambia', 'espacio', 'listo']],
    numeros: ['12345', '67890', ['borrar', 'listo']]
};
let campoTeclado = null, valorInicial = '', tecladoCual = 'letras', tecladoMayus = false;

// true = el marco se está viendo rotado, así que el teclado del celular saldría parado
const pantallaParada = (() => { try { return enMarco ? parent.matchMedia('(orientation: portrait)') : null; } catch (e) { return null; } })();
const usaTeclado = () => !!(pantallaParada && pantallaParada.matches);

document.body.insertAdjacentHTML('beforeend', `<div id="teclado" class="hidden" role="dialog" aria-label="Teclado">
    <div class="teclado-visor"><span id="teclado-rotulo"></span><b id="teclado-texto"></b></div><div id="teclado-teclas"></div></div>`);

// Con readOnly el celular no saca su teclado. Se revisa otra vez cada que la pantalla gira
function prepararTeclado() {
    CAMPOS_TECLADO.forEach(id => el(id).readOnly = usaTeclado());
    if (!usaTeclado()) cerrarTeclado();
}
function abrirTeclado(campo) {
    if (!usaTeclado()) return;
    campoTeclado = campo;
    valorInicial = campo.value;
    tecladoCual = campo.inputMode === 'numeric' ? 'numeros' : 'letras';
    tecladoMayus = empiezaMayus();
    el('teclado-rotulo').textContent = campo.id === 'input-name' ? 'Tu nombre' : campo.id === 'input-profession' ? 'Tu profesión' : campo.id === 'cuenta-usuario' ? 'Usuario' : 'Contraseña';
    pintarTeclas();
    pintarVisor();
    el('teclado').classList.remove('hidden');
}
function cerrarTeclado() {
    if (!campoTeclado) return;
    const campo = campoTeclado;
    campoTeclado = null;
    el('teclado').classList.add('hidden');
    if (campo.value !== valorInicial) campo.dispatchEvent(new Event('change', { bubbles: true })); // la profesión se guarda con este aviso
}
const empiezaMayus = () => !campoTeclado.value && campoTeclado.autocapitalize !== 'off' && campoTeclado.autocapitalize !== 'none';
function pintarVisor() { // la contraseña se ve con puntos, menos al crear la cuenta
    const { type, value } = campoTeclado;
    el('teclado-texto').textContent = type === 'password' ? '•'.repeat(value.length) : value;
}
function pintarTeclas() {
    const especial = {
        mayus: ['<i class="fa-solid fa-arrow-right"></i>', 'Mayúsculas'], borrar: ['<i class="fa-solid fa-arrow-right"></i>', 'Borrar'],
        cambia: [tecladoCual === 'signos' ? 'abc' : 'á ? #', 'Letras o signos'], espacio: ['espacio', 'Espacio'], listo: ['Listo', 'Listo']
    };
    el('teclado-teclas').className = tecladoCual;
    el('teclado-teclas').innerHTML = TECLAS[tecladoCual].map(fila => `<div>${[...fila].map(t => {
        if (especial[t]) return `<button type="button" data-tecla="${t}" class="tecla-${t} ${t === 'mayus' && tecladoMayus ? 'puesta' : ''}" aria-label="${especial[t][1]}">${especial[t][0]}</button>`;
        const letra = (tecladoMayus ? t.toUpperCase() : t).replace('&', '&amp;').replace('"', '&quot;');
        return `<button type="button" data-tecla="${letra}">${letra}</button>`;
    }).join('')}</div>`).join('');
}
function cambiarTexto(texto) {
    campoTeclado.value = texto;
    campoTeclado.dispatchEvent(new Event('input', { bubbles: true })); // para que la página se entere, como con cualquier teclado
    pintarVisor();
    const antes = tecladoMayus;
    tecladoMayus = empiezaMayus(); // la mayúscula dura una letra
    if (antes !== tecladoMayus) pintarTeclas();
}
function presionarTecla(t) {
    if (!campoTeclado) return;
    const { value, maxLength } = campoTeclado;
    if (t === 'listo') { playSFX('click'); return cerrarTeclado(); }
    if (t === 'mayus') { tecladoMayus = !tecladoMayus; return pintarTeclas(); }
    if (t === 'cambia') { tecladoCual = tecladoCual === 'signos' ? 'letras' : 'signos'; return pintarTeclas(); }
    if (t === 'borrar') return cambiarTexto([...value].slice(0, -1).join(''));
    const letra = t === 'espacio' ? ' ' : t;
    if (tecladoCual === 'numeros' && !/\d/.test(letra)) return;
    if (maxLength >= 0 && value.length + letra.length > maxLength) return sacudir(el('teclado-texto'));
    cambiarTexto(value + letra);
}

// Las letras responden al bajar el dedo, para poder escribir rápido. Listo espera a que lo levantes: si no, ese toque caería en lo de abajo
let relojBorrar = 0;
const dejarDeBorrar = () => clearInterval(relojBorrar);
el('teclado').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-tecla]');
    if (!b || b.dataset.tecla === 'listo') return;
    const t = b.dataset.tecla;
    dejarDeBorrar();
    presionarTecla(t);
    if (t === 'borrar') { // si lo dejas apretado, sigue borrando
        const desde = Date.now();
        relojBorrar = setInterval(() => { if (Date.now() - desde > 450) presionarTecla('borrar'); }, 90);
    }
});
['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, dejarDeBorrar));
el('teclado').addEventListener('click', e => {
    const b = e.target.closest('[data-tecla]');
    if (b && (b.dataset.tecla === 'listo' || e.detail === 0)) presionarTecla(b.dataset.tecla); // detail 0 = lector de pantalla
});
// Por si hay un teclado físico conectado
addEventListener('keydown', e => {
    if (!campoTeclado || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = { Enter: 'listo', Escape: 'listo', Backspace: 'borrar', ' ': 'espacio' }[e.key] || (e.key.length === 1 ? e.key : null);
    if (t) { e.preventDefault(); presionarTecla(t); }
});

CAMPOS_TECLADO.forEach(id => el(id).addEventListener('click', e => abrirTeclado(e.currentTarget)));
if (pantallaParada) {
    pantallaParada.addEventListener ? pantallaParada.addEventListener('change', prepararTeclado) : pantallaParada.addListener(prepararTeclado);
    prepararTeclado();
}