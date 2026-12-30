// ====== DATOS DEL JUEGO ======
// Aquí está todo lo que se puede cambiar sin tocar cómo funciona: cartas, rivales, precios, metas y logros.
// Los archivos se cargan en este orden: config.js (conexión), nombres.js (nombres permitidos), datos.js, partida.js, script.js, teclado.js (teclado horizontal del celular), historia.js (Modo Historia), torneo.js (Modo Torneo) y cuenta.js (cuentas)

// Atajo para buscar un elemento de la página
const el = id => document.getElementById(id);

// BARAJA
const POLLITO_CARDS = [
    { id: 'p1', name: 'Ing. Industrial', icon: 'fa-industry' },
    { id: 'p2', name: 'Veterinaria', icon: 'fa-stethoscope' },
    { id: 'p3', name: 'Ing. Sistemas', icon: 'fa-laptop-code' },
    { id: 'p4', name: 'Médico', icon: 'fa-user-doctor' },
    { id: 'p5', name: 'Arquitecto', icon: 'fa-compass-drafting' },
    { id: 'p6', name: 'Abogado', icon: 'fa-scale-balanced' },
    { id: 'p7', name: 'Profesor', icon: 'fa-chalkboard-user' },
    { id: 'p8', name: 'Chef', icon: 'fa-utensils' },
    { id: 'p9', name: 'Astronauta', icon: 'fa-user-astronaut' },
    { id: 'p10', name: 'Mecatrónico', icon: 'fa-robot' },
    { id: 'p11', name: 'Químico', icon: 'fa-flask' },
    { id: 'p12', name: 'Diseñador', icon: 'fa-palette' },
    { id: 'p13', name: 'Bombero', icon: 'fa-fire-extinguisher' },
    { id: 'p14', name: 'Detective', icon: 'fa-user-shield' },
    { id: 'p15', name: 'Piloto', icon: 'fa-plane' },
    { id: 'p16', name: 'Ing. Civil', icon: 'fa-helmet-safety' },
    { id: 'p17', name: 'Ing. Eléctrico', icon: 'fa-plug' },
    { id: 'p18', name: 'Enfermero', icon: 'fa-syringe' },
    { id: 'p19', name: 'Dentista', icon: 'fa-tooth' },
    { id: 'p20', name: 'Contador', icon: 'fa-calculator' },
    { id: 'p21', name: 'Psicólogo', icon: 'fa-brain' },
    { id: 'p22', name: 'Programador', icon: 'fa-code' },
    { id: 'p23', name: 'Periodista', icon: 'fa-newspaper' },
    { id: 'p24', name: 'Músico', icon: 'fa-music' },
    { id: 'p25', name: 'Adm. de Empresas', icon: 'fa-briefcase' }
];
const BOMBA_CARDS = [
    { id: 'b1', name: 'Calcetín Apestoso', icon: 'fa-shoe-prints' },
    { id: 'b2', name: 'Bomba Yucateca', icon: 'fa-guitar' },
    { id: 'b3', name: 'Dinamita', icon: 'fa-burst' },
    { id: 'b4', name: 'Mina', icon: 'fa-land-mine-on' },
    { id: 'b5', name: 'Humo', icon: 'fa-smog' },
    { id: 'b6', name: 'Granada', icon: 'fa-volcano' },
    { id: 'b7', name: 'Agua', icon: 'fa-droplet' },
    { id: 'b8', name: 'Reloj', icon: 'fa-stopwatch' },
    { id: 'b9', name: 'C4', icon: 'fa-box' },
    { id: 'b10', name: 'Pastel Fétido', icon: 'fa-cake-candles' },
    { id: 'b11', name: 'Destellos', icon: 'fa-bolt' },
    { id: 'b12', name: 'Molotov', icon: 'fa-fire' },
    { id: 'b13', name: 'EMP', icon: 'fa-plug-circle-xmark' },
    { id: 'b14', name: 'Picante', icon: 'fa-pepper-hot' },
    { id: 'b15', name: 'Hielo', icon: 'fa-snowflake' },
    { id: 'b16', name: 'Confeti', icon: 'fa-gift' },
    { id: 'b17', name: 'Cohetes', icon: 'fa-rocket' },
    { id: 'b18', name: 'Mal Aliento', icon: 'fa-wind' },
    { id: 'b19', name: 'Lodo', icon: 'fa-poo' },
    { id: 'b20', name: 'Tarea', icon: 'fa-book' },
    { id: 'b21', name: 'Examen', icon: 'fa-pencil' },
    { id: 'b22', name: 'Lunes', icon: 'fa-calendar-day' },
    { id: 'b23', name: 'Spoiler', icon: 'fa-eye-slash' },
    { id: 'b24', name: 'Queso Fétido', icon: 'fa-cheese' },
    { id: 'b25', name: 'Fantasma', icon: 'fa-ghost' }
];

const MOTIVATIONAL = [
    "No te rindas, eres alguien especial que puede lograr muchas cosas.",
    "El éxito es la suma de pequeños esfuerzos.",
    "Un pollito valiente vale por dos.",
    "El fracaso es solo la oportunidad de empezar de nuevo con más inteligencia.",
    "Cree en ti, incluso cuando las bombas caigan." // Añadir hasta 100 en tu versión final
];

// RIVALES de cada dificultad (Partida individual y Mesa). En supervivencia participan los 30.
// foto = nombre del archivo .png en assests/imagenes/rivales/. Mientras no esté la imagen, se ve su ícono
const RIVALES_POR_MODO = {
    facil: [
        { name: 'Pollito apostador', foto: 'rivales/pollito_apostador', icon: 'fa-dice' },
        { name: 'Polluelo rico', foto: 'rivales/polluelo_rico', icon: 'fa-sack-dollar' },
        { name: 'Pollito barista', foto: 'rivales/pollito_barista', icon: 'fa-mug-hot' },
        { name: 'Pollito fiestero', foto: 'rivales/pollito_fiestero', icon: 'fa-champagne-glasses' },
        { name: 'Pollito guardia', foto: 'rivales/pollito_guardia', icon: 'fa-shield-halved' },
        { name: 'Pollito sin dinero', foto: 'rivales/pollito_sin_dinero', icon: 'fa-piggy-bank' },
        { name: 'Pollito turista', foto: 'rivales/pollito_turista', icon: 'fa-camera' },
        { name: 'Pollito de rancho', foto: 'rivales/pollito_de_rancho', icon: 'fa-hat-cowboy' },
        { name: 'Pollito inteligente', foto: 'rivales/pollito_inteligente', icon: 'fa-glasses' },
        { name: 'Pollito vendedor', foto: 'rivales/pollito_vendedor', icon: 'fa-store' }
    ],
    normal: [
        { name: 'Mr. Black', foto: 'rivales/mr_black', icon: 'fa-user-secret' },
        { name: 'Viejo Roy', foto: 'rivales/viejo_roy', icon: 'fa-person-cane' },
        { name: 'Alfredo', foto: 'rivales/alfredo', icon: 'fa-bell-concierge' },
        { name: 'Presidente Pío', foto: 'rivales/presidente_pio', icon: 'fa-landmark' },
        { name: 'Rodrigo', foto: 'rivales/rodrigo', icon: 'fa-guitar' },
        { name: 'Mr. White', foto: 'rivales/mr_white', icon: 'fa-user-tie' },
        { name: 'Ratón ciego', foto: 'rivales/raton_ciego', icon: 'fa-eye-slash', saludo: 'Hola, colega. ¿Verdad que es divertido pasar desapercibido?' },
        { name: 'Edgar Green', foto: 'rivales/edgar_green', icon: 'fa-leaf' },
        { name: 'Kevin', foto: 'rivales/kevin', icon: 'fa-user' },
        { name: 'Lady Red', foto: 'rivales/lady_red', icon: 'fa-gem' }
    ],
    dificil: [
        { name: 'Garras', foto: 'rivales/garras', icon: 'fa-paw' },
        { name: 'Mr. Bunny', foto: 'rivales/mr_bunny', icon: 'fa-carrot' },
        { name: 'Ronald', foto: 'rivales/ronald', icon: 'fa-scale-balanced' },
        { name: 'Frank', foto: 'rivales/frank', icon: 'fa-skull' },
        { name: 'Ramón', foto: 'rivales/ramon', icon: 'fa-hand-fist' },
        { name: 'Mr. Nocturno', foto: 'rivales/mr_nocturno', icon: 'fa-moon' },
        { name: 'Salvatore', foto: 'rivales/salvatore', icon: 'fa-wine-glass' },
        { name: 'Palomino', foto: 'rivales/palomino', icon: 'fa-dove' },
        { name: 'Sr. Tla Cuache', foto: 'rivales/sr_tla_cuache', icon: 'fa-mask' },
        { name: 'Dr. Verde Tortuga', foto: 'rivales/dr_verde_tortuga', icon: 'fa-user-doctor' }
    ]
};
const RIVALES = Object.values(RIVALES_POR_MODO).flat();
// Lo que dicen al empezar una partida en Fácil, Medio o Difícil. Para que uno diga otra cosa, ponle su propio "saludo"
const SALUDO = 'Será un honor jugar con usted.';
const rivalesDe = mode => mode === 'tutorial' ? RIVALES_POR_MODO.facil : RIVALES_POR_MODO[mode] || RIVALES;

// CARTAS ESPECIALES: prob = probabilidad de que cada carta repartida sea esta
const ESPECIALES = [
    { id: 'e1', type: 'pollito', especial: 'huevo', prob: 1 / 100, name: 'Huevo Dorado', icon: 'fa-egg', desc: 'Quien se quede con ella gana la partida al instante. Una bomba la anula.' },
    { id: 'e2', type: 'bomba', especial: 'nuclear', prob: 1 / 100, name: 'Bomba Nuclear', icon: 'fa-radiation', desc: 'A quien le explote pierde la partida al instante. Un pollito la anula.' },
    { id: 'e3', type: 'pollito', especial: 'corazon', prob: 1 / 50, name: 'Corazón de Pollo', icon: 'fa-heart', desc: 'Da su ficha y además 1 vida extra. Una bomba la anula.' },
    { id: 'e4', type: 'pollito', especial: 'dobles', prob: 1 / 50, name: 'Fichas Dobles', icon: 'fa-coins', desc: 'Duplica las fichas que ganes en la ronda. Una bomba la anula.' },
    { id: 'e5', type: 'bomba', especial: 'mellizas', prob: 1 / 50, name: 'Bombas Mellizas', icon: 'fa-explosion', desc: 'La explosión hace el doble de daño. Un pollito la anula.' }
];

// TROFEOS: premios de los torneos (torneo.js). Solo se exhiben en Colección > Especiales, no salen en las partidas
const TROFEOS = [
    { id: 't1', trofeo: 'huevo', name: 'Huevo dorado', desc: '¡Qué eggs los tuyos por conseguir este trofeo!' },
    { id: 't2', trofeo: 'bomba', type: 'bomba', name: 'Bomba dorada', desc: 'Mira lo reluciente e inofensiva que se ve.' }
];

// TEXTOS DE LA COLECCIÓN (se ven al desbloquear la carta)
const CARD_TEXTS = {
    p1: 'Todo empezó a principios del siglo XX, cuando Frederick Taylor y el matrimonio Gilbreth se pusieron a medir tiempos y movimientos para que las fábricas trabajaran mejor.',
    p2: 'La primera escuela de veterinaria del mundo se fundó en Lyon, Francia, en 1762, para frenar las plagas que acababan con el ganado.',
    p3: 'En 1843, Ada Lovelace escribió el primer algoritmo pensado para una máquina: la Máquina Analítica de Charles Babbage, que nunca llegó a terminarse.',
    p4: 'Hace unos 2,400 años, Hipócrates separó la medicina de la magia y la basó en observar al paciente. Por eso lo llaman el padre de la medicina.',
    p5: 'Imhotep diseñó la pirámide escalonada de Djoser hace unos 4,600 años y es de los primeros arquitectos de quienes se conoce el nombre.',
    p6: 'En la antigua Roma nacieron los juristas y abogados profesionales. Cicerón, famoso por sus discursos en los tribunales, fue uno de los más célebres.',
    p7: 'Platón fundó la Academia en Atenas hacia el 387 a. C., una de las primeras escuelas de enseñanza superior de Occidente. Su alumno más famoso fue Aristóteles.',
    p8: 'A fines del siglo XIX, Auguste Escoffier organizó las cocinas en brigadas, con cada cocinero en su estación. Los restaurantes todavía trabajan así.',
    p9: 'El 12 de abril de 1961, Yuri Gagarin fue el primer ser humano en viajar al espacio y le dio una vuelta a la Tierra en unos 108 minutos.',
    p10: 'La palabra «mecatrónica» la inventó en 1969 el ingeniero japonés Tetsuro Mori, de la empresa Yaskawa, para unir mecánica y electrónica.',
    p11: 'Antoine Lavoisier demostró en el siglo XVIII que la materia no se crea ni se destruye, solo se transforma. Con eso nació la química moderna.',
    p12: 'En 1919, Walter Gropius fundó la Bauhaus en Alemania, la escuela que mezcló arte, artesanía e industria y cambió el diseño para siempre.',
    p13: 'Hace unos 2,000 años, el emperador Augusto creó en Roma los Vigiles, un cuerpo que patrullaba las calles y apagaba incendios.',
    p14: 'En 1833, el francés Eugène François Vidocq abrió la que se considera la primera agencia de detectives privados de la historia.',
    p15: 'El 17 de diciembre de 1903, los hermanos Wright lograron el primer vuelo con motor de la historia. El primero duró apenas 12 segundos.',
    p16: 'John Smeaton, en el siglo XVIII, fue de los primeros en llamarse a sí mismo «ingeniero civil» para distinguirse de los ingenieros militares.',
    p17: 'En 1882, Thomas Edison abrió en Nueva York la estación Pearl Street, una de las primeras centrales eléctricas comerciales del mundo.',
    p18: 'Florence Nightingale cuidó soldados en la guerra de Crimea y en 1860 fundó una escuela de enfermería en Londres que sentó las bases de la profesión moderna.',
    p19: 'En 1728, el francés Pierre Fauchard publicó el primer tratado completo sobre los dientes, por eso se le considera el padre de la odontología moderna.',
    p20: 'En 1494, el fraile Luca Pacioli publicó un libro que explicaba la contabilidad por partida doble, un método que se sigue usando hoy.',
    p21: 'En 1879, Wilhelm Wundt abrió en Leipzig el primer laboratorio de psicología experimental, y la psicología empezó a trabajar como ciencia.',
    p22: 'Grace Hopper creó en 1952 uno de los primeros compiladores, para poder programar con palabras en lugar de solo con números.',
    p23: 'El primer periódico impreso salió en Estrasburgo en 1605, publicado por Johann Carolus.',
    p24: 'Las flautas de hueso más antiguas que se conocen tienen unos 40,000 años: la música es más vieja que la escritura.',
    p25: 'En 1881, el empresario Joseph Wharton fundó en la Universidad de Pensilvania la primera escuela universitaria de negocios de Estados Unidos. En 1908, Harvard creó la maestría en administración de empresas: el MBA.',

    b1: 'Lleva tres semanas sin lavarse. Hasta los zapatos le piden que se aleje.',
    b2: '¡Bomba! Antenoche fui a tu casa y que me ladran los perros; quise agarrar una piedra y me embarré los dedos. ¡Bomba!',
    b3: 'Chiquita, roja y con muy mal carácter. No le preguntes la hora.',
    b4: 'Se hace la dormida bajo la tierra. Cuando la pisas, ya no es tan tímida.',
    b5: 'Explota sin ruido, pero tu ropa huele a asado por tres días.',
    b6: 'No es fruta, y nadie le quiere sacar los gajos.',
    b7: 'Su trabajo es sacar agua. Su pasatiempo es hacer ruido.',
    b8: 'Una dama de pocas palabras y demasiada puntualidad.',
    b9: 'Dice C4, pero hace como cuarenta de ruido.',
    b10: 'Era de tres leches. Ahora es de tres semanas. Nadie quiere probarlo.',
    b11: 'Un destello y listo: ahora ves estrellitas, como cuando te paras muy rápido.',
    b12: 'Es un cóctel, pero nadie lo quiere tomar. Ni con limón.',
    b13: 'Apagó todo: el radio, la tele y el wifi del vecino. Por fin, paz.',
    b14: 'El taquero dijo «no pica». Y tú le creíste.',
    b15: 'Te dejó más frío que un «ok» de tu crush.',
    b16: 'Explota de alegría. Lo malo: tú vas a barrer después.',
    b17: 'Suelen salir de paseo en las fiestas de pueblo a las 12:00 a. m.',
    b18: 'Ni la menta, ni el chicle, ni la buena voluntad pudieron con ella.',
    b19: 'Splash. Y eran tus tenis nuevos.',
    b20: 'Era para mañana, eran 30 hojas, ya para qué :(',
    b21: 'Estudiaste toda la noche... el tema equivocado.',
    b22: 'No explota, pero te arruina la semana completa.',
    b23: '«Al final se descubre que todo era un sueño». De nada.',
    b24: 'Dicen que es un queso muy fino. El refri opina otra cosa.',
    b25: 'Su especialidad: dejarte en visto por días.'
};

const STORE_AVATARS = [
    // Avatares con imagen: foto = nombre exacto del archivo .png en assests/imagenes/ (si lo renombras, cámbialo aquí).
    // Cuestan 1 ficha azul; con caro: true, 1 azul y 1 roja; con precio, lo que diga ahí. El primero es el que se usa al empezar
    { id: 'normal', foto: 'pollito_normal', name: 'Pollito normal', icon: 'fa-kiwi-bird', locked: false, desc: 'Al menos tiene salud.' },
    { id: 'clasico', foto: 'pollito_clasico', name: 'Pollito clásico', icon: 'fa-kiwi-bird', locked: true, desc: 'Directamente sacado de dibujos animados.' },
    { id: 'colores', foto: 'pollito_de_colores', name: 'Pollito de colores', icon: 'fa-kiwi-bird', locked: true, desc: 'Se siente mal.' },
    { id: 'negro', foto: 'pollito_negro', name: 'Pollito negro', icon: 'fa-kiwi-bird', locked: true, desc: 'Combina con todo, hasta con la noche.' },
    { id: 'gangster', foto: 'pollito_gangster', name: 'Pollito gangster', icon: 'fa-kiwi-bird', locked: true, desc: 'Hay que imponer respeto.' },
    { id: 'ciborg', foto: 'pollito_ciborg', name: 'Pollito ciborg', icon: 'fa-kiwi-bird', locked: true, caro: true, desc: 'No siente nada más que deseos de ganar.' },
    { id: 'schrodinger', foto: 'pollito_schrodinger', name: 'Pollito Schrodinger', icon: 'fa-kiwi-bird', locked: true, desc: 'No solo los gatos tienen ese problema.' },
    { id: 'navideno', foto: 'pollito_navideño', name: 'Pollito navideño', icon: 'fa-kiwi-bird', locked: true, desc: 'Feliz Navidad a todos.' },
    { id: 'gamer', foto: 'pollito_gamer', name: 'Pollito gamer', icon: 'fa-kiwi-bird', locked: true, desc: 'Los juegos son una bonita forma de pasar el tiempo.' },
    { id: 'granjero', foto: 'pollito_granjero', name: 'Pollito granjero', icon: 'fa-kiwi-bird', locked: true, desc: 'Solo cultivo verduras, no se alarmen.' },
    { id: 'mariachi', foto: 'pollito_mariachi', name: 'Pollito mariachi', icon: 'fa-kiwi-bird', locked: true, desc: 'Las cuerdas de mi guitarra pueden afinarse en un segundo, pero todavía no encuentro la nota exacta que iguale el latido de mi corazón.' },
    { id: 'elegante', foto: 'pollito_elegante', name: 'Pollito elegante', icon: 'fa-kiwi-bird', locked: true, caro: true, desc: 'Vestirse bien no es vanidad, es estrategia.' },
    { id: 'halloween', foto: 'pollit_halloween', name: 'Pollito Halloween', icon: 'fa-kiwi-bird', locked: true, caro: true, desc: 'Si no hay dulces, tampoco habrá paz.' },
    { id: 'estafador', foto: 'pollito_estafador', name: 'Pollito estafador', icon: 'fa-kiwi-bird', locked: true, caro: true, desc: 'La pregunta no es dónde, sino cuándo.' },
    { id: 'psicopata', foto: 'pollito_psicopata', name: 'Pollito psicópata', icon: 'fa-kiwi-bird', locked: true, precio: { azul: 2 }, desc: 'Sonríe, gritar es un desperdicio de oxígeno.' },
    { id: 'mafioso', foto: 'pollito_mafioso', name: 'Pollito mafioso', icon: 'fa-kiwi-bird', locked: true, precio: { azul: 2 }, desc: 'El respeto se impone y un buen traje hace la mitad del trabajo.' },
    { id: 'poker', foto: 'pllito_poker', name: 'Pollito póker', icon: 'fa-kiwi-bird', locked: true, caro: true, desc: 'No vine a ver si podía ganar, vine a cobrar lo que ya es mío.' }
];

// FONDOS PARA EL AVATAR: cada id tiene su clase .fondo-id en styles.css. Todos cuestan lo de PRECIO_FONDO.
// 'liso' es el color que eliges en Editar: siempre es tuyo
const PRECIO_FONDO = { roja: 1 };
const FONDOS = [
    { id: 'liso', name: 'Color liso' },
    { id: 'pano', name: 'Paño de casino' },
    { id: 'ruleta', name: 'Ruleta' },
    { id: 'fichas', name: 'Fichas' },
    { id: 'tragamonedas', name: 'Tragamonedas' },
    { id: 'dados', name: 'Dados' },
    { id: 'luces', name: 'Marquesina' },
    { id: 'poker', name: 'Mesa de póker' },
    { id: 'oro', name: 'Lluvia de oro' },
    { id: 'caricatura', name: 'Caricatura' },
    { id: 'burbujas', name: 'Burbujas de colores' },
    { id: 'ciudad', name: 'Ciudad de noche' },
    { id: 'circuitos', name: 'Circuitos' },
    { id: 'cuantico', name: 'Caja cuántica' },
    { id: 'embrujado', name: 'Noche embrujada' },
    { id: 'navidad', name: 'Nochebuena' },
    { id: 'arcade', name: 'Arcade' },
    { id: 'granja', name: 'Granja' },
    { id: 'fiesta', name: 'Fiesta mexicana' },
    { id: 'elegante', name: 'Salón elegante' },
    { id: 'billetes', name: 'Lluvia de billetes' },
    { id: 'foco', name: 'Bajo el foco' },
];

// OBJETOS: se compran en la tienda y se usan durante la partida
const OBJETOS = [
    { id: 'vida', name: 'Vida extra', icon: 'fa-heart-circle-plus', precio: { azul: 1 }, desc: 'Te suma 1 vida.' },
    { id: 'multiplicador', name: 'Multiplicador', icon: 'fa-angles-up', precio: { azul: 1 }, desc: 'La carta que tienes en este momento vale doble, sea pollito o bomba.' },
    { id: 'lupa', name: 'Lupa', icon: 'fa-magnifying-glass', precio: { azul: 2 }, desc: 'Ves una vez la carta que te entregó el rival. Si la usas antes, la verás al recibirla.' },
    { id: 'escudo', name: 'Escudo', icon: 'fa-shield-halved', precio: { azul: 1, roja: 1 }, desc: 'El rival no podrá regresarte la carta en esta ronda.' },
    { id: 'iman', name: 'Imán', icon: 'fa-magnet', precio: { azul: 1, roja: 1 }, desc: 'La carta que entregaste regresa a ti en esta ronda.' },
    { id: 'regalo', name: 'Regalo', icon: 'fa-gift', precio: { azul: 1 }, desc: 'Sube 2 barras la credibilidad del rival.' },
    { id: 'contrato', name: 'Contrato', icon: 'fa-file-signature', precio: { azul: 1 }, desc: 'Sube 2 barras la confianza del rival. Úsalo antes de preguntarle.' }
];

// REVERSOS: cada id tiene su clase .reverso-id en styles.css. Cuestan 1 ficha azul.
// brilla = color del resplandor que recorre su contorno cada 3 segundos; esos cuestan 1 azul y 1 roja
const REVERSOS = [
    { id: 'clasico', name: 'Clásico' }, { id: 'marino', name: 'Marino' }, { id: 'bombas', name: 'Bombas' },
    { id: 'pixeles', name: 'Pixeles' }, { id: 'dagas', name: 'Dagas' }, { id: 'ajedrez', name: 'Ajedrez' },
    { id: 'madera', name: 'Madera' },
    { id: 'realeza', name: 'Real', brilla: '#ffd21f' }, { id: 'galaxia', name: 'Galaxia', brilla: '#d66bff' },
    { id: 'neon', name: 'Neón', brilla: '#ff3df0' }, { id: 'oscura', name: 'Oscura', brilla: '#e9e6ff' },
    { id: 'hielo', name: 'Hielo', brilla: '#4fd0ff' }
];
const precioReverso = r => r.brilla ? { azul: 1, roja: 1 } : { azul: 1 };

const COLORS = [
    { id: 'yellow', hex: 'bg-yellow-400' }, { id: 'blue', hex: 'bg-cyan-400' },
    { id: 'pink', hex: 'bg-pink-400' }, { id: 'green', hex: 'bg-emerald-400' },
    { id: 'orange', hex: 'bg-orange-500' }, { id: 'purple', hex: 'bg-purple-500' },
    { id: 'red', hex: 'bg-red-500' }, { id: 'white', hex: 'bg-slate-100' }
];
// Colores extra y color libre guardado
['#ef4444','#f97316','#f59e0b','#84cc16','#14b8a6','#3b82f6','#6366f1','#d946ef','#f8fafc','#94a3b8']
    .forEach(c => COLORS.push({ id: c, hex: `bg-[${c}]` }));
function registrarColor(c) {
    if (c && c[0] === '#' && !COLORS.some(x => x.id === c)) COLORS.push({ id: c, hex: `bg-[${c}]` });
}
try { registrarColor(JSON.parse(localStorage.getItem('pb_user_data') || '{}').color); } catch (e) {}

// ESTADO GLOBAL
let userData = JSON.parse(localStorage.getItem('pb_user_data')) || {
    name: '', prof: '', color: 'yellow', avatarId: 'normal', points: 0,
    stats: { facil: 0, normal: 0, dificil: 0, super: 0, superStreak: 0 },
    unlockedAvatars: ['normal']
};
// El Pollito normal siempre está desbloqueado y es el avatar inicial
if(!userData.unlockedAvatars.includes('normal')) {
    userData.unlockedAvatars.unshift('normal');
}
{ // Los avatares que ya no existen se quitan. Se devuelve 1 roja por cada pollito y 3 amarillas por cada animal comprado (a0 a a4 eran gratis)
  const existe = id => STORE_AVATARS.some(a => a.id === id), siguen = userData.unlockedAvatars.filter(existe);
  userData.fichas = userData.fichas || { amarilla: 0, roja: 0, azul: 0 };
  userData.unlockedAvatars.filter(id => !existe(id)).forEach(id => {
      if(id[0] === 'f') userData.fichas.roja++;
      else if(Number(id.slice(1)) > 4) userData.fichas.amarilla += 3;
  });
  userData.unlockedAvatars = siguen;
  if(!siguen.includes(userData.avatarId)) userData.avatarId = 'normal';
  if(userData.name) localStorage.setItem('pb_user_data', JSON.stringify(userData)); // para no devolverlas dos veces
}
['mesa', 'jackpot', 'tiradas'].forEach(k => userData.stats[k] = userData.stats[k] || 0);
if(!userData.stats.mesaPor) userData.stats.mesaPor = { facil: 0, normal: 0, dificil: 0 }; // victorias de Mesa por dificultad
if(!userData.guardadas) userData.guardadas = {}; // partidas que guardaste al salir, una por modo
if(!userData.collection) userData.collection = [];
if(!userData.nuevas) userData.nuevas = []; // cartas descubiertas que todavía no abres en la Colección
if(!userData.ach) userData.ach = {};
if(!userData.extra) userData.extra = {};
if(!userData.fichas) userData.fichas = { amarilla: 0, roja: 0, azul: 0 };
// Los puntos ya no existen: los que tenías guardados pasan a ser fichas amarillas
if(userData.points) { userData.fichas.amarilla += userData.points; userData.points = 0; }
if(userData.extra.ganadas === undefined) {
    const s = userData.stats;
    userData.extra.ganadas = s.facil + s.normal + s.dificil + s.superStreak;
    userData.extra.perdidas = 0;
}
if(!userData.objetos) userData.objetos = {};
// El botón Tutorial resalta en el menú hasta que entras por primera vez. Quien ya había jugado no lo ve
if(userData.vioTutorial === undefined) userData.vioTutorial = !!(userData.extra.games || userData.collection.length || (userData.extra.modesDone || {}).tutorial);
if(!userData.fondos) userData.fondos = ['liso'];
if(!FONDOS.some(f => f.id === userData.fondo)) userData.fondo = 'liso';
if(!userData.reversos) userData.reversos = ['clasico'];
if(!userData.reverso) userData.reverso = 'clasico';
// Quien ya tenía un reverso que se cambió recibe el que lo reemplaza
{ const nuevo = { bosque: 'bombas', chicle: 'dagas', arcoiris: 'pixeles', fuego: 'oscura' };
  userData.reversos = [...new Set(userData.reversos.map(r => nuevo[r] || r))];
  userData.reverso = nuevo[userData.reverso] || userData.reverso; }
{ const d = { games: 0, kaboomBest: 0, purchases: 0, modesDone: {}, canjes: 0, huevosJackpot: 0 };
  Object.keys(d).forEach(k => { if(userData.extra[k] === undefined) userData.extra[k] = d[k]; }); }

let gameState = {
    mode: '', deck: [],
    pScore: { c: 0, b: 0 }, rScore: { c: 0, b: 0 },
    round: { pCard: null, rCard: null, pClaim: null, rClaim: null, pAction: null, rAction: null },
    rasgos: null, final: null, vistas: new Set()
};

let currentRival = null;
// Canjes: das -> recibes. 1 roja = 10 amarillas, 1 azul = 2 rojas = 20 amarillas
const CANJES = [
    { da: 'amarilla', cuantas: 10, recibe: 'roja', n: 1 },
    { da: 'amarilla', cuantas: 20, recibe: 'azul', n: 1 },
    { da: 'roja', cuantas: 2, recibe: 'azul', n: 1 },
    { da: 'azul', cuantas: 1, recibe: 'roja', n: 2 },
    { da: 'roja', cuantas: 1, recibe: 'amarilla', n: 10 }
];
// META DE FICHAS: es 1 más que la vida del enemigo, menos en Supervivencia. Para cambiar la regla, cambia solo este renglón
const metaDe = vida => vida + 1;
// Vida de cada modo, igual para ti y para el rival. fichas = cuántas hacen ganar; vida = cuántas bombas hacen perder
const conMeta = vida => ({ fichas: metaDe(vida), vida });
const METAS = {
    tutorial: conMeta(3),
    facil: conMeta(3),
    normal: conMeta(4),
    dificil: conMeta(5),
    supervivencia: { fichas: 1, vida: 1 }, // la excepción: siempre a una vida y una ficha
    get historia() { const { vida, vidaJefe, meta } = nivelActual(); return { fichas: meta || metaDe(vidaJefe || vida), vida }; } // cada nivel tiene su vida en historia.js; Patrick, además, su propia meta
};
// QUÉ VALE CADA FICHA en la Tienda al terminar la partida, según el modo (Partida individual y Mesa).
// Los modos que no están aquí dan 1 amarilla por ficha
const PAGO = {
    facil: { color: 'amarilla', vale: 1, texto: 'Ganas fichas amarillas' },
    normal: { color: 'amarilla', vale: 2, texto: 'Cada ficha vale 2 amarillas' },
    dificil: { color: 'roja', vale: 1, texto: 'Ganas fichas rojas' }
};
const pagoDe = m => PAGO[m] || { color: 'amarilla', vale: 1 };
// EMPATES SEGUIDOS (solo Partida individual): una ronda es empate cuando los dos terminan con los mismos puntos.
// Con 3 seguidos la siguiente vale doble, con 4 vale triple y con 5 llega la muerte súbita
const EMPATES_DOBLE = 3;
const hayDesempate = () => !gameState.cuatro && ['facil', 'normal', 'dificil'].includes(gameState.mode);
const vaMuerteSubita = () => hayDesempate() && gameState.empates >= EMPATES_DOBLE + 2;
const valorRonda = () => !hayDesempate() || vaMuerteSubita() ? 1 : Math.min(3, Math.max(1, gameState.empates - EMPATES_DOBLE + 2));
const metaActual = () => METAS[gameState.mode];
// ====== CÓMO JUEGA EL RIVAL: CREDIBILIDAD Y CONFIANZA ======
// cred / max = probabilidad de que te crea. conf / max = probabilidad de que diga la verdad.
// piso y tope = hasta dónde puede moverse
const RASGOS = {
    tutorial: { max: 3, desde: 3, hasta: 3, piso: 3, tope: 3, visible: true }, // siempre llenas
    facil: { max: 3, desde: 1, hasta: 3, piso: 1, tope: 3, visible: true },
    normal: { max: 5, desde: 1, hasta: 5, piso: 1, tope: 5, visible: true },
    dificil: { max: 10, desde: 4, hasta: 6, piso: 2, tope: 8, visible: false }, // por la mitad: nunca llena ni vacía
    supervivencia: {} // sus barras crecen: ver reglasRasgos()
};
// Lo que se lee debajo de cada barra: menos de la mitad, justo a la mitad y más de la mitad.
// Si las divisiones son impares, la mitad es la de en medio: 2 de 3, 3 de 5. Solo es la descripción: no cambia cómo juega
const TIPOS_RASGO = { cred: ['Desconfiado', 'Enigma', 'Confiado'], conf: ['Mentiroso', 'Enigma', 'Honesto'] };
const tipoRasgo = (k, valor, max) => TIPOS_RASGO[k][1 + Math.sign(valor - Math.ceil(max / 2))];
const DESC_MESA = {
    lupa: 'Ves una vez la carta que te dieron. Si la usas antes, la verás al recibirla.',
    escudo: 'Nadie podrá aventarte cartas en esta ronda.',
    regalo: 'Sube 2 barras la credibilidad de quien recibe tu carta.',
    contrato: 'Sube 2 barras la confianza de quien te da su carta. Úsalo antes de entregar tu carta.'
};
// ====== JACK POT ======
// Precio de cada tirada
const COSTO_JACKPOT = { manual: { amarilla: 1 }, auto: { amarilla: 1 } };
// Milisegundos que tarda en pasar cada figura en el modo manual, por rodillo. Más alto = más fácil
const RITMO_JACKPOT = [70, 60, 50];
// prob solo se usa en automático
const FIGURAS = [
    { id: 'huevo', name: 'Huevo dorado', prob: 1 / 300, premio: { azul: 5 } },
    { id: 'pollito', name: 'Pollito', prob: 1 / 200, premio: { azul: 3 } },
    { id: 'coco', name: 'Coco', prob: 1 / 150, premio: { azul: 2 } },
    { id: 'manzana', name: 'Manzana', prob: 1 / 120, premio: { azul: 1, roja: 1 } },
    { id: 'sandia', name: 'Sandía', prob: 1 / 100, premio: { azul: 1 } },
    { id: 'bomba', name: 'Bomba', prob: 1 / 80, premio: 'sorpresa' }, // avatar, reverso o fondo al azar
    { id: 'platano', name: 'Plátano', prob: 1 / 50, premio: { roja: 1 } },
    { id: 'cereza', name: 'Cereza', prob: 1 / 5, premio: { amarilla: 3 } }
];
// Orden fijo de cada rodillo: siempre es el mismo, para que se pueda aprender el ritmo
const TIRAS = [
    ['huevo', 'cereza', 'platano', 'pollito', 'sandia', 'bomba', 'manzana', 'coco'],
    ['cereza', 'coco', 'huevo', 'bomba', 'platano', 'manzana', 'pollito', 'sandia'],
    ['platano', 'sandia', 'cereza', 'manzana', 'huevo', 'coco', 'bomba', 'pollito']
];
const figura = id => FIGURAS.find(f => f.id === id);
// Las figuras siempre se ven pixeleadas: cada imagen se reduce a esta cuadrícula, aunque sea una foto.
// Menos pixeles = más cuadrada
const PIXELES_FIGURA = 20;
// Las figuras viven aquí, en el código. Solo el huevo dorado se busca primero en assests/imagenes/jackpot_huevo.png
const FIGURAS_PIXEL = {
    huevo: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAD/whoUGS7ZjwD/9sQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABRd2hXAAAAIHRSTlMA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHOWYkAAABTSURBVHherdDRCoBQCANQt93//+bQW2IjgiAfj6KyiLciSe8TAEzLTNOWK7HK5gLiwqGfcJfUX/VtSL30fLIm/8JeqnH9GYM5lHULjztPj3kmfwDwFwFHKH3wzgAAAABJRU5ErkJggg==',
    pollito: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAD/2TsUGS7ysB7/ih8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAn5w57AAAAIHRSTlMA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHOWYkAAABgSURBVHhelZBRDsAgCEOlcP8zLxQFpn5s/TDxiU3pGL8FANsnQETkjYmIazhZo40VhbuFZ0K/FwxbqBKa8UnVKaGIQ9cHOBWTc5uMv/Lfwo/rmstiK8TMwKO3xzLPRrse/VABVS9BUkIAAAAASUVORK5CYII=',
    coco: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAB6RSL////P6fIUGS6oajoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACXt7tTAAAAIHRSTlMA//////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM+RzwQAAABmSURBVHhepZBJDsAwCAPDkv9/ubKBBqqql/o4GiDxWh9xZgjue4uIdJpIthzZIVVKJlRVbRvAgBJTTWZmFjJoQFPgDgkY0DT/QFyq+VrJ+xoUT2o/Oo+/O3Fu4OzoKfqYhb6V/MgF2AUCQHnOfxkAAAAASUVORK5CYII=',
    manzana: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEXgKEUAAAAUGS44wXKoFjD/sLtrOhcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcVMX5AAAAIHRSTlP/AP//////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALV1gO0AAABlSURBVHhejZHhCgAhCIPnrN7/kQ+HkcJd3H4IfSytCSsiyTjiMNLdPeiBXMFELzCacfXrBAAu1T1IbCsHNSYvzIg5uxVhLHAM8AKLjvMn/HpSUwby9qPWoIQcXqoo88xTe8hlmD2CDwGSaXBlNwAAAABJRU5ErkJggg==',
    sandia: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAD/TV4UGS4vnk/Y9bAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABoQD26AAAAIHRSTlMA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHOWYkAAABcSURBVHhetY4xDsAwCAOp4f9vroxBlGTuDRlOtonZL+CARxDPImAGP6VjJCo/UiZfyd0P989o1RnkJUZTgeWU+76CHRUdlM3Pxri0HkFV5V4QGizAsGM5TuBSmxdMnwHDpd0B6QAAAABJRU5ErkJggg==',
    bomba: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAA6P1wUGS53g5z/ih+uuMybWiv/4E0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC6X2GaAAAAIHRSTlMA/////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO2GcZQAAABhSURBVHheddBLDsAgCARQGFDvf+NGkfBpy8q8IOgQtQLQiaCqXTF1VQQweydERJBm7rNhbAHvqmhWcds4HG8E8zBj9pGnz9H1F6Pu/bu6Dv3EovGh6M2hudYgTV/h5sjoAUVPAW4dafOEAAAAAElFTkSuQmCC',
    platano: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAAD/4E0UGS7goBBrOhcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACoRe5DAAAAIHRSTlMA/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHOWYkAAABOSURBVHhejdBBEsAgCENR+XD/M3eKY02Fhdn5JrjIGBr4PTNEVO3RzEsVa/Qa32L5tMO0o9kY06TIos+2iEXMQ73d6DIceObYkkyd9yIPwdYA/aVvDN0AAAAASUVORK5CYII=',
    cereza: 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAYFBMVEUAAADgKEUUGS44wXIvnk//sLsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAihlOoAAAAIHRSTlMA//////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM+RzwQAAABjSURBVHheddFRDoAwCAPQUuf9r2wKhIFO4od5CCURaEVVBwC8VFPDpnId8TvORT0zKHBGC444lTnZP6WZmdZ5Uqx1c62u3u7Q3W1Y3Zo2+8PaXkG5Mg6p0BYkzfP2Se//AeABT9cBlVrrvuIAAAAASUVORK5CYII='
};
// ====== LOGROS ======
const tieneCarta = c => userData.collection.includes(c.id);
const venciste = nivel => () => vencido(nivel); // jefe de ese nivel del Modo Historia
const ACHIEVEMENTS = [
    { id: 'tutorial', name: 'No le entendí', desc: 'Completa el modo tutorial.', icon: 'fa-circle-question', color: '#38bdf8', check: () => !!userData.extra.modesDone.tutorial },
    { id: 'novato', name: 'Novato', desc: 'Completa 5 partidas en cualquier modo.', icon: 'fa-baby', color: '#f472b6', check: () => userData.extra.games >= 5 },
    { id: 'facil5', name: 'No es tan difícil', desc: 'Gana 5 partidas en fácil.', icon: 'fa-face-smile', color: '#34d399', check: () => userData.stats.facil >= 5 },
    { id: 'normal5', name: 'Estás entendiendo', desc: 'Gana 3 partidas en dificultad media.', icon: 'fa-lightbulb', color: '#fb923c', check: () => userData.stats.normal >= 3 },
    { id: 'dificil7', name: 'Maestro', desc: 'Gana 3 partidas en difícil.', icon: 'fa-crown', color: '#f43f5e', check: () => userData.stats.dificil >= 3 },
    { id: 'super5', name: 'Sobreviviente', desc: 'Logra una racha de 5 partidas ganadas en modo supervivencia.', icon: 'fa-heart-pulse', color: '#a855f7', check: () => userData.stats.superStreak >= 5 },
    { id: 'tienda3', name: '¿Solo sirve para esto?', desc: 'Gasta en 3 artículos de la tienda.', icon: 'fa-cart-shopping', color: '#2dd4bf', check: () => userData.extra.purchases >= 3 },
    { id: 'transaccion', name: 'Transacción', desc: 'Intercambia fichas por primera vez. «El buen capitalismo.»', icon: 'fa-right-left', color: '#a3e635', check: () => userData.extra.canjes > 0 },
    { id: 'angelical', name: 'Angelical', desc: 'Obtén el huevo dorado en el Jack Pot. «Es glorioso.»', icon: 'fa-dove', color: '#fef08a', check: () => userData.extra.huevosJackpot > 0 },
    { id: 'teampollito', name: 'Team pollito', desc: 'Completa la colección de cartas pollito.', icon: 'fa-egg', color: '#fde047', check: () => POLLITO_CARDS.every(tieneCarta) },
    { id: 'bombaa', name: 'Kaboom', desc: 'Completa la colección de cartas bomba.', icon: 'fa-bomb', color: '#3b82f6', check: () => BOMBA_CARDS.every(tieneCarta) },

    // Cartas especiales: basta con verlas una vez
    { id: 'esp_huevo', name: 'Jubilación anticipada', desc: 'Avista el Huevo Dorado. «La gallina ya renunció por correo.»', icon: 'fa-egg', color: '#fbbf24', check: () => userData.collection.includes('e1') },
    { id: 'esp_nuclear', name: 'Y yo que ya había barrido', desc: 'Avista la Bomba Nuclear. «Supongo que se acabó...»', icon: 'fa-radiation', color: '#c084fc', check: () => userData.collection.includes('e2') },
    { id: 'esp_corazon', name: 'Pollito de buen corazón', desc: 'Avista el Corazón de Pollo. «Late por ti... y por el caldo.»', icon: 'fa-heart', color: '#fb7185', check: () => userData.collection.includes('e3') },
    { id: 'esp_dobles', name: 'Dos por uno', desc: 'Avista las Fichas Dobles. «Como martes de promoción, pero con plumas.»', icon: 'fa-coins', color: '#facc15', check: () => userData.collection.includes('e4') },
    { id: 'esp_mellizas', name: 'Doble problema', desc: 'Avista las Bombas Mellizas. «Ni su mamá sabe cuál explotó primero.»', icon: 'fa-explosion', color: '#818cf8', check: () => userData.collection.includes('e5') },
    { id: 'especiales', name: 'Tú también eres especial', desc: 'Consigue todas las tarjetas y trofeos del apartado Especiales. «Un futuro brillante te espera.»', icon: 'fa-star', color: '#e879f9', check: () => [...ESPECIALES, ...TROFEOS].every(tieneCarta) },

    // Ocultos
    { id: 'casinadie', hidden: true, name: 'Casi nadie lo hace', desc: 'Escribe una profesión en el apartado de profesión.', icon: 'fa-briefcase', check: () => (userData.prof || '').trim().length > 0 },
    { id: 'sobrevivio', hidden: true, name: 'Sobrevivió', desc: 'Obtén el Pollito de colores. «Descuida, si sigue en pie es porque estará mejor.»', icon: 'fa-palette', check: () => userData.unlockedAvatars.includes('colores') },
    { id: 'escalera', hidden: true, name: 'Escalera real', desc: 'Obtén el fondo Mesa de póker. «La favorita de los apostadores y de los magos.»', icon: 'fa-pica', check: () => userData.fondos.includes('poker') },
    { id: 'apertura', hidden: true, name: '¿Qué apertura es tu favorita?', desc: 'Obtén el reverso de carta Ajedrez. «La amenaza de la derrota es más terrible que la derrota misma.»', icon: 'fa-chess-knight', check: () => userData.reversos.includes('ajedrez') },
    { id: 'kato', hidden: true, name: 'Lo que hago para vivir', desc: 'Descubre a Kato en la tienda del Modo Historia. «Trabajo honesto, estrategia no tanto.»', icon: 'fa-store', check: () => !!(historia.conoceTienda || historia.cortesia) },
    { id: 'antony', hidden: true, name: 'Exquisito', desc: 'Derrota al chef Antony en el Modo Historia. «Igual tenía que preparar la cena de esta noche.»', icon: 'fa-utensils', check: venciste(2) },
    { id: 'bird', hidden: true, name: 'Pasión', desc: 'Derrota a Bird Jazz en el Modo Historia. «El jazz es vida, las bombas no.»', icon: 'fa-music', check: venciste(3) },
    { id: 'roberto', hidden: true, name: 'Letras pequeñas', desc: 'Derrota a Roberto en el Modo Historia. «Los lentes no te dan poderes matemáticos, solo se empañan.»', icon: 'fa-glasses', check: venciste(4) },
    { id: 'elinge', hidden: true, name: 'Mantenimiento', desc: 'Derrota a El inge en el Modo Historia. «Hábil en todo, especialista en nada.»', icon: 'fa-helmet-safety', check: venciste(5) },
    { id: 'noir', hidden: true, name: 'Blanco y negro', desc: 'Derrota a Noir en el Modo Historia. «Se nos acabó la tinta para este enfrentamiento.»', icon: 'fa-user-secret', check: venciste(6) },
    { id: 'patrick', hidden: true, name: 'Tigre, tigre', desc: 'Derrota a Patrick en el Modo Historia. «La gente buena y honesta siempre miente mal.»', icon: 'fa-paw', check: venciste(7) },
    { id: 'granpollo', hidden: true, name: 'Deuda saldada', desc: 'Derrota a El gran pollo en el Modo Historia. «La política y el crimen son lo mismo, eso me dijo mi padrino.»', icon: 'fa-sack-dollar', check: venciste(8) },
    { id: 'richard', hidden: true, name: '¿De dónde sale el violín?', desc: 'Derrota a Richard en el Modo Historia. «El violín suele ser muy dramático a veces.»', icon: 'fa-violin', check: venciste(9) },
    { id: 'cornelius', hidden: true, name: 'Superación', desc: 'Derrota a Cornelius Silas en el Modo Historia. «Y eso que estaba ciego.»', icon: 'fa-eye-slash', check: venciste(11) }
];