// ====== CUENTAS ======
// Crear cuenta, iniciar sesión, guardar el progreso en Supabase y cerrar sesión. Se carga al final.
// La URL y la llave se ponen en config.js. Las tablas y funciones están en supabase/base_de_datos.sql
//
// Cómo funciona: el juego sigue guardando en el navegador (saveData) y, unos segundos después, se sube una copia a la cuenta.
// Sin internet se puede seguir jugando: lo pendiente se sube cuando regresa la conexión.
//   pb_user_data = el progreso que se está usando    pb_sesion = la cuenta abierta    pb_invitado = lo jugado sin cuenta en este navegador

const URL_BASE = String(SUPABASE_URL).trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
const hayCuentas = /^https?:\/\/.+/.test(URL_BASE) && !/^PEGA_/.test(SUPABASE_KEY) && !esMarcoAfuera;
const ESPERA_SUBIR = 2500; // milisegundos sin cambios antes de subir
const leer = clave => { try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; } };
// { usuario, token, version, pendiente, marcas }. pendiente = hay cambios que la base no ha confirmado. marcas = guardados enviados sin saber si llegaron
let sesion = hayCuentas ? leer('pb_sesion') : null;
let saliendo = false; // ya se va a recargar la página: no guardar nada más
const anotarSesion = () => { if (!saliendo) sesion ? localStorage.setItem('pb_sesion', JSON.stringify(sesion)) : localStorage.removeItem('pb_sesion'); };

// Llama a una función de la base de datos. Lanza un error si no hay conexión
async function pedirBase(funcion, datos, alCerrar = false) {
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 12000), cuerpo = JSON.stringify(datos);
    try {
        const r = await fetch(`${URL_BASE}/rest/v1/rpc/${funcion}`, {
            method: 'POST', headers: { apikey: SUPABASE_KEY.trim(), 'Content-Type': 'application/json' }, body: cuerpo, signal: corte.signal,
            keepalive: alCerrar && cuerpo.length < 50000 // para que termine aunque se cierre la página
        });
        if (!r.ok) { console.warn(`Supabase ${funcion}: ${r.status} ${await r.text()}`); throw new Error('respuesta ' + r.status); }
        return await r.json();
    } finally { clearTimeout(reloj); }
}

// ====== GUARDAR EN LA CUENTA ======
let relojSubir = 0, cambios = 0, subiendo = null, eleccion = null, falloSubir = false;
window.addEventListener('progreso', () => { // lo avisa saveData()
    if (!sesion || saliendo) return;
    cambios++;
    sesion.pendiente = true;
    anotarSesion();
    programarSubida();
});
function programarSubida(ms = ESPERA_SUBIR) { clearTimeout(relojSubir); relojSubir = setTimeout(subir, ms); }
// Sube lo pendiente. Devuelve true si la cuenta quedó al día
async function subir(alCerrar = false) {
    clearTimeout(relojSubir);
    if (!sesion || saliendo || eleccion) return false;
    if (subiendo) { await subiendo; if (!sesion || saliendo) return false; }
    if (!sesion.pendiente) return true;
    subiendo = (async () => {
        const marca = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        const iban = cambios;
        sesion.marcas = [...(sesion.marcas || []), marca].slice(-20);
        anotarSesion();
        try {
            const r = await pedirBase('guardar_progreso', { p_token: sesion.token, p_datos: userData, p_version: sesion.version, p_marca: marca }, alCerrar === true);
            if (!sesion) return false;
            if (r.error === 'sesion') { sesionCaducada(); return false; }
            if (r.error === 'conflicto') {
                // Era un guardado nuestro del que no alcanzamos a oír la respuesta: se vuelve a subir y ya
                const nuestro = r.marca && sesion.marcas.includes(r.marca);
                if (nuestro) sesion.version = r.version;
                anotarSesion();
                nuestro ? programarSubida(100) : elegirProgreso(r);
                return false;
            }
            if (r.error) throw new Error(r.error);
            Object.assign(sesion, { version: r.version, marcas: [], pendiente: cambios !== iban });
            falloSubir = false;
            anotarSesion();
            return !sesion.pendiente;
        } catch (e) {
            falloSubir = true;
            programarSubida(30000);
            return false;
        }
    })();
    const listo = await subiendo;
    subiendo = null;
    pintarCuenta();
    return listo;
}
window.addEventListener('online', () => subir());
document.addEventListener('visibilitychange', () => { if (document.hidden) subir(true); });
window.addEventListener('pagehide', () => subir(true));

// Cambia el progreso de este navegador por otro y vuelve a cargar el juego con él. null = empezar de cero
function usarProgreso(datos, sesionNueva) {
    saliendo = true;
    datos && Object.keys(datos).length ? localStorage.setItem('pb_user_data', JSON.stringify(datos)) : localStorage.removeItem('pb_user_data');
    sesionNueva ? localStorage.setItem('pb_sesion', JSON.stringify(sesionNueva)) : localStorage.removeItem('pb_sesion');
    sessionStorage.setItem('pb_sin_intro', '1');
    location.reload();
    return new Promise(() => {}); // la página se está recargando: lo que siga ya no corre
}
// Se jugó en otro aparato y aquí también hay cambios sin subir: la persona elige con cuál se queda
function elegirProgreso(r) {
    eleccion = r;
    if (!el('screen-setup').classList.contains('hidden') || !el('portada').classList.contains('hidden')) mostrarEleccion();
}
function mostrarEleccion() { // también la llama el menú, por si pasó a media partida
    if (!eleccion) return;
    const resumen = d => `Nivel ${Math.min((d.historia || {}).nivel || 1, 10)} de la Historia · ${(d.extra || {}).ganadas || 0} ganadas · ${Object.values(d.fichas || {}).reduce((s, n) => s + n, 0)} fichas`;
    el('eleccion-nube').textContent = resumen(eleccion.datos);
    el('eleccion-aqui').textContent = resumen(userData);
    el('eleccion-modal').classList.remove('hidden');
}
function quedarmeCon(cual) {
    playSFX('click');
    const r = eleccion;
    el('eleccion-modal').classList.add('hidden');
    eleccion = null;
    if (cual === 'nube') return usarProgreso(r.datos, { ...sesion, version: r.version, marcas: [], pendiente: false });
    sesion.version = r.version; // lo de aquí reemplaza a lo de la cuenta
    anotarSesion();
    subir();
}
// La sesión ya no existe en la base (180 días sin usarse o borrada): lo de este navegador no se pierde, queda como jugado sin cuenta
function sesionCaducada() {
    sesion = null;
    anotarSesion();
    pintarCuenta();
    showToast('<i class="fa-solid fa-user"></i> Tu sesión terminó. Vuelve a iniciar sesión');
}

// ====== AL ABRIR EL JUEGO ======
// Con sesión abierta, primero se revisa si jugaste en otro aparato. El botón Comenzar espera a que termine
let revisando = null;
async function revisarCuenta() {
    if (!sesion) return;
    if (sesion.pendiente) { await subir(); return; }
    try {
        const r = await pedirBase('cargar_progreso', { p_token: sesion.token });
        if (r.error === 'sesion') return sesionCaducada();
        if (!r.error && r.version !== sesion.version && !sesion.pendiente) await usarProgreso(r.datos, { ...sesion, version: r.version, marcas: [] });
    } catch (e) { falloSubir = true; } // sin internet: se juega con lo que hay aquí
}

// ====== PORTADA Y OPCIONES ======
function pintarCuenta() {
    if (!hayCuentas) return;
    const portada = el('portada'), boton = el('btn-comenzar');
    portada.classList.toggle('con-cuentas', !sesion);
    boton.textContent = sesion ? (revisando ? 'Cargando…' : 'Comenzar juego') : 'Jugar sin cuenta';
    boton.disabled = !!(sesion && revisando);
    el('cuenta-botones').classList.toggle('hidden', !!sesion);
    el('cuenta-abierta').classList.toggle('hidden', !sesion);
    if (sesion) el('cuenta-nombre').textContent = sesion.usuario;
    el('cuenta-estado').textContent = !sesion ? 'Juegas sin cuenta: tu progreso solo está en este navegador.'
        : `${sesion.usuario}: ${falloSubir ? 'sin conexión, se guardará cuando regrese.' : sesion.pendiente ? 'guardando…' : 'progreso guardado.'}`;
    el('btn-cuenta').textContent = sesion ? 'Cerrar sesión' : 'Iniciar sesión o crear cuenta';
}
function botonCuenta() { sesion ? pedirCerrarSesion() : abrirCuenta('entrar'); }

// VENTANA: modo = 'entrar' o 'crear'
let modoCuenta = 'entrar';
function abrirCuenta(modo) {
    playSFX('click');
    ponerHorizontal();
    modoCuenta = modo;
    const crear = modo === 'crear';
    el('cuenta-titulo').textContent = crear ? 'Crear cuenta' : 'Iniciar sesión';
    el('cuenta-enviar').textContent = crear ? 'Crear cuenta' : 'Entrar';
    el('cuenta-cambiar').textContent = crear ? 'Ya tengo cuenta' : 'No tengo cuenta';
    el('cuenta-clave').type = crear ? 'text' : 'password'; // al crearla se ven los números, para no equivocarse
    el('cuenta-clave').autocomplete = crear ? 'new-password' : 'current-password';
    el('cuenta-clave').value = '';
    el('cuenta-nota').classList.toggle('hidden', !crear);
    el('cuenta-traspaso').classList.toggle('hidden', !(crear && userData.name));
    avisoCuenta('');
    el('cuenta-modal').classList.remove('hidden');
}
function cerrarCuenta() { playSFX('click'); el('cuenta-modal').classList.add('hidden'); }
const avisoCuenta = texto => el('cuenta-aviso').textContent = texto;
const ERRORES_CUENTA = {
    usuario: 'Escribe un usuario de 1 a 20 letras.', clave: 'La contraseña son 5 números.', ocupado: 'Ese usuario ya existe. Prueba con otro.',
    incorrecto: 'El usuario o la contraseña no coinciden.', datos: 'No se pudo pasar tu progreso a la cuenta.'
};
async function enviarCuenta(evento) {
    evento.preventDefault();
    const usuario = el('cuenta-usuario').value.trim(), clave = el('cuenta-clave').value.trim(), crear = modoCuenta === 'crear', boton = el('cuenta-enviar');
    if (!usuario) return avisoCuenta(ERRORES_CUENTA.usuario);
    if (crear && !nombrePermitido(usuario)) return avisoCuenta(AVISO_NOMBRE); // las reglas están en nombres.js
    if (!/^\d{5}$/.test(clave)) return avisoCuenta(ERRORES_CUENTA.clave);
    if (boton.disabled) return;
    playSFX('click');
    boton.disabled = true;
    avisoCuenta('Conectando…');
    try {
        const traspasa = crear && !!userData.name && el('cuenta-traspasar').checked;
        const r = await pedirBase(crear ? 'crear_cuenta' : 'iniciar_sesion', { p_usuario: usuario, p_clave: clave, ...(crear ? { p_datos: traspasa ? userData : {} } : {}) });
        if (r.error) return avisoCuenta(r.error === 'espera' ? `Demasiados intentos. Espera ${r.minutos} ${r.minutos === 1 ? 'minuto' : 'minutos'}.` : ERRORES_CUENTA[r.error] || 'No se pudo. Inténtalo otra vez.');
        // Lo jugado sin cuenta se aparta y regresa al cerrar sesión, menos si se pasó a la cuenta nueva
        if (traspasa) localStorage.removeItem('pb_invitado');
        else if (userData.name) localStorage.setItem('pb_invitado', JSON.stringify(userData));
        await usarProgreso(traspasa ? userData : r.datos, { usuario: r.usuario, token: r.token, version: r.version, marcas: [], pendiente: false });
    } catch (e) {
        avisoCuenta(/^respuesta 4/.test(e.message) ? 'La base de datos no aceptó la conexión. Hay que revisar config.js y el SQL de Supabase.' : 'No hay conexión con el servidor. Inténtalo otra vez.');
    } finally { boton.disabled = false; }
}

// CERRAR SESIÓN: primero se sube lo que falte
async function pedirCerrarSesion() {
    playSFX('click');
    el('cerrar-texto').textContent = 'Guardando tu progreso…';
    el('btn-cerrar-sesion').disabled = true;
    el('cerrar-modal').classList.remove('hidden');
    const listo = await subir();
    el('cerrar-texto').textContent = listo ? 'Tu progreso está guardado. Lo encontrarás aquí o en cualquier otro aparato al iniciar sesión.' : 'No se pudo guardar lo último que jugaste porque no hay conexión. Si cierras sesión ahora, eso se pierde.';
    el('btn-cerrar-sesion').textContent = listo ? 'Cerrar sesión' : 'Cerrar sin guardar';
    el('btn-cerrar-sesion').disabled = false;
}
function cancelarCerrar() { playSFX('click'); el('cerrar-modal').classList.add('hidden'); }
async function cerrarSesion() {
    el('btn-cerrar-sesion').disabled = true;
    const { token } = sesion, invitado = leer('pb_invitado');
    saliendo = true;
    try { await pedirBase('cerrar_sesion', { p_token: token }); } catch (e) {} // sin internet, la llave caduca sola
    localStorage.removeItem('pb_invitado');
    usarProgreso(invitado, null);
}

if (hayCuentas) {
    if (sesion && !userData.name) userData.name = sesion.usuario.slice(0, 18); // tu personaje empieza con el nombre de tu cuenta; lo puedes cambiar
    if (sesion) revisando = Promise.race([revisarCuenta(), new Promise(ok => setTimeout(ok, 6000))]).finally(() => { revisando = null; pintarCuenta(); mostrarEleccion(); });
    pintarCuenta();
} else el('cuenta-opciones').remove();