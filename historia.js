// ====== MODO HISTORIA ======
// Todo lo de este modo está aquí: jefes, diálogos, habilidades, camino de niveles, tienda de Kato, segunda fase y créditos.
// Se carga al final, después de datos.js, partida.js y script.js
//
// ÍNDICE:  1. Ajustes rápidos   2. Jefes y diálogos   3. Habilidades   4. Progreso y música   5. Camino de niveles
//          6. La partida        7. Fin y créditos     8. Tienda de Kato

// ====== 1. AJUSTES RÁPIDOS ======
const JEFES_PARA_ABRIR = { 9: 5, 10: 7 }; // cuántos jefes hay que derrotar para abrir estos niveles. Los del 2 al 8 se abren al derrotar a Kato
const SEGUNDOS_GLOBO = 3;    // cuánto dura cada parte de un diálogo (las largas duran un poco más)
const CANJES_HISTORIA = CANJES; // cambios de fichas con Kato. Para otros precios, pon aquí una lista propia
// CRÉDITOS FINALES. Van al ritmo de creditos.mp3, que dura 2:15: los segundos son los de la canción
const CREDITOS = {
    titulo: 'Juego creado por Yahir Enrique Pérez Juárez',
    // Tus palabras: cada texto entre comillas es un párrafo
    palabras: [
        'Es para mí un orgullo el poder plasmar mis ideas y crear cosas que me gustan, como son los juegos.',
        'Podrá parecer más común en estos tiempos, pero digan lo que digan, esforzarte y lograr algo en lo que crees y te gusta nunca será una pérdida de tiempo.',
        'Muchas gracias por probar la historia y espero que te haya gustado. Me entusiasma seguir aprendiendo y mejorando.',
        'Seas quien seas y estés donde estés, gracias.'
    ],
    final: 'Gracias por jugar',
    texto: 5,       // aquí se va el título y salen tus palabras
    personajes: 27, // aquí se van las palabras, empiezan a pasar los personajes y sale el botón Adelantar
    gracias: 120,   // 2:00. Aquí sale la frase final, y aquí lleva el botón Adelantar
    fin: 135        // 2:15. Regresa al menú
};

// ====== 2. JEFES Y DIÁLOGOS ======
// rival: name = nombre que se ve; foto = archivo .png en assests/imagenes/rivales/ (se llama igual que el jefe);
//        oficio = lo que se ve debajo del nombre; icon = lo que se ve mientras no esté la foto
// vida: corazones de los dos.  vidaJefe: solo si el jefe tiene otra cantidad.  La meta de fichas sale sola: 1 más que la vida del jefe (metaDe, en datos.js), a menos que el nivel tenga su propia "meta"
// max: divisiones de sus barras.  cred y conf: con cuánto empieza cada una
// barras: cuándo se ven → 'despues' (desde la ronda 2), 'siempre', 'pares' (rondas pares) o 'nunca'
// fijas: true = no se mueven.  salta: true = normales de 2 a 5; si bajan de 2 suben a 6 y si suben de 5 bajan a 1
//
// dialogos: cada texto entre comillas es un globo.
//   a = la primera vez que entras      b = al volver a jugar el nivel    c = al jefe le explota una bomba
//   d = el jefe gana un pollito        e = ganas 2 pollitos              f = te explotan 2 bombas
//   g = al jefe le explotan 2 bombas   h = el jefe gana 2 pollitos       i = activa su habilidad
//   j = el jefe pierde                 k = el jefe gana
//   {jugador} se cambia por tu nombre. Si un texto va como ['texto', 'btn-canjear'], ese botón se ilumina mientras lo dice
const NIVELES = [
    { // ---- NIVEL 1
        rival: { name: 'Kato', foto: 'rivales/kato', respaldo: 'pollito_tutorial', oficio: 'Cambia fichas', icon: 'fa-kiwi-bird' },
        vida: 3, max: 5, cred: 5, conf: 1, barras: 'despues', habilidades: ['servicio'],
        dialogos: {
            a: ['¡Bienvenido al nivel 1!', 'Soy Kato otra vez.', 'Seré tu primer oponente para explicarte las dinámicas.', 'Deberás derrotar a 7 oponentes para llegar al jefe.',
                'Los jefes poseen habilidades.', 'Mi habilidad…', '…es ofrecer servicios y productos de calidad.', 'Aquí, para ganar, deberás acabar con todas las vidas del oponente…', '…o llegar a la meta de fichas.',
                'Pero en algunas ocasiones no se podrá ganar de las dos formas.', ['Puedes entrar a la tienda para obtener objetos si las cosas se complican.', 'btn-canjear'],
                '¿Notaste que no aparecen las barras?', 'Si quieres ver mis barras, primero deberás jugar una ronda.', 'Tranquilo, juguemos la primera ronda.'],
            b: ['Admiro tu determinación.', 'Veremos si tienes talento como mentiroso.'],
            j: ['Vaya, te enseñé bien.', 'Confío en que podrás ganarle a los demás.', 'Si las cosas se complican, estaré para apoyarte.', 'Algo en ti me dice que lograrás llegar con el jefe.', 'Mucha suerte.'],
            k: ['Tranqui, es el nivel 1.', 'Puedes repetir la partida las veces que quieras.', 'Ojalá eso pasara en la vida real.'],
            // Los que ya tenía Kato: además de las letras, reacciona a estas situaciones
            leExploto: ['Veo que te he enseñado demasiado bien.'],
            suPollito: ['Lo peor es que yo no tengo razones para gastar ninguna ficha :('],
            meExploto: ['Quién diría que se necesitan 3 bombas…', '…para aturdir a un pollito.'],
            miPollito: ['Te he enseñado bien, mi polluelo amigo.'],
            desactivadas: ['Uff, estuvo cerca.'],
            ambosBomba: ['Nunca te terminas de acostumbrar a esto.'],
            ambosPollito: ['Genial, aunque te sirve más a ti que a mí.'],
            usasteObjeto: ['Wow, te aconsejo usarlos más seguido.', 'En especial porque son productos de calidad.'],
            porPerder: ['Te has vuelto muy bueno.', 'Pero no tengo más que hacer, así que no puedo rendirme.', 'Mi turno acaba tarde.'],
            porGanar: ['Te aconsejo que le compres un objeto…', '…al increíble sujeto de la tienda.']
        }
    },
    { // ---- NIVEL 2
        rival: { name: 'Antony', foto: 'rivales/Antony', oficio: 'Chef', icon: 'fa-utensils' },
        vida: 3, max: 5, cred: 3, conf: 3, barras: 'despues', habilidades: ['caldo'],
        dialogos: {
            a: ['La cocina suele ser un caos.', 'Muchos creen que jugar cartas no es un buen hábito…', '…pero para mí es un momento de distracción antes de volver.', 'Está bien, comencemos.'],
            b: ['Veo que te gusta lo que puedo llegar a cocinar.'],
            c: ['Tendré que lavarme bien las manos.'],
            d: ['Una pizca es suficiente.'],
            e: ['No es bueno acaparar todas las fichas.'],
            f: ['Eso debe doler.', 'Yo no podría cocinar después de eso.'],
            g: ['No podré cocinar después de esto.'],
            h: ['Con esto tengo más presupuesto para la sopa…', '…de verduras.'],
            i: ['Hora de cocinar.'],
            j: ['Bien, creo que terminó mi descanso.', 'Buen juego.', 'Se me hace tarde para preparar la cena.', 'Y tendré que limpiarme la pólvora.', 'Pero de ahí estaré bien.', 'Buena suerte y recuerda comer bien.'],
            k: ['Vaya, si tan solo me dieran un bono por jugar…', '…cambiaría la cocina por las cartas.']
        }
    },
    { // ---- NIVEL 3
        rival: { name: 'Bird', foto: 'rivales/bird', oficio: 'Bird Jazz', icon: 'fa-music' },
        vida: 3, max: 6, cred: 3, conf: 4, barras: 'despues', fijas: true, habilidades: ['inspiracion'],
        dialogos: {
            a: ['Hola, me presento.', 'Mi nombre es Bird…', '…pero juntos somos “Bird Jazz”.', 'Somos los encargados de dar ambiente al casino.', 'Nos gusta el jazz.', 'Le da ese toque relajado, pero a la vez con ritmo, a la vida.',
                'Nos interesa mostrarte algunas piezas de nuestro repertorio.'],
            b: ['Veo que te gusta el ritmo.'],
            c: ['Cuidado, solo no dañes los instrumentos.'],
            d: ['Fascinante.'],
            e: ['El sonido de las fichas es adictivo.'],
            f: ['Trata de prestar más atención.'],
            g: ['Nos vamos a quedar sin tímpanos.'],
            h: ['Gracias por la propina.'],
            i: ['Presta atención.'],
            j: ['Veo que tienes buen oído.', 'Espero que te haya gustado nuestra interpretación.', 'Así también espero que le des una oportunidad al jazz.', 'Relajarte escuchando música es tan bueno como jugar.',
                'Eres alguien agradable.', 'Sigue mejorando, ¿está bien?'],
            k: ['Deberías poder seguir nuestro ritmo.']
        }
    },
    { // ---- NIVEL 4
        rival: { name: 'Roberto', foto: 'rivales/Roberto', oficio: 'Contador, pollito de negocios', icon: 'fa-calculator' },
        vida: 4, max: 5, cred: 2, conf: 4, barras: 'despues', habilidades: ['trato'],
        dialogos: {
            a: ['Si te soy sincero, siempre me han apasionado los juegos.', 'Desde pequeño fui bueno con los números.', 'Así que llegué a combinarlos…', '…trabajando en un casino.', 'Vaya que son números grandes.',
                'Y normalmente soy bueno jugando.', 'Bueno, comencemos, tengo ganas de ver tus habilidades.'],
            b: ['Esta vez sería conveniente llegar a un acuerdo.'],
            c: ['Para ser pequeñas, sí que hacen daño.'],
            d: ['Las pequeñas ganancias hacen la diferencia.'],
            e: ['Me convendría asociarme contigo.'],
            f: ['Mala racha, ¿eh?'],
            g: ['Los malos resultados no deben desanimarme.'],
            i: ['Te parece si…', '¿Hacemos un trato?'],
            j: ['Las cuentas no me han dado.', 'La probabilidad muchas veces juega en contra.', 'Se te da bien esto.', 'Este es un juego sencillo de probabilidades.', 'Es por eso que me llama la atención.',
                'Entender cómo funcionan las cosas te da la ventaja.', 'Recuerda eso.', 'Ahora pasa al siguiente nivel, lo has hecho bien.'],
            k: ['Los números están a mi favor, qué puedo decir…']
        }
    },
    { // ---- NIVEL 5
        rival: { name: 'El inge', foto: 'rivales/El inge', oficio: 'Ingeniero', icon: 'fa-helmet-safety' },
        vida: 4, max: 6, cred: 5, conf: 3, piso: 0, barras: 'siempre', habilidades: ['recalibracion'],
        dialogos: {
            a: ['Buenas.', 'Soy el ingeniero a cargo del mantenimiento de estas instalaciones.', 'Tengo múltiples funciones y conocimientos.', 'Es decir, que le sé a todo un poquito.', 'Hago reparaciones y mantenimiento del sistema hidráulico…',
                '…eléctrico…', '…programar los aparatos…', '…encargarme de documentación…', '…y en mi tiempo libre, jugar cartas.', 'Se ve que ya tienes algo de experiencia en esto.', 'No soy alguien que le tema a los retos.',
                'Ante cualquier problema, sé que puedo arreglarlo.', 'Bueno, ¿qué te parece?', '¿Estás listo?'],
            b: ['Sigue intentando hasta que aprendas.'],
            c: ['Esto no estaba previsto.'],
            d: ['Excelente.'],
            e: ['Vaya, eso es suerte o una buena estrategia.'],
            f: ['Reconsidera tu estrategia.'],
            g: ['Estos accidentes son justamente los que hay que evitar.'],
            h: ['Siempre viene bien un incentivo por hacer las cosas bien.'],
            i: ['Esto puedo arreglarlo.'],
            j: ['Excelente trabajo, amigo.', 'Siempre hay cosas en las que se puede mejorar.', 'Tendré que seguir practicando.', 'Si algo funciona, hay que perfeccionarlo…', '…y si no lo hace, debemos analizar y resolverlo.',
                'Actúa siempre.', 'Con miedo o desconfianza…', '…pero hay que actuar.', 'Deseo un futuro exitoso para ti.'],
            k: ['Un trabajo excelente, como siempre.']
        }
    },
    { // ---- NIVEL 6
        rival: { name: 'Noir', foto: 'rivales/Noir', oficio: 'Detective privado', icon: 'fa-user-secret' },
        vida: 4, max: 6, cred: 4, conf: 4, barras: 'despues', gris: true, habilidades: ['busqueda'],
        dialogos: {
            a: ['Es un gusto conocerle.', 'Me presento.', 'Mi nombre es Noir.', 'Es un ambiente gris…', '…clásico en casos como este.', 'También es porque soy daltónico.', 'No es lo mismo.', 'Pero ahora…',
                '…verás la importancia de inspeccionar bien los datos y no simplemente lo obvio.', 'El ambiente de misterio y traición es lo que más me gusta de estos juegos.'],
            b: ['¿Te apetece otro caso?'],
            c: ['Debí verlo venir.'],
            d: ['Un paso más.'],
            e: ['Pensaría bien en cómo usar esas fichas si fuera tú.'],
            f: ['Con esto tu mente se debió aclarar un poco más.'],
            g: ['Recuerda que trabajo en solitario.', 'No tengo seguro.'],
            h: ['No es suficiente.', 'Pero está bien.'],
            i: ['Veamos.'],
            j: ['Fue una partida interesante, ¿no es así?', 'Estos colores recuerdan a una época donde las cosas eran más simples.', 'No puedo dejar pasar las emociones de melancolía que me suelen provocar.',
                'Aprovecha el mundo colorido.', 'Aprovecha el ver cada detalle.', 'Cada momento se vuelve un recuerdo muy valioso.', 'Al final, lo que importa será lo bueno que hiciste y la forma en que viviste.',
                'No obres mal, que…', '…aunque no lo creas…', '…el mundo se da cuenta tarde o temprano.', 'Actúa siempre con justicia, mi amigo.', 'Suerte.'],
            k: ['No siempre se gana, mi amigo…']
        }
    },
    { // ---- NIVEL 7
        rival: { name: 'Patrick', foto: 'rivales/Patrick', oficio: 'El mentalista', icon: 'fa-brain' },
        vida: 6, meta: 6, max: 6, cred: 2, conf: 3, barras: 'despues', habilidades: ['lectura'], // el único con meta igual a su vida
        dialogos: {
            a: ['Pollitos y polluelos…', '…es para mí un honor presentarles a la figura más importante de este casino.', 'O sea, yo, jaja.', '¿Qué tal? Mi nombre es Patrick.', 'Esto es un gran intento de referencia, estás en lo cierto.',
                'Pero debo hacerle honor a mi nombre.', 'El mentalismo suele apoyarse en la observación…', '…la psicología…', '…la sugestión, la memoria y técnicas de ilusionismo.', 'Descuida, no necesito que hables.',
                'Te daré una demostración y probaré que aún te falta mucho que mejorar, {jugador}.', 'Ese nombre no es muy elegante.', 'Pero qué más da.', 'Iniciemos, ¿quieres?'],
            b: ['¿Interesado en otra demostración?'],
            c: ['¡Vaya! Sí eres listo.'],
            d: ['Justo como imaginé.'],
            e: ['Nada mal, nada mal.'],
            f: ['Deberías no ser tan obvio.'],
            g: ['Muestra elegante de lo que no se debe hacer.'],
            h: ['Justo como pensé.', 'No sabes mentir.'],
            i: ['Vaya, interesante {carta} tienes ahí.', '¿Sabías que su descripción dice…?', '{descripcion}', 'Jaja, interesante.'], // {carta} y {descripcion} salen de la Colección
            j: ['Eso fue justo lo que esperaba.', 'Siento los comentarios pasivo-agresivos.', 'Pero fueron un detonante para saber si eras propenso a rendirte.', 'Espero que no lo hayas tomado personal.',
                'El control de tu mente y tus gestos te hacen poderoso.', 'Igual, el comprender y analizar a una persona hacen posible ayudarle.', 'Estas habilidades no solo son para dar espectáculo.',
                'Seguro tienes habilidades igual de extraordinarias.', 'Según analizo, te espera un futuro complicado.', 'Pero sé que estarás a gusto…', '…aunque pienses que no será así.', 'Bueno, me despido.', 'Hay mucho por hacer y ya atardece.'],
            k: ['Esperaba más de ti, {jugador}.']
        }
    },
    { // ---- NIVEL 8: se juega en la Mesa de 4. guardias = los de los lados (derecha e izquierda), con su propia vida; su meta también es 1 más que su vida
        rival: { name: 'El gran pollo', foto: 'rivales/El gran pollo', oficio: 'Prestamista', icon: 'fa-sack-dollar' },
        vida: 6, max: 6, cred: 4, conf: 2, barras: 'despues', habilidades: ['ruleta', 'doblar'], // ruleta en rondas impares y doblar en pares
        mesa: true, guardias: { name: 'Pollito guardia', foto: 'rivales/pollito_guardia', icon: 'fa-shield-halved', vida: 3, cred: 5, conf: 6 },
        dialogos: {
            a: ['Así que te niegas a pagar, ¿eh?', 'La verdad, estoy cansado de tipos como tú.', 'Pero negocios son negocios.', 'Estoy aburrido, así que antes de desplumarte y sacarte de aquí…', '…quiero divertirme.',
                'Justamente necesitábamos un jugador más.', 'Ven a la mesa.', 'Si logras ganarnos…', '…perdonaré tu deuda.'],
            b: ['¿Listo para jugar, pollito?'],
            c: ['De no ser un juego…', '…le volaría la cabeza a todos.'],
            d: ['Ganar es un hecho para mí.'],
            e: ['Con eso no te alcanzará.'],
            f: ['Y aún te espera algo peor…'],
            g: ['Me estoy encabronando.'],
            h: ['Soy una pistola en estos juegos.'],
            i: ['Hagámoslo interesante.'],
            j: ['Por lo visto, no eres la persona que creía…', '…ni la que buscaba.', 'Pero oye, fue interesante jugar de esta forma, ¿no?', 'Das todo cuando tienes todo que perder.', 'No creas que en el fondo estamos libres.',
                'Todos debemos algo a alguien.', 'No veas eso como una deuda, sino como un agradecimiento y responsabilidad.', 'Aun así…', '…actúa conforme.', 'Si debes algo, salda tu deuda.', 'Cumplir tu palabra dice quién eres.', 'Hasta luego, pollito.'],
            k: ['Bueno, sáquenlo de mi vista.'],
            salvarse: ['De ninguna manera voy a dejar que me derroten antes que estos idiotas.'] // se queda sin vida y todavía hay guardias
        }
    },
    { // ---- NIVEL 9: su habilidad le baja la vida a 6
        rival: { name: 'Richard', foto: 'rivales/Richard', oficio: 'Veterano', icon: 'fa-person-cane' },
        vida: 7, vidaJefe: 6, max: 6, cred: 2, conf: 4, barras: 'nunca', salta: true, sinObjetos: true, habilidades: ['clasico'],
        dialogos: {
            a: ['Hola, ¿cómo estás?', 'Mi nombre es Richard.', 'Puede que este encuentro no sea tan interesante como los demás.', 'Será una prueba para ver tu nivel.', 'Has aprendido las reglas básicas.',
                'Pero ahora verdaderamente hay que jugar…', '…sin ninguna cosa más…', '…a la vieja escuela.'],
            b: ['Normalmente nadie regresa.', 'Me caes bien.'],
            c: ['Una emoción que permite concentrarte.'],
            d: ['Ganar es el resultado de la estrategia.'],
            e: ['Eres un digno oponente.'],
            f: ['Vamos, inténtalo de nuevo.'],
            g: ['No esperaba menos.'],
            h: ['Va a terminarse.'],
            i: ['Volvamos a lo clásico.'],
            j: ['Magnífico.', 'Después de esto…', '…te considero alguien preparado.', 'Pero que tu orgullo no juegue en tu contra.', 'Fue un placer jugar una partida contigo.', 'Veremos qué tal te va con el jefe.', 'Vamos, tú puedes.'],
            k: ['Debes practicar un poco más.']
        }
    },
    { // ---- NIVEL 10: primera fase
        rival: { name: 'Silas', foto: 'rivales/Silas', oficio: 'El ratón ciego', icon: 'fa-eye-slash' },
        vida: 7, vidaJefe: 3, max: 6, cred: 4, conf: 4, barras: 'despues', habilidades: ['ver'],
        dialogos: {
            a: ['Hola, mi nombre es Silas.', 'Ya hemos jugado antes.', '¿Me recuerdas?', 'Espero que sí.', 'Noté que ganabas muchas partidas…', '…y por lo visto te gustó el juego.', 'Antes de pasar con el jefe, ten una batalla conmigo.',
                'El jefe es muy bueno y permite que me quede aquí a pesar de mi aspecto y condición.', 'Me ha ofrecido trabajo, pero prefiero jugar a gusto.', 'Suelo perder muchas veces.', 'Él me apoya y me da fichas cuando me quedo sin nada.',
                'Pero bueno…', '…nunca pude hablar bien contigo.', 'Será interesante ahora que juegue en serio.'],
            b: ['Qué bueno volver a verte.'],
            c: ['Uy, eso duele.'],
            d: ['Qué alegría, bro.'],
            e: ['Wow, eres muy bueno.'],
            f: ['Wow, eso tuvo que doler.'],
            g: ['Eso no fue nada agradable.'],
            h: ['Wow, podré seguir jugando.'],
            i: ['Fuera luces.'],
            j: ['Wow, sí que sabes jugar.', 'Me imagino que ahora me comprendes un poco mejor.', '¿Estás listo para el siguiente reto?', 'Como buen nivel final, esto se merece una…', '…segunda fase.'],
            k: ['Vaya, quién diría que podía pasar.']
        }
    },
    { // ---- FASE FINAL: entra sola al ganar el nivel 10. No salen cartas especiales. Su música es tema_final.mp3
        musica: 'tema_final', sinEspeciales: true,
        rival: { name: 'Cornelius Silas', foto: 'rivales/Cornelius Silas', oficio: 'El jefe', icon: 'fa-crown' },
        vida: 7, vidaJefe: 5, max: 6, cred: 4, conf: 2, barras: 'siempre', salta: true, inmune: true, habilidades: ['salvacion'],
        dialogos: {
            a: ['Hola, pollito.', 'Soy un gran actor, ¿verdad?', 'Veo que ya esperabas esto, jaja.', 'Ya sé que por mi aspecto no creerías quién soy.', 'Soy el dueño de este casino.', 'Para ser ciego, en mi juventud hice grandes éxitos…', '…hasta que me pasó un accidente.',
                'Mi vida fue de mal en peor.', 'Me gustó el juego.', 'Un buen hombre decidió apoyarme en mis momentos de soledad.', 'Un viejito vagabundo me apoyó a, poco a poco, dejar mis vicios.', 'Usé mi inteligencia y dedicación en invertir.',
                'Las cosas me salieron bien después de años.', 'No lo hice solo, obviamente.', 'La vida te enseña cosas valiosas que hay que enseñarles a otros.', 'Y si algo he aprendido, es que lo divertido de esto es no rendirte con una explosión.'],
            b: ['Trata de nuevo.'],
            c: ['Eso no debe pasar más.'],
            d: ['Es como una inversión de regreso.'],
            e: ['Sorprendente.'],
            f: ['Sé que no te rendirás tan fácil.'],
            g: ['Esto se pone interesante.'],
            h: ['La sensación de una victoria es buena siempre.'],
            i: ['Veamos qué haces.'],
            j: ['Ha sido muy difícil, ¿no?', 'Lo que importa es que lograste tu objetivo.', 'Has probado que fuiste lo suficientemente hábil para derrotar a cada oponente de este casino…', '…incluso a mí.', 'Eso dice mucho de tu perseverancia.',
                'Siempre es un placer abrir mi casino a jóvenes pollitos como tú.', 'Además, es divertido el desestresarse un poco.', 'De mi parte ha sido todo.', 'Es agradable jugar contigo de vez en cuando.', 'Todos aquí te apreciamos mucho.',
                'Estoy por partir, si sabes a lo que me refiero.', 'Esto que tengo me ha cobrado factura.', 'Buscaba a alguien inteligente para llevar el negocio…', '…y al parecer lo he encontrado.', 'Así que, ¿qué te parecería ser mi socio mayoritario…',
                '…y al fin de mis días volverte el dueño?', 'Sé que lo harás bien.', 'Mientras tanto, puedes seguir jugando por aquí.', 'Aunque, como yo, verás el valor de jugar algo por diversión.', 'Nunca dejes de intentar algo que te apasiona.', 'Nos vemos.'],
            k: ['Sé que demostrarás quién tiene más habilidad de los dos.']
        }
    }
];
const FASE_2 = 11; // lugar de la segunda fase en la lista de arriba. Empieza sola al ganar el nivel 10 y el juego nunca la anuncia
const nivelActual = () => NIVELES[gameState.nivel - 1];
const enHistoria = () => gameState.mode === 'historia';

// ====== 3. HABILIDADES ======
// toca(ronda) dice si se activa en esa ronda. Se decide al empezar la ronda y se guarda en gameState.hab.
// siempre: true = se activa al empezar y dura toda la partida.
// Lo demás son los momentos de la ronda en los que hace algo: partida.js los llama con habilidad('momento')
const unaDe = n => Math.random() < 1 / n;
const HABILIDADES = {
    servicio: { nombre: 'Servicio', icon: 'fa-store', desc: 'Ofrece servicios y productos de calidad en su tienda.', toca: () => false },

    // ANTONY: cada 2 rondas, después de intercambiar, entrega una carta más a cada quien. La mitad de las veces
    // él se queda con todas las suyas y la otra mitad te las avienta todas; tú ves tu carta extra y eliges si te quedas con las dos, avientas una o avientas las dos
    caldo: {
        nombre: 'Caldo', icon: 'fa-utensils', desc: 'Entrega una carta más a cada quien. Él se queda con todas las suyas o te las avienta todas.',
        toca: ronda => ronda % 2 === 0,
        async alCambiar() {
            const { hab: h, round: r, deck } = gameState, [suya, mia] = huecos();
            if (!h.extras) { // se guardan, para que sean las mismas si sales a media ronda
                const quedan = deck.filter(c => c.id !== r.pCard.id && c.id !== r.rCard.id);
                h.extras = { suya: quedan[0], mia: quedan[1] };
            }
            await activar('<b>Caldo:</b> cada quien recibe una carta más.');
            mia.firstElementChild.dataset.etiqueta = 'De ' + currentRival.name;
            for (const [hueco, carta] of [[suya, h.extras.suya], [mia, h.extras.mia]]) {
                const naipe = crearNaipe(carta), a = el('mazo').getBoundingClientRect();
                await mover(() => {
                    hueco.append(naipe);
                    const d = naipe.getBoundingClientRect();
                    naipe.animate([{ translate: `${a.left - d.left}px ${a.top - d.top}px`, rotate: '0deg' }, { translate: '0 0', rotate: '360deg' }], { duration: 550, easing: 'ease-out' });
                }, 600);
            }
            const extra = mia.lastElementChild;
            extra.dataset.etiqueta = 'Extra';
            voltear(extra, true);
            unlockCards([extra.carta]);
            setPanel(`Tu carta extra es: <b>${nombreTipo(extra.carta.type)}</b>`, '');
            await espera(1700);
        },
        async alDecidir() {
            const { round: r, hab: h } = gameState;
            r.intercambiadas = true;
            let mensaje = '¿Qué haces con tus 2 cartas?';
            while (true) {
                const respuesta = pedir(mensaje, [
                    { id: 'quedar', texto: 'Quedarme ambas', icono: 'fa-hand', clase: 'azul' },
                    { id: 'aventar', texto: 'Aventar la de ' + currentRival.name, icono: 'fa-share', clase: 'rojo' },
                    { id: 'aventar-extra', texto: 'Aventar la extra', icono: 'fa-share', clase: 'rojo' },
                    { id: 'aventar-ambas', texto: 'Aventar ambas', icono: 'fa-share', clase: 'rojo' },
                    { id: 'preguntar', texto: 'Preguntar al rival', icono: 'fa-comment' }
                ]);
                el('btn-recordar').classList.remove('hidden');
                mostrarBotonObjetos();
                const op = await respuesta;
                if (op === 'preguntar') decir('rival', `Yo te entregué ${tuCartaEs(mencionRival())}`);
                else if (op === 'recordar') mensaje = `La carta que le diste al rival es: <b>${nombreTipo(r.pCard.type)}</b>`;
                else {
                    el('btn-recordar').classList.add('hidden');
                    ocultarObjetos();
                    h.extras.seVa = op === 'aventar-extra' || op === 'aventar-ambas';
                    return op === 'quedar' || op === 'aventar-extra'; // si te quedas con la que te dio él
                }
            }
        },
        extras: () => gameState.hab.extras,
        decide: () => unaDe(2), // 50%: true = se queda con todas, false = te las avienta todas
        // Las opuestas se anulan y se cuentan las que sobran. Con más de 2 pollitos también se gana 1 vida
        cuenta(cartas) {
            const res = evalCards(cartas), sobran = (res.activas || cartas).length;
            return res.points > 0 && sobran > 2 ? { ...res, vidas: res.vidas + 1, msg: res.msg + ' · +1 vida' } : res;
        }
    },

    // ROBERTO: ofrece uno de sus 2 contratos. En la ronda 1 siempre; después, la mitad de las veces.
    // Si no lo aceptas también pasa algo: está en "letras". Lo que hace cada opción está en cuenta()
    trato: {
        nombre: 'Trato', icon: 'fa-file-signature',
        contratos: {
            inmune: {
                oferta: 'las fichas de Roberto valen el doble y a cambio las bombas no te hacen daño en este turno.',
                letras: 'De no aceptar, las bombas harán el doble de daño.',
                acepto: 'En este turno las bombas no te hacen daño y las fichas de Roberto valen el doble.',
                rechazo: 'En este turno las bombas hacen el doble de daño.'
            },
            fichas: {
                oferta: 'tus fichas valen el doble y a cambio las bombas no le hacen daño a Roberto en este turno.',
                letras: 'De no aceptar, las fichas valdrán el doble para los dos.',
                acepto: 'En este turno tus fichas valen el doble y las bombas no le hacen daño a Roberto.',
                rechazo: 'En este turno las fichas valen el doble para los dos.'
            }
        },
        get desc() {
            const { contrato, respondio, acepto } = gameState.hab, c = this.contratos[contrato];
            return !c || !respondio ? 'Ofrece un contrato: tú decides si lo aceptas.' : acepto ? c.acepto : c.rechazo;
        },
        toca: ronda => ronda === 1 || unaDe(2),
        async alEmpezar() {
            const h = gameState.hab;
            if (h.respondio) return;
            h.contrato = h.contrato || (unaDe(2) ? 'inmune' : 'fichas');
            const c = this.contratos[h.contrato];
            await activar('');
            const op = await pedir(`<b>Contrato:</b> ${c.oferta}<small class="letras-chicas">${c.letras}</small>`, [
                { id: 'aceptar', texto: 'Aceptar el trato', icono: 'fa-file-signature', clase: 'verde' },
                { id: 'rechazar', texto: 'No, gracias', icono: 'fa-xmark', clase: 'rojo' }
            ]);
            h.respondio = true;
            h.acepto = op === 'aceptar';
        },
        // Si es inmune a las bombas, siempre se queda con la carta. El juego no lo dice
        decide: () => gameState.hab.contrato === 'fichas' && gameState.hab.acepto ? true : undefined,
        cuenta(cartas, esJefe) {
            const { contrato, acepto } = gameState.hab, res = evalCards(cartas), bomba = res.points < 0, ficha = res.points > 0;
            const nada = msg => ({ ...res, points: 0, efectos: [], msg });
            if (contrato === 'inmune') {
                if (!acepto) return bomba ? conValor(res, 2) : res;
                return bomba && !esJefe ? nada('Bomba sin daño (0)') : ficha && esJefe ? conValor(res, 2) : res;
            }
            if (!acepto) return ficha ? conValor(res, 2) : res;
            return bomba && esJefe ? { ...nada('Bomba sin daño (0)'), sinDano: true } : ficha && !esJefe ? conValor(res, 2) : res;
        }
    },

    // BIRD: en todas las rondas su música dice qué carta le tocó, hasta que se revelan
    inspiracion: {
        nombre: 'Inspiración', icon: 'fa-music', desc: 'Presta atención.',
        toca: () => true,
        async alRepartir() {
            const tema = 'nivel_3' + gameState.round.rCard.type; // nivel_3bomba.mp3 o nivel_3pollito.mp3
            await activar('', undefined, () => prestarMusica(tema));
        },
        alPreguntar: () => '♪ (Parece que están concentrados)', // no dice qué carta te dio. ♪ se ve como el icono de música
        alMostrar() { devolverMusica(); }
    },

    // EL INGE: después de intercambiar invierte su credibilidad y luego cambia el tipo de la carta que recibió
    recalibracion: {
        nombre: 'Recalibración', icon: 'fa-gear', desc: 'Invierte su credibilidad y convierte la carta que le diste en la contraria. Su nueva credibilidad se aplica a partir de la siguiente ronda.',
        toca: ronda => ronda === 1 || unaDe(3),
        async alCambiar() {
            const { hab: h, round: r, rasgos } = gameState, max = nivelActual().max, naipe = huecos()[0].firstElementChild;
            Object.assign(h, { carta0: r.pCard, cred0: rasgos.cred }); // con cuánto te cree en esta ronda. También sirve si guardas a media ronda
            await activar('<b>Recalibración:</b> su credibilidad se invierte…');
            rasgos.cred = rasgos.cred * 2 === max ? 0 : max - rasgos.cred;
            pintarRasgos();
            sacudir(el('rasgo-cred'));
            await espera(1300);
            const contrarias = r.pCard.type === 'pollito' ? BOMBA_CARDS.map(c => ({ ...c, type: 'bomba' })) : POLLITO_CARDS.map(c => ({ ...c, type: 'pollito' }));
            r.pCard = naipe.carta = { ...contrarias[Math.floor(Math.random() * contrarias.length)], x2: r.pCard.x2 };
            naipe.classList.add('leida');
            playSFX('carta');
            setPanel('<b>Recalibración:</b> …y la carta que le diste se convirtió en la contraria.', '');
            await espera(2200);
            naipe.classList.remove('leida');
        },
        // En esta ronda decide con la credibilidad que tenía antes de invertirla. No sabe que su carta cambió
        decide() {
            const teCree = Math.random() < gameState.hab.cred0 / nivelActual().max;
            return (gameState.round.pClaim === 'pollito') === teCree;
        }
    },

    // PATRICK: al revelar tu carta la ve. Si es pollito se la queda y si es bomba te la avienta
    lectura: {
        nombre: 'Lectura', icon: 'fa-brain', desc: 'Ya vio tu carta: si es pollito se la queda y si es bomba te la avienta.',
        toca: ronda => ronda === 1 || unaDe(4),
        async alRevelar(naipe) {
            if (gameState.hab.leida) return;
            const c = gameState.round.pCard, descripcion = c.especial ? c.desc : CARD_TEXTS[c.id];
            naipe.classList.add('leida');
            await activar(`<b>Lectura:</b> Patrick ya sabe que tienes <b>${tuCartaEs(c.type)}</b>.`, nivelActual().dialogos.i.flatMap(t => t === '{descripcion}' ? enPartes(descripcion) : t.replace('{carta}', c.name)));
            gameState.hab.leida = true;
        },
        decide: () => gameState.round.pCard.type === 'pollito'
    },

    // NOIR: consigue un objeto de la tienda y lo usa si le conviene. Lupa 2/6; vida extra, multiplicador, escudo e imán 1/6 cada uno. Regalo y Contrato no le sirven
    busqueda: {
        nombre: 'Búsqueda',
        // Para qué usa cada objeto. El escudo y el imán solo los aprovecha si le convienen
        usos: {
            vida: 'para tener 1 vida más.', multiplicador: 'para que la carta que le diste valga doble.', lupa: 'para ver la carta que le diste.',
            escudo: 'para que no le regreses su carta si es una bomba.', iman: 'para recuperar su carta si es un pollito.'
        },
        objeto: () => OBJETOS.find(o => o.id === gameState.hab.objeto),
        get icon() { return (this.objeto() || { icon: 'fa-magnifying-glass' }).icon; },
        get desc() {
            const o = this.objeto();
            return o ? `En esta ronda usó ${o.name}: ${this.usos[o.id]}` : 'Encuentra un objeto de la tienda y lo usa en esa ronda a su conveniencia.';
        },
        toca: ronda => ronda === 1 || Math.random() < 2 / 5,
        async alCambiar() {
            const { hab: h, round: r } = gameState, naipe = huecos()[0].firstElementChild;
            const ids = ['vida', 'multiplicador', 'escudo', 'iman', 'lupa', 'lupa'];
            h.objeto = h.objeto || ids[Math.floor(Math.random() * ids.length)];
            const o = this.objeto(), aviso = el('aviso-especial');
            await activar('', undefined, () => {
                aviso.innerHTML = `<p><i class="fa-solid ${o.icon}"></i> Noir usó <b>${o.name}</b>: ${this.usos[o.id]}</p>`;
                aviso.classList.remove('hidden');
            });
            if (h.objeto === 'vida' && !h.hecha) { gameState.rScore.extra++; updateScoreBoard(); sacudir(el('vida-rival')); }
            if (h.objeto === 'multiplicador') { r.pCard.x2 = true; naipe.classList.add('potenciada'); }
            h.hecha = true;
            playSFX('objeto');
            await espera(2500);
            ocultarAviso();
        },
        decide: () => gameState.hab.objeto === 'lupa' ? gameState.round.pCard.type === 'pollito' : undefined,
        // Con el escudo no le regresas su bomba; con el imán recupera su pollito. Si no le conviene, no lo usa
        defiende(meQuedo) {
            const { objeto } = gameState.hab, tipo = gameState.round.rCard.type;
            if (objeto === 'escudo' && !meQuedo && tipo === 'bomba') return ['escudo', '¡Su escudo la rechazó! La carta se queda contigo.'];
            if (objeto === 'iman' && meQuedo && tipo === 'pollito') return ['iman', '¡Su imán la atrajo! La carta que te dio regresa con él.'];
        }
    },

    // EL GRAN POLLO, rondas impares: una ruleta para cada oponente. Rojo quita 1 vida, verde te salva
    ruleta: {
        nombre: 'Ruleta', icon: 'fa-dice', desc: 'Gira una ruleta para cada oponente: rojo quita 1 vida y verde te salva.',
        toca: () => true,
        async alEmpezar() {
            const h = gameState.hab;
            if (h.hecha) return;
            await activar('<b>Ruleta:</b> si sale rojo pierdes 1 vida; si sale verde te salvas.');
            await girarRuletas(gameState.mesa ? vivosMesa().filter(j => j.id !== 'm2') : [{ id: 'jugador', nombre: userData.name || 'Pollito', marcador: gameState.pScore }]);
        }
    },
    // EL GRAN POLLO, rondas pares: solo salen cartas especiales
    doblar: {
        nombre: 'Doblar', icon: 'fa-coins', desc: 'Todas las cartas son especiales: fichas dobles, corazón de pollo o bombas mellizas.',
        toca: () => true,
        async alEmpezar() { await activar('<b>Doblar:</b> en esta ronda todas las cartas son especiales.'); },
        cartaNueva() {
            const dado = Math.random(), cual = dado < 1 / 4 ? 'dobles' : dado < 2 / 4 ? 'corazon' : 'mellizas'; // 1/4, 1/4 y 2/4
            return { ...ESPECIALES.find(c => c.especial === cual) };
        }
    },

    // RICHARD: sin tienda, sin objetos y sin ver sus barras (sinObjetos y barras: 'nunca' en su nivel)
    clasico: { nombre: 'Clásico', icon: 'fa-stopwatch', desc: 'Sin tienda, sin objetos y sin ver sus barras.', siempre: true, aviso: '<b>Clásico:</b> sin tienda, sin objetos y sin ver sus barras.' },

    // SILAS: apaga las luces desde que se baraja hasta que se revelan las cartas. La primera vez, en la ronda 2
    ver: {
        nombre: 'Ver', icon: 'fa-eye-slash', desc: 'Apaga las luces: solo ves contornos y flechas hasta que se revelan las cartas.',
        toca: ronda => ronda === 2 || (ronda > 2 && unaDe(5)),
        async alEmpezar(sigue) {
            if (!sigue) await activar('');
            document.body.classList.add('a-oscuras');
            if (!sigue) await espera(500);
        },
        alMostrar() { document.body.classList.remove('a-oscuras'); }
    },

    // CORNELIUS SILAS: las bombas te quitan el doble y a él no le hacen nada. Desde la ronda 2 pregunta si quieres
    // "Fuera luces": si aceptas, esa ronda se juega a oscuras y las bombas también le hacen daño, pero 1 cada una
    salvacion: {
        nombre: 'Salvación', icon: 'fa-shield-halved', siempre: true, aparte: 'fueraLuces',
        desc: 'Las bombas te quitan el doble y a él no le hacen daño, a menos que juegues con las luces apagadas.',
        aviso: '<b>Salvación:</b> las bombas te quitan el doble y a él no le hacen daño.',
        async alEmpezar(sigue) {
            const h = gameState.hab;
            if (gameState.ronda === 1) return; // Fuera luces se ofrece desde la ronda 2
            if (!h.respondio) {
                const op = await pedir('<b>Fuera luces:</b> ¿quieres jugar esta ronda con las luces apagadas?<small class="letras-chicas">Las bombas también le harán daño a él.</small>', [
                    { id: 'aceptar', texto: 'Fuera luces', icono: 'fa-eye-slash', clase: 'verde' },
                    { id: 'rechazar', texto: 'No, gracias', icono: 'fa-xmark', clase: 'rojo' }
                ]);
                h.respondio = true;
                h.luces = op === 'aceptar';
                setPanel('', '');
            }
            if (!h.luces) return;
            pintarHabilidad();
            if (!sigue) {
                playSFX('habilidad');
                await hablar(NIVELES[9].dialogos.i);
            }
            document.body.classList.add('a-oscuras');
            if (!sigue) await espera(500);
        },
        alMostrar() { document.body.classList.remove('a-oscuras'); },
        cuenta(cartas, esJefe) {
            const res = evalCards(cartas);
            if (res.points >= 0) return res;
            if (!esJefe) return conValor(res, 2); // cada bomba vale por dos: 1 quita 2, 2 quitan 4 y 3 quitan 6
            return gameState.hab.luces ? res : { ...res, points: 0, golpe: res.points, msg: 'Bomba desactivada (0)' }; // a oscuras le quita 1 cada una
        }
    },
    // Su círculo va al lado del de Salvación y solo se enciende en las rondas en que aceptas
    fueraLuces: { nombre: 'Fuera luces', icon: 'fa-eye-slash', desc: 'Esta ronda se juega a oscuras y las bombas también le hacen daño a él.', estaEncendida: () => !!gameState.hab.luces }
};
// La que toca en esta ronda. El gran pollo tiene dos y las va alternando
const habilidadActual = () => { const h = nivelActual().habilidades; return HABILIDADES[h[(gameState.ronda - 1) % h.length]]; };
// Lo que llama partida.js en cada momento de la ronda. Fuera de la Historia, o si no se activó, no hace nada
function habilidad(momento, ...datos) {
    if (!enHistoria()) return undefined;
    const h = habilidadActual();
    if (h[momento] && (h.siempre || gameState.hab.activa)) return h[momento](...datos);
}
// Se ilumina su círculo, suena y el jefe lo dice
async function activar(aviso, partes = nivelActual().dialogos.i, ademas = null) {
    gameState.hab.encendida = true;
    pintarHabilidad();
    playSFX('habilidad');
    setPanel(aviso, '');
    if (ademas) ademas();
    await hablar(partes);
}
// Los círculos que se ven: el de la habilidad de la ronda y, en la fase final, el de Fuera luces a un lado
const habilidadesVisibles = () => { const h = habilidadActual(); return [h, HABILIDADES[h.aparte]].filter(Boolean); };
const estaEncendida = h => h.estaEncendida ? h.estaEncendida() : !!(gameState.hab.encendida || (h.siempre && gameState.hab.ronda));
function pintarHabilidad() {
    const caja = el('habilidad');
    caja.classList.toggle('hidden', !enHistoria());
    if (!enHistoria()) return;
    caja.classList.toggle('doble', habilidadesVisibles().length > 1);
    caja.innerHTML = habilidadesVisibles().map(h => `<span class="hab ${estaEncendida(h) ? 'encendida' : ''}" title="${estaEncendida(h) ? 'Ver qué hace' : h.nombre}"><span class="circulo"><i class="fa-solid ${h.icon}"></i></span><b>${h.nombre}</b></span>`).join('');
}
// Al presionar el círculo mientras está encendido, explica qué hace. La partida espera a que lo cierres
document.body.insertAdjacentHTML('beforeend', `<div id="habilidad-modal" class="ventana hidden"><div class="panel"><span class="circulo"><i></i></span><h2 class="titulo"></h2><p></p><small></small>
    <button class="boton oro" onclick="cerrarHabilidad()">Entendido</button></div></div>`);
function explicarHabilidad(e) {
    const modal = el('habilidad-modal'), circulos = [...el('habilidad').children], cual = Math.max(0, circulos.indexOf(e.target.closest('.hab'))), h = habilidadesVisibles()[cual];
    if (enPausa) return;
    if (!estaEncendida(h)) return sacudir(circulos[cual]);
    playSFX('click');
    modal.querySelector('i').className = 'fa-solid ' + h.icon;
    modal.querySelector('h2').textContent = h.nombre;
    modal.querySelector('p').textContent = h.desc;
    modal.querySelector('small').textContent = h.nota || '';
    modal.classList.remove('hidden');
    congelar(true);
}
function cerrarHabilidad() { playSFX('click'); el('habilidad-modal').classList.add('hidden'); congelar(false); }
el('habilidad').onclick = explicarHabilidad;
// Parte un texto largo en globos: por oraciones y, si no caben, por comas
function enPartes(texto, largo = 95) {
    return (texto.match(/[^.?!]+(?:[.?!](?!\s|$)[^.?!]*)*[.?!…»]*\s*/g) || [texto]).flatMap(o => {
        if (o.length <= largo) return [o.trim()];
        const partes = [''];
        o.split(/(?<=,)\s/).forEach(p => { (partes[partes.length - 1] + ' ' + p).length > largo ? partes.push(p) : partes[partes.length - 1] += ' ' + p; });
        return partes.map(p => p.trim());
    }).filter(Boolean);
}

// ---- RULETAS DEL GRAN POLLO: una por oponente, con 8 casillas rojas y verdes
let ruletaPNG = '';
function dibujarRuleta() {
    if (ruletaPNG) return ruletaPNG;
    const L = 32, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = L;
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) {
        const dx = i - 15.5, dy = j - 15.5, d = Math.hypot(dx, dy), casilla = Math.floor((Math.atan2(dy, dx) / Math.PI * 180 + 360 + 112.5) % 360 / 45); // la casilla 0 queda arriba
        if (d > 16) continue;
        x.fillStyle = d > 14.4 ? '#14192e' : d > 13 ? '#e6b53c' : d < 3 ? '#ffd24a' : d < 4.2 ? '#14192e' : casilla % 2 ? '#23a55a' : '#d42a4a';
        x.fillRect(i, j, 1, 1);
    }
    return ruletaPNG = c.toDataURL();
}
async function girarRuletas(jugadores) {
    const rojas = jugadores.map(() => Math.random() < .5), caja = document.createElement('div');
    // La vida se cuenta desde ya y lo demás es animación, igual que en las cartas
    jugadores.forEach((j, i) => { if (rojas[i]) j.marcador.b++; });
    gameState.hab.hecha = true;
    caja.id = 'ruletas';
    caja.innerHTML = jugadores.map(() => `<div class="ruleta"><b></b><i class="aguja"></i><img alt="" src="${dibujarRuleta()}"><span></span></div>`).join('');
    jugadores.forEach((j, i) => caja.children[i].firstElementChild.textContent = j.nombre);
    el(gameState.mesa ? 'screen-mesa' : 'screen-game').append(caja);
    try {
        const dura = i => conRitmo(2200) + i * 600;
        jugadores.forEach((j, i) => {
            const casilla = Math.floor(Math.random() * 4) * 2 + (rojas[i] ? 0 : 1), fin = 360 * 5 - casilla * 45;
            caja.children[i].querySelector('img').animate([{ rotate: '0deg' }, { rotate: fin + 'deg' }], { duration: dura(i), easing: 'cubic-bezier(.15,.6,.25,1)', fill: 'forwards' });
        });
        playSFX('rodillo');
        for (const i of jugadores.keys()) {
            await espera(i ? 600 : 2200);
            caja.children[i].classList.add(rojas[i] ? 'roja' : 'verde');
            caja.children[i].lastElementChild.textContent = rojas[i] ? '-1 vida' : 'A salvo';
            playSFX(rojas[i] ? 'explosion' : 'desactivacion');
            updateScoreBoard();
            if (rojas[i]) sacudir(el('vida-' + jugadores[i].id));
        }
        await espera(1500);
    } finally { caja.remove(); }
}

// ====== 4. PROGRESO Y MÚSICA ======
// Lo que ganas aquí (fichas y objetos) vive en userData.historia y solo sirve en este modo.
// Las fichas y objetos de los otros modos también se pueden usar aquí: primero se gastan las de la historia
if (!userData.historia) userData.historia = { nivel: 1, fichas: { amarilla: 0, roja: 0, azul: 0 }, objetos: {} };
const historia = userData.historia; // estrellas = los niveles que ya venciste. nivel = cuántos llevas más 1
if (!historia.vistos) historia.vistos = {}; // niveles en los que ya entraste: ahí se dice "b" en lugar de "a"
// Niveles que cambiaron de lugar: lo que ya habías visto o guardado de cada jefe se acomoda una sola vez
[['orden3y4', 3, 4], ['orden6y7', 6, 7]].forEach(([marca, a, b]) => {
    if (historia[marca]) return;
    const v = historia.vistos;
    [v[a], v[b]] = [v[b], v[a]];
    [a, b].forEach(n => delete userData.guardadas['historia-' + n]);
    historia[marca] = true;
});
// ESTRELLAS: se guarda la mejor marca de cada nivel. Los que ya habías pasado empiezan con 1
if (!historia.estrellas) historia.estrellas = Object.fromEntries(Array.from({ length: historia.nivel - 1 }, (_, i) => [i + 1, 1]));
const vencido = n => !!historia.estrellas[n];
// Jefes derrotados, de 10. El último cuenta al ganarle su segunda fase
const jefesVencidos = (h = historia) => h.estrellas ? Object.keys(h.estrellas).filter(n => n !== '10').length : Math.max(0, Math.min((h.nivel || 1) - 1, 10));
const abierto = n => n === 1 || (JEFES_PARA_ABRIR[n] ? jefesVencidos() >= JEFES_PARA_ABRIR[n] : vencido(1));
const MAX_OBJETOS_3 = 2;
const METAS_ESTRELLA = ['Derrota al rival', 'Termina con tu vida completa o con 1 menos', `Además, usa máximo ${MAX_OBJETOS_3} objetos`];
const estrellasGanadas = () => vidaDe(gameState.pScore) < metaActual().vida - 1 ? 1 : gameState.objetosUsados > MAX_OBJETOS_3 ? 2 : 3;
const estrellasHTML = n => `<span class="estrellas" aria-label="${n} de 3 estrellas">${[1, 2, 3].map(i => `<i class="fa-solid fa-star ${i <= n ? 'si' : ''}"></i>`).join('')}</span>`;

// MÚSICA QUE TÚ PONES en assests/sonido/: nivel_1.mp3 a nivel_10.mp3, tema_final.mp3 (el jefe final)
// y los dos temas de Bird: nivel_3bomba.mp3 y nivel_3pollito.mp3. Si falta un archivo, suena el de "respaldo"
for (let n = 1; n <= 10; n++) agregarMusica('nivel_' + n, () => 'tutorial');
agregarMusica('tema_final', () => 'nivel_10');
['nivel_3bomba', 'nivel_3pollito'].forEach(id => agregarMusica(id, () => { const t = temaPausado; devolverMusica(); return t ? t.id : currentBGM; }));
const musicaNivel = () => { const { musica } = nivelActual(); return musica && hayAudio(musica) ? musica : 'nivel_' + Math.min(gameState.nivel, 10); };
agregarMusica('creditos', () => 'menu');
audio.creditos.loop = false;
// La canción de los créditos se descarga completa: así Adelantar cae justo en su segundo, sin esperar a internet ni cortar el sonido
let cancionCreditos = null, bajandoCreditos = null;
function bajarCreditos() {
    return bajandoCreditos = bajandoCreditos || fetch(audio.creditos.getAttribute('src'))
        .then(r => { if (!r.ok) throw new Error('respuesta ' + r.status); return r.blob(); })
        .then(b => cancionCreditos = URL.createObjectURL(b))
        .catch(e => { bajandoCreditos = null; console.warn('No se pudo descargar creditos: ' + e.message); });
}
// Pausa el tema del nivel, pone otro y después el del nivel sigue donde se quedó
let temaPausado = null;
function prestarMusica(id) {
    if (!hayAudio(id)) return; // no está el archivo: sigue el tema del nivel
    if (!temaPausado) temaPausado = { id: currentBGM, segundo: audio[currentBGM] ? audio[currentBGM].currentTime : 0 };
    playBGM(id);
}
function devolverMusica() {
    if (!temaPausado) return;
    const { id, segundo } = temaPausado;
    temaPausado = null;
    playBGM(id);
    if (audio[id]) audio[id].currentTime = segundo;
}
// El iPhone solo deja sonar después lo que se inició con un toque: se preparan al entrar al nivel
const hayAudio = id => !(audio[id].error || audio[id].networkState === 3);
function prepararTemas(ids) {
    if (!audioUnlocked) return;
    ids.filter(id => id !== currentBGM && hayAudio(id)).forEach(id => {
        const a = audio[id];
        a.muted = true;
        a.play().then(() => { if (currentBGM !== id) { a.pause(); a.currentTime = 0; } a.muted = sinSonido; }).catch(() => { a.muted = sinSonido; });
    });
}

// Kato con su foto; si no está el archivo, el pollito dibujado
const fotoKato = () => `<img src="assests/imagenes/pollito_tutorial.png" alt="Kato" onerror="this.outerHTML=dibujarPixeles(POLLITO_PX, 1, 0, 0, 'viewBox=&quot;0 0 10 10&quot;')">`;
const montonHTML = f => ['amarilla', 'roja', 'azul'].map(c => `<b class="monton"><i class="moneda ${c}"></i>${f[c]}</b>`).join('');

// ====== 5. CAMINO DE NIVELES ======
// ---- ENTRADA: la puerta del casino se abre y deja ver el camino
let relojPuerta = [];
function showStoryMode() {
    playSFX('click');
    ponerHorizontal();
    el('screen-setup').classList.add('hidden');
    mostrarMapa();
    const p = el('puerta-casino');
    p.className = '';
    relojPuerta.forEach(clearTimeout);
    relojPuerta = [
        setTimeout(() => { p.classList.add('abre'); playSFX('palanca'); }, 900),
        setTimeout(() => p.classList.add('entra'), 2100),
        setTimeout(() => p.classList.add('hidden'), 3300)
    ];
}
function volverDeHistoria() {
    el('screen-historia').classList.add('hidden');
    returnToMenu();
}

let nivelElegido = 1;
const pasado = n => vencido(n === 10 ? FASE_2 : n); // el 10 termina al ganar su segunda fase
const porVencer = () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find(n => !pasado(n) && abierto(n)); // el primero abierto que te falta
// Botón de arriba: quita o pone lo que dice cada jefe al empezar su nivel. Se guarda en este aparato
const pintarIniciales = () => el('btn-iniciales').innerHTML = `<i class="fa-solid fa-comment"></i> Diálogos iniciales: <b>${opciones.iniciales ? 'sí' : 'no'}</b>`;
// Para quitarlos primero se pregunta; para volver a ponerlos no
function alternarIniciales() {
    if (!opciones.iniciales) return cambiarIniciales();
    playSFX('click');
    el('iniciales-modal').classList.remove('hidden');
}
function cambiarIniciales() { cambiarOpcion('iniciales', [true, false]); pintarIniciales(); }
function cerrarIniciales(quitar) {
    el('iniciales-modal').classList.add('hidden');
    quitar ? cambiarIniciales() : playSFX('click');
}
// recien = niveles que se acaban de desbloquear: se abre su candado
function mostrarMapa(recien = []) {
    detenerPartida();
    ['screen-game', 'screen-mesa', 'game-over-modal', 'salir-modal', 'tienda-kato', 'aviso-especial', 'puerta-casino'].forEach(id => el(id).classList.add('hidden'));
    el('screen-historia').classList.remove('hidden');
    playBGM('menu');
    nivelElegido = recien[0] || porVencer() || 10;
    pintarIniciales();
    el('kato-mapa').classList.toggle('hidden', !jefesVencidos());
    el('kato-mapa-foto').innerHTML = fotoKato();
    pintarMapa(recien);
    if (recien.length) setTimeout(() => playSFX('premio'), 500);
}
function pintarMapa(recien = []) {
    el('monton-mapa').innerHTML = montonHTML(historia.fichas);
    const caja = el('camino'), W = caja.clientWidth, H = caja.clientHeight;
    if (!W) return;
    // El camino va y viene: 5 niveles por fila en pantallas anchas y 4 en angostas
    const porFila = W / H > 1.9 ? 5 : 4, filas = Math.ceil(10 / porFila);
    const punto = n => {
        const fila = Math.floor((n - 1) / porFila), col = (n - 1) % porFila;
        return [((fila % 2 ? porFila - 1 - col : col) + .5) / porFila * W, ((fila + .5) / filas + (col % 2 ? .05 : -.05)) * H];
    };
    const p = Array.from({ length: 10 }, (_, i) => punto(i + 1));
    const tramo = i => { // del nivel i al siguiente
        const [x, y] = p[i];
        const [a, b] = p[i - 1];
        if (Math.abs(b - y) < H / filas / 2) return `L${x} ${y}`;
        const fuera = x > W / 2 ? W / porFila * .42 : -W / porFila * .42; // la vuelta de una fila a la otra
        return `C${a + fuera} ${b} ${x + fuera} ${y} ${x} ${y}`;
    };
    const camino = `M${p[0].join(' ')}` + p.slice(1).map((_, i) => tramo(i + 1)).join('');
    const hecho = p.slice(1).map((_, i) => pasado(i + 1) ? `M${p[i].join(' ')}${tramo(i + 1)}` : '').join(''); // se pinta lo que sale de cada jefe vencido
    const actual = porVencer();
    caja.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><path class="orilla" d="${camino}"/><path class="tapete" d="${camino}"/><path class="puntos" d="${camino}"/>${hecho ? `<path class="puntos hecho" d="${hecho}"/>` : ''}</svg>` +
        p.map(([x, y], i) => {
            const n = i + 1, ya = pasado(n), cerrado = !ya && !abierto(n);
            return `<button class="nodo ${cerrado ? 'cerrado' : ya ? 'pasado' : n === actual ? 'actual' : ''} ${n === nivelElegido ? 'elegido' : ''} ${recien.includes(n) ? 'recien' : ''}" style="left:${x}px;top:${y}px" onclick="elegirNivel(${n})" aria-label="Nivel ${n}${cerrado ? ', bloqueado' : ''}">
                <span>${n}</span>${cerrado ? '<i class="fa-solid fa-lock"></i>' : ya ? estrellasHTML(historia.estrellas[n] || 1) : ''}${n === 10 ? '<i class="fa-solid fa-crown corona"></i>' : ''}</button>`;
        }).join('');
    const { rival } = NIVELES[nivelElegido - 1], cerrado = estaCerrado(nivelElegido);
    // Si en el 10 guardaste ya en la segunda fase, se continúa desde ahí
    const entra = faseDeEntrada(nivelElegido);
    el('nivel-info').innerHTML = `<div><b>Nivel ${nivelElegido}</b><span>${cerrado ? porQueCerrado(nivelElegido) : `${rival.name}<small>${rival.oficio}</small>`}</span></div>` +
        (cerrado ? '' : metasHTML(nivelElegido) +
            `<button class="boton oro" onclick="entrarNivel(${entra})">${hayGuardada('historia-' + entra) ? 'Continuar partida' : 'Jugar'}</button>`);
}
new ResizeObserver(() => { if (!el('screen-historia').classList.contains('hidden')) pintarMapa(); }).observe(el('camino'));
function elegirNivel(n) {
    playSFX('click');
    nivelElegido = n;
    pintarMapa();
    verNivel(n);
}
const estaCerrado = n => !pasado(n) && !abierto(n);
const faseDeEntrada = n => n === 10 && hayGuardada('historia-' + FASE_2) ? FASE_2 : n;
const porQueCerrado = n => JEFES_PARA_ABRIR[n] ? `Bloqueado: derrota a ${JEFES_PARA_ABRIR[n]} jefes<small>Llevas ${jefesVencidos()}</small>` : `Bloqueado: derrota primero a ${NIVELES[0].rival.name}`;
const metasHTML = n => `<ul class="metas">${METAS_ESTRELLA.map((m, i) => `<li class="${i < (historia.estrellas[n] || 0) ? 'si' : ''}"><i class="fa-solid fa-star"></i>${m}</li>`).join('')}</ul>`;
// VENTANA DEL NIVEL: sale al tocar su ficha, con el jefe, lo que se necesita para ganar y el botón Jugar
function verNivel(n) {
    const { rival, vida, vidaJefe, meta } = NIVELES[n - 1], suya = vidaJefe || vida, cerrado = estaCerrado(n), entra = faseDeEntrada(n);
    el('nivel-titulo').textContent = 'Nivel ' + n;
    ponerFotoRival(rival, el('nivel-foto'));
    el('nivel-foto').classList.toggle('cerrado', cerrado);
    el('nivel-datos').innerHTML = `<b>${rival.name}</b><small>${rival.oficio}</small>` + (cerrado ? `<p class="nivel-bloqueo"><i class="fa-solid fa-lock"></i> ${porQueCerrado(n)}</p>`
        : `<p>Junta <em>${meta || metaDe(suya)} fichas</em> o quítale sus <em>${suya} vidas</em></p>${metasHTML(n)}`);
    el('nivel-jugar').classList.toggle('hidden', cerrado);
    el('nivel-jugar').textContent = hayGuardada('historia-' + entra) ? 'Continuar partida' : 'Jugar';
    el('nivel-jugar').onclick = () => { cerrarNivel(); entrarNivel(entra); };
    el('nivel-modal').classList.remove('hidden');
}
function cerrarNivel() { el('nivel-modal').classList.add('hidden'); }
// Si todavía no vences al jefe anterior, primero sale una advertencia. No impide entrar
function entrarNivel(n) {
    if (n === 1 || n > 10 || pasado(n) || vencido(n - 1) || hayGuardada('historia-' + n)) return iniciarNivel(n);
    playSFX('click');
    el('adv-texto').textContent = `Todavía no derrotas a ${NIVELES[n - 2].rival.name}, el jefe del nivel ${n - 1}. Sería mejor vencerlo antes de enfrentar a ${NIVELES[n - 1].rival.name}.`;
    el('adv-anterior').textContent = `Ir al nivel ${n - 1}`;
    el('adv-anterior').onclick = () => { cerrarAdvertencia(); elegirNivel(n - 1); };
    el('adv-jugar').onclick = () => { cerrarAdvertencia(); iniciarNivel(n); };
    el('advertencia-modal').classList.remove('hidden');
}
function cerrarAdvertencia() { el('advertencia-modal').classList.add('hidden'); }


// ====== 6. LA PARTIDA ======
function iniciarNivel(n) {
    playSFX('click');
    Object.assign(gameState, { nivel: n, mode: 'historia', cuatro: false, torneo: null });
    el('screen-historia').classList.add('hidden');
    const g = tomarGuardada('historia', false);
    if (g && !g.hab) { g.yo.c = g.el.c = 0; g.hab = {}; } // guardada antes de que las fichas contaran para ganar
    if (g) showToast('<i class="fa-solid fa-play"></i> Partida reanudada');
    Object.assign(gameState, { hab: g ? g.hab : {}, dicho: g ? g.dicho : [], turno: g ? g.turno : 0, objetosUsados: g ? g.objetosUsados : 0 });
    if (nivelActual().habilidades[0] === 'inspiracion') prepararTemas(['nivel_3bomba', 'nivel_3pollito']);
    if (n >= 10) { prepararTemas(['tema_final', 'creditos']); bajarCreditos(); }
    nivelActual().mesa && !(g && !g.mesa) ? iniciarMesa('historia', g) : initTableGame('historia', false, null, g);
}
// Lo que cambia de la pantalla en este modo. partida.js la llama al preparar cualquier partida
function vestirHistoria() {
    const si = enHistoria(), nivel = si && nivelActual();
    ['screen-game', 'screen-mesa'].forEach(id => el(id).classList.toggle('en-historia', si));
    el('screen-game').classList.toggle('jefe-inmune', !!(si && nivel.inmune));
    document.documentElement.classList.toggle('en-gris', !!(si && nivel.gris));
    if (si) {
        const oficio = `${nivel.rival.name}<small class="oficio">${nivel.rival.oficio}</small>`;
        if (gameState.mesa) {
            el('asiento-m2').querySelector('.nombre-asiento').innerHTML = oficio;
            el('asiento-m2').querySelector('.ficha-asiento').append(el('habilidad'));
        } else el('rival-display-name').innerHTML = oficio;
        ['globo-m2', 'globo-rival'].forEach(id => { if (el(id)) el(id).onclick = () => pasarGlobo && pasarGlobo(); });
    }
    pintarHabilidad();
    barrasMesa();
}
// Al salir o empezar otra partida: vuelve la luz, el color y la música, y se quitan las ventanas de aquí
function quitarEfectos() {
    document.body.classList.remove('a-oscuras');
    document.documentElement.classList.remove('en-gris');
    temaPausado = pasarGlobo = null;
    el('ficha-rival').prepend(el('habilidad'));
    ['habilidad', 'habilidad-modal'].forEach(id => el(id).classList.add('hidden'));
    ['ruletas', 'creditos', 'btn-niveles-final'].forEach(id => { if (el(id)) el(id).remove(); });
}
// Los rivales de la Mesa del nivel 8, en el orden de los asientos: derecha, arriba e izquierda
const rivalesMesa = () => {
    const { rival, guardias: g, cred, conf } = nivelActual();
    const guardia = n => ({ ...g, meta: metaDe(g.vida), name: `${g.name} ${n}` });
    return [guardia(1), { ...rival, cred, conf }, guardia(2)];
};
// Cómo son las barras de este jefe
function barrasHistoria() {
    const n = nivelActual(), par = gameState.ronda % 2 === 0;
    return { max: n.max, piso: n.piso === undefined ? 1 : n.piso, tope: n.max, fijas: n.fijas, salta: n.salta,
        visible: { siempre: true, nunca: false, pares: par, despues: gameState.ronda > 1 }[n.barras] };
}
function barrasMesa() {
    if (!gameState.mesa) return;
    el('screen-mesa').classList.toggle('sin-barras', !reglasRasgos().visible);
    gameState.mesa.forEach((j, i) => { if (i) pintarRasgosMesa(j); });
}
const objetivoHistoria = () => {
    const { fichas } = metaActual();
    return `<b>Nivel ${Math.min(gameState.nivel, 10)}</b> · Junta ${fichas} fichas o quítale todas sus vidas`;
};
const vidaDe = s => metaActual().vida + s.extra - s.b;

// El jefe dice cada parte por unos segundos. Al tocar el globo pasa a la siguiente
let pasarGlobo = null;
async function hablar(partes) {
    const [suyo, mio] = gameState.mesa ? ['m2', 'm0'] : ['rival', 'jugador'], id = partida;
    ocultarObjetos();
    decir(mio, null);
    for (const parte of partes) {
        const [texto, foco] = [].concat(parte), boton = foco && el(foco), dice = texto.replaceAll('{jugador}', userData.name || 'Pollito');
        decir(suyo, dice);
        if (boton) { boton.classList.remove('hidden'); boton.classList.add('foco-historia'); }
        try { await Promise.race([espera(Math.max(SEGUNDOS_GLOBO, dice.length / 17) * 1000 * VELOCIDAD_DIALOGO[opciones.dialogos], true), new Promise(ok => pasarGlobo = ok)]); }
        finally { if (id === partida) pasarGlobo = null; if (boton) boton.classList.remove('foco-historia'); }
        if (id !== partida) throw new Cancelada(); // ya saliste de esta partida
    }
    decir(suyo, null);
    ocultarObjetos();
}
// Lo que dice al entrar: "a" la primera vez y "b" las demás. Las habilidades que duran toda la partida se activan aquí
async function presentar() {
    const n = gameState.nivel, { dialogos } = nivelActual(), h = habilidadActual(), g = gameState.reanuda;
    await espera(700);
    if (g && !(g.ronda === 1 && g.fase === 'antes')) return;
    if (opciones.iniciales) { // sin ellos, la presentación del jefe queda pendiente para cuando los vuelvas a poner
        await hablar(historia.vistos[n] ? dialogos.b : dialogos.a);
        historia.vistos[n] = true;
        saveData();
    }
    if (!h.siempre) return;
    gameState.hab = { ronda: 1, activa: true };
    await activar(h.aviso);
}
// Antes de barajar: se decide si toca la habilidad y se hace lo que va al inicio de la ronda
async function antesDeRonda(ronda) {
    const g = gameState.reanuda, sigue = !!g && g.fase === 'ronda'; // sigue = reanudas a media ronda
    gameState.fase = 'antes';
    if (!sigue) {
        gameState.mesa ? limpiarTapete() : clearTableSlots();
        if (gameState.hab.ronda !== ronda) gameState.hab = { ronda, activa: !!habilidadActual().siempre || habilidadActual().toca(ronda) };
    } else if (gameState.hab.carta0) { // El inge: la ronda vuelve a empezar con tu carta y su barra como estaban
        g.cartas[0] = gameState.hab.carta0;
        gameState.rasgos.cred = gameState.hab.cred0;
    }
    pintarHabilidad();
    gameState.mesa ? barrasMesa() : pintarRasgos();
    await habilidad('alEmpezar', sigue);
}
async function bucleHistoria() {
    const yo = gameState.pScore, rival = gameState.rScore;
    await presentar();
    for (let ronda = gameState.ronda; ; ronda++) {
        gameState.ronda = ronda;
        if (!rondaYaContada()) {
            await antesDeRonda(ronda);
            if (vidaDe(yo) <= 0) return terminarNivel(false); // la ruleta del gran pollo te quitó la última
            await jugarRonda(ronda);
        }
        saveData();
        const gano = await quienGano(yo, rival);
        if (gano !== null) return terminarNivel(gano);
        await comentar();
    }
}
// Nivel 8: el mismo ciclo, con 4 jugadores. Ganas si el jefe se queda sin vida o si juntas las fichas antes que todos
async function bucleMesaHistoria() {
    const [yo, , jefe] = gameState.mesa;
    const guardias = () => vivosMesa().filter(j => j !== yo && j !== jefe);
    // Si el jefe se queda sin vida antes que sus guardias, le quita la suya a uno al azar y ese guardia sale
    const salvarse = async () => {
        const quedan = guardias().filter(j => vidaMesa(j) > 0), { vida, fichas } = metaActual();
        if (vidaMesa(jefe) > 0 || vidaMesa(yo) <= 0 || yo.marcador.c >= fichas || !quedan.length) return;
        await hablar(nivelActual().dialogos.salvarse);
        const g = quedan[Math.floor(Math.random() * quedan.length)];
        jefe.marcador.b = vida + jefe.marcador.extra - vidaMesa(g);
        g.marcador.b = vida + g.marcador.extra;
        playSFX('corazon');
        updateScoreBoard();
        [jefe, g].forEach(j => sacudir(el('vida-' + j.id)));
        setPanel(`<b>${jefe.nombre}</b> tomó la vida de <b>${g.nombre}</b>`, '');
        await espera(2200);
    };
    const revisar = async () => {
        await salvarse();
        const gano = await quienGano(yo.marcador, jefe.marcador, vivosMesa().filter(j => j !== yo && j !== jefe && vidaMesa(j) > 0));
        const salen = vivosMesa().filter(j => vidaMesa(j) <= 0);
        if (gano !== null || !salen.length) return gano;
        setPanel(salen.map(j => `<b>${j.nombre}</b> sale de la mesa`).join('<br>'), '');
        salen.forEach(j => el('asiento-' + j.id).classList.add('fuera'));
        await espera(2200);
        salen.forEach(j => { j.vivo = false; el('asiento-' + j.id).classList.add('vacio'); });
        return null;
    };
    await presentar();
    for (let ronda = gameState.ronda; ; ronda++) {
        gameState.ronda = ronda;
        if (!rondaYaContada()) {
            await antesDeRonda(ronda);
            const porRuleta = await revisar();
            if (porRuleta !== null) return terminarNivel(porRuleta);
            if (!guardias().length) return pasarADuelo(ronda);
            await jugarRondaMesa();
        }
        saveData();
        const gano = await revisar();
        if (gano !== null) return terminarNivel(gano);
        await comentar();
        if (!guardias().length) return pasarADuelo(ronda + 1);
    }
}
// Ya no quedan guardias: la partida sigue en la pantalla normal, con las mismas vidas, fichas, barras y habilidades
async function pasarADuelo(ronda) {
    const [yo, , jefe] = gameState.mesa, { dicho, turno, objetosUsados, vistas } = gameState;
    await mostrarCartel('¡Solo quedan dos!', jefe.nombre);
    initTableGame('historia', true, null, {
        mode: 'historia', ronda, fase: 'antes', final: null, vistas: [...vistas], usados: {}, cartas: null, dicho, turno, objetosUsados,
        yo: yo.marcador, el: jefe.marcador, rasgos: jefe.rasgos
    });
}
// true = ganaste, false = perdiste, null = sigue. otros = los guardias de la Mesa, que tienen su propia meta
async function quienGano(yo, rival, otros = []) {
    if (await rellenarVidas([yo, rival])) return null;
    const sigoYo = vidaDe(yo) > 0, sigueEl = vidaDe(rival) > 0, { fichas } = metaActual();
    if (sigoYo !== sigueEl) return sigoYo;
    // Cuánto lleva cada quien respecto a su meta: 0 = justo llegó
    const mio = yo.c - fichas, mejor = Math.max(rival.c - fichas, ...otros.map(j => j.marcador.c - j.rival.meta));
    if (Math.max(mio, mejor) < 0) return null;
    if (mio !== mejor) return mio > mejor;
    setPanel('¡Empate en fichas! Se define en la siguiente ronda.', '');
    await espera(2200);
    return null;
}
// Lo que dice según lo que pasó en la ronda. Si pasan dos cosas a la vez, va alternando sus frases
async function comentar() {
    const { usados = {}, puntos, golpe } = gameState.round, d = nivelActual().dialogos, dicho = gameState.dicho;
    const [mios = 0, suyos = 0] = gameState.mesa ? [puntos.m0, puntos.m2] : [puntos[0], golpe || puntos[1]];
    let pasaron;
    if (d.leExploto) { // Kato conserva los suyos
        if (Object.keys(usados).length) await hablar(d.usasteObjeto);
        // Lo que dice al quedar a 1 vida va una sola vez por partida
        const apuro = vidaDe(gameState.pScore) === 1 && !dicho.includes('porGanar') ? 'porGanar' : vidaDe(gameState.rScore) === 1 && !dicho.includes('porPerder') ? 'porPerder' : null;
        if (apuro) dicho.push(apuro);
        pasaron = apuro ? [apuro] : mios < 0 && suyos < 0 ? ['ambosBomba'] : mios > 0 && suyos > 0 ? ['ambosPollito'] : !mios && !suyos ? ['desactivadas']
            : [suyos < 0 && 'leExploto', mios < 0 && 'meExploto', mios > 0 && 'miPollito', suyos > 0 && 'suPollito'];
    } else pasaron = [suyos <= -2 && d.g ? 'g' : suyos < 0 && 'c', suyos >= 2 && d.h ? 'h' : suyos > 0 && 'd', mios >= 2 && 'e', mios <= -2 && 'f'];
    pasaron = pasaron.filter(p => d[p]);
    if (pasaron.length) await hablar(d[pasaron[pasaron.length > 1 ? gameState.turno++ % pasaron.length : 0]]);
}

// ====== 7. FIN DEL NIVEL Y CRÉDITOS ======
async function terminarNivel(gano) {
    const n = gameState.nivel, { dialogos } = nivelActual();
    gameState.mesa ? limpiarTapete() : clearTableSlots();
    setPanel('', '');
    await hablar(gano ? dialogos.j : dialogos.k);
    if (!gano || n < 10) return finNivel(gano);
    registrarNivel(true);
    n === FASE_2 ? mostrarCreditos() : iniciarNivel(FASE_2);
}
// Guarda el resultado. Devuelve cuántas estrellas ganaste y qué niveles se desbloquearon
function registrarNivel(gano) {
    const n = gameState.nivel, estrellas = gano ? estrellasGanadas() : 0, cerrados = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter(k => !abierto(k));
    if (gano) historia.estrellas[n] = Math.max(estrellas, historia.estrellas[n] || 0);
    historia.nivel = Object.keys(historia.estrellas).length + 1;
    const nuevo = cerrados.filter(abierto); // los niveles que se acaban de desbloquear
    userData.extra[gano ? 'ganadas' : 'perdidas']++;
    updateGlobalPoints();
    saveData();
    checkAchievements();
    return { estrellas, nuevo };
}
function finNivel(gano) {
    const n = gameState.nivel, mod = el('game-over-modal'), otra = el('btn-play-again'), salir = el('btn-menu-final');
    const { estrellas, nuevo } = registrarNivel(gano), sigue = gano && abierto(n + 1), faltan = JEFES_PARA_ABRIR[n + 1] - jefesVencidos(); // el 9 y el 10 pueden seguir bloqueados
    el('game-over-title').innerText = gano ? '¡VICTORIA!' : '¡DERROTA!';
    el('game-over-title').className = `text-2xl font-pixel ${gano ? 'text-emerald-400' : 'text-rose-500'}`;
    el('game-over-msg').innerText = gano ? `Superaste el nivel ${n}.` + (nuevo.length ? nuevo.length > 1 ? ` ¡Se desbloquearon los niveles ${nuevo[0]} al ${nuevo.at(-1)}!` : ` ¡Se desbloqueó el nivel ${nuevo[0]}!` : sigue ? '' : ` Para el nivel ${n + 1} ${faltan === 1 ? 'te falta 1 jefe' : `te faltan ${faltan} jefes`} por derrotar.`) : vidaDe(gameState.pScore) <= 0 ? 'Te quedaste sin vidas.' : 'Juntaron las fichas antes que tú.';
    el('game-over-rewards').innerHTML = (gano ? estrellasHTML(estrellas) + `<p>${estrellas < 3 ? 'Para la siguiente estrella: ' + METAS_ESTRELLA[estrellas].replace('Además, u', 'u').replace('Termina', 'termina') + '.' : '¡Nivel perfecto!'}</p>` : '') + 'Tu montón: ' + montonHTML(historia.fichas);
    el('salir-modal').classList.add('hidden');
    otra.innerText = !gano ? 'Jugar de nuevo' : sigue ? 'Siguiente nivel' : 'Menú de niveles';
    otra.onclick = () => { playSFX('click'); mod.classList.add('hidden'); gano && !sigue ? mostrarMapa(nuevo) : iniciarNivel(gano ? n + 1 : n); };
    // Si ganaste sin las 3 estrellas, puedes repetir el nivel de una vez
    salir.innerText = gano ? 'Repetir nivel' : 'Niveles';
    salir.onclick = () => { playSFX('click'); mod.classList.add('hidden'); gano ? iniciarNivel(n) : mostrarMapa(); };
    salir.classList.toggle('hidden', estrellas === 3);
    if (sigue) { // para salir al camino de niveles sin seguir jugando
        const mapa = salir.cloneNode();
        mapa.id = 'btn-niveles-final';
        mapa.innerText = 'Menú de niveles';
        mapa.classList.remove('hidden');
        mapa.onclick = () => { playSFX('click'); mod.classList.add('hidden'); mostrarMapa(nuevo); };
        salir.after(mapa);
    }
    playSFX(gano ? 'victoria' : 'derrota');
    mod.classList.remove('hidden');
}
// ---- FINAL: explosión, fondo negro y créditos al ritmo de creditos.mp3
const colorExplosion = ['#ffffff', '#fff6b0', '#ffd21f', '#ff9d1f', '#e0441f', '#5a1a1a', '#05060f'];
// La explosión nace en la foto del jefe, llena la pantalla y se apaga hasta quedar en negro
function explotarPantalla(caja) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), L = 96, foto = el('foto-rival').getBoundingClientRect();
    c.width = L;
    c.height = Math.max(24, Math.round(L * innerHeight / innerWidth));
    const cx = foto.width ? (foto.left + foto.width / 2) / innerWidth * L : L / 2, cy = foto.width ? (foto.top + foto.height / 2) / innerHeight * c.height : c.height / 2;
    const ruido = Array.from({ length: L * c.height }, () => Math.random()), alcance = Math.hypot(L, c.height);
    caja.append(c);
    playSFX('nuclear');
    playSFX('explosion');
    return new Promise(listo => {
        const inicio = performance.now();
        const cuadro = ahora => {
            if (!caja.isConnected) return;
            const t = Math.min(1, (ahora - inicio) / 2200), radio = t * 1.9 * alcance;
            x.clearRect(0, 0, L, c.height);
            for (let j = 0; j < c.height; j++) for (let i = 0; i < L; i++) {
                const d = radio - Math.hypot(i - cx, j - cy) - ruido[j * L + i] * 9; // cuánto hace que la onda pasó por aquí
                if (d < 0) continue;
                x.fillStyle = colorExplosion[Math.min(colorExplosion.length - 1, Math.floor(d / alcance * 9))];
                x.fillRect(i, j, 1, 1);
            }
            if (t < 1) return requestAnimationFrame(cuadro);
            caja.classList.add('negro');
            c.remove();
            listo();
        };
        requestAnimationFrame(cuadro);
    });
}
// Desde Opciones, cuando ya venciste al último jefe
function verCreditos() {
    alternarAjustes();
    prepararTemas(['creditos']);
    mostrarCreditos();
}
async function mostrarCreditos() {
    detenerPartida();
    const { titulo, palabras, final, texto, personajes, gracias, fin } = CREDITOS, a = audio.creditos, caja = document.createElement('div');
    const mezclar = l => l.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    caja.id = 'creditos';
    document.body.append(caja);
    callarMusica();
    bajarCreditos();
    await explotarPantalla(caja);
    await new Promise(ok => setTimeout(ok, 900));
    if (!caja.isConnected) return;
    if (cancionCreditos && a.src !== cancionCreditos) a.src = cancionCreditos;

    // Palabras del inicio y frase final
    const bloque = (clase, textos) => {
        const d = document.createElement('div');
        d.className = 'texto-creditos ' + clase;
        textos.forEach(t => { const p = document.createElement(clase === 'palabras' ? 'p' : 'h2'); p.textContent = t; d.append(p); });
        caja.append(d);
        return d;
    };
    // Pasan de un lado a otro: primero los de Fácil, luego Medio, Difícil y la Historia; dentro de cada grupo, al azar.
    // Van en 3 carriles y cada carril tiene su sentido, así no se enciman
    const todos = [RIVALES_POR_MODO.facil, RIVALES_POR_MODO.normal, RIVALES_POR_MODO.dificil, NIVELES.map(n => n.rival)].flatMap(mezclar);
    const cruza = 9, cada = (gracias - personajes - cruza - 1) / (todos.length - 1);
    const pasan = todos.map((r, i) => {
        const d = document.createElement('div');
        d.className = 'personaje carril' + i % 3;
        d.innerHTML = '<div class="foto"></div><b></b>';
        ponerFotoRival(r, d.firstElementChild);
        d.lastElementChild.textContent = r.name;
        caja.append(d);
        return { d, entra: personajes + i * cada, alReves: i % 3 === 1 };
    });
    const inicio = bloque('inicio', [titulo]), dichas = bloque('palabras', palabras), cierre = bloque('cierre', [final]), saltar = document.createElement('button');
    saltar.className = 'boton-cab';
    saltar.textContent = 'Adelantar';
    caja.append(saltar);

    // La canción manda: todo se dibuja según el segundo en que va. Si no puede sonar, se usa un reloj
    let reloj = null, minimo = 0, saltando = false;
    const empezo = performance.now(), usarReloj = t => { reloj = { t, desde: performance.now() }; };
    playBGM('creditos');
    if (!audioUnlocked || (!cancionCreditos && !hayAudio('creditos'))) usarReloj(0); // recién puesta, la descargada todavía no dice que está lista
    const segundo = () => {
        if (!reloj && currentBGM !== 'creditos') usarReloj(minimo); // no está el archivo
        if (!reloj && !saltando && !a.currentTime && performance.now() - empezo > 6000) { a.pause(); usarReloj(minimo); }
        if (!reloj && !saltando && a.ended && a.currentTime < gracias) usarReloj(a.currentTime); // la canción es más corta
        return reloj ? reloj.t + (performance.now() - reloj.desde) / 1000 : Math.max(minimo, a.currentTime);
    };
    // Adelantar: la misma canción salta a "gracias" y sigue sonando desde ahí. La frase final espera al audio, así van juntas
    const usarDescargada = () => {
        a.src = cancionCreditos;
        a.addEventListener('loadedmetadata', () => { a.currentTime = gracias; }, { once: true });
        a.play().catch(e => console.warn('No se pudo adelantar creditos: ' + e.message));
    };
    const pausa = ms => new Promise(ok => setTimeout(ok, ms));
    const llego = () => a.currentTime >= gracias - .5 && !a.seeking && !a.paused && a.readyState > 2;
    saltar.onclick = async () => {
        playSFX('click');
        minimo = gracias;
        if (reloj) return usarReloj(gracias);
        saltando = true;
        // Esto va dentro del toque: es lo que pide el celular para dejar sonar
        if (cancionCreditos && a.src !== cancionCreditos) usarDescargada();
        else { a.currentTime = gracias; a.play().catch(() => {}); }
        for (let i = 0; i < 6 && !llego(); i++) await pausa(250);
        if (!llego() && a.src !== cancionCreditos) { // el servidor no dejó adelantar o internet va lento: se usa la descargada
            await Promise.race([bajarCreditos(), pausa(15000)]);
            if (caja.isConnected && cancionCreditos && !llego()) usarDescargada();
        }
        for (let i = 0; i < 12 && !llego(); i++) await pausa(250);
        saltando = false;
        if (caja.isConnected && !llego() && !a.ended) { callarMusica(); usarReloj(gracias); } // sin audio, la frase sale de todos modos
    };
    const aparece = (t, desde, hasta) => Math.max(0, Math.min(1, (t - desde) / 1.2, (hasta - t) / 1.2));
    const cuadro = () => {
        if (!caja.isConnected) return;
        const t = segundo(), ancho = caja.clientWidth;
        if (t >= fin || (!reloj && a.ended)) return returnToMenu();
        inicio.style.opacity = aparece(t, .3, palabras.length ? texto : personajes);
        dichas.style.opacity = aparece(t, texto, personajes);
        cierre.style.opacity = aparece(t, gracias, fin);
        saltar.classList.toggle('hidden', t < personajes || t >= gracias);
        pasan.forEach(({ d, entra, alReves }) => {
            const p = (t - entra) / cruza, dentro = p > 0 && p < 1;
            d.style.visibility = dentro ? 'visible' : 'hidden';
            if (!dentro) return;
            const lado = d.offsetWidth, px = -lado + (ancho + lado) * (alReves ? 1 - p : p);
            d.style.transform = `translate(${Math.round(px)}px, ${Math.abs(Math.sin(t * 5 + entra)) * -8}px)`;
        });
        requestAnimationFrame(cuadro);
    };
    cuadro();
}

// ---- PLACA DEL MENÚ: quien terminó la Historia es el dueño del casino
let emblemaPNG = '';
function dibujarEmblema() {
    if (emblemaPNG) return emblemaPNG;
    const L = 36, c = document.createElement('canvas'), x = c.getContext('2d'), punto = (i, j, color) => { x.fillStyle = color; x.fillRect(i, j, 1, 1); };
    c.width = L;
    c.height = L + 5;
    for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { // ficha de casino
        const dx = i - 17.5, dy = j - 17.5, d = Math.hypot(dx, dy), gajo = Math.floor((Math.atan2(dy, dx) / Math.PI * 180 + 382.5) % 360 / 45);
        if (d > 18) continue;
        punto(i, j + 5, d > 16.6 ? '#14192e' : d > 15.4 ? '#ffd24a' : d > 11.4 ? (gajo % 2 ? '#f4f0e0' : '#c8203c') : d > 10.2 ? '#ffd24a' : '#17603f');
    }
    const tono = { 1: '#ffd93b', 2: '#14192e', 3: '#ff8a1f', 4: '#f2b01e' };
    POLLITO_PX.forEach((fila, j) => [...fila].forEach((v, i) => { if (v !== '0') { x.fillStyle = tono[v]; x.fillRect(9 + i * 1.8, 14 + j * 1.8, 2, 2); } }));
    ['1000110001', '1101111011', '1111111111', '1211221121', '1111111111'].forEach((fila, j) => [...fila].forEach((v, i) => { if (v !== '0') { x.fillStyle = v === '2' ? '#e0284a' : '#ffd24a'; x.fillRect(8 + i * 2, j * 2, 2, 2); } }));
    return emblemaPNG = c.toDataURL();
}
function pintarPlaca() {
    const gano = vencido(FASE_2);
    let placa = el('placa-dueno');
    el('screen-setup').classList.toggle('con-placa', gano);
    if (!gano) { if (placa) placa.remove(); return; }
    if (!placa) {
        placa = document.createElement('div');
        placa.id = 'placa-dueno';
        placa.innerHTML = `<img alt="" src="${dibujarEmblema()}"><p></p>`;
        el('screen-setup').querySelector('.menu-cab').after(placa);
    }
    placa.lastElementChild.textContent = `${userData.name || 'Pollito'} es dueño del casino`;
}

// ====== 8. TIENDA DE KATO ======
// Lo que dice Kato en su tienda. La primera vez se presenta; después saluda y va alternando las frases.
// Cada renglón es una frase y cada texto entre comillas es un globo distinto
const KATO_TIENDA = {
    primera: ['Hola, ¿qué tal? En efecto, soy el encargado de la tienda.', '¡Bienvenido! Aquí puedes intercambiar tus fichas por objetos que te servirán en el juego.',
        'Por ser la primera vez que entras, obtén un objeto gratis. ¡Elige bien!', 'Cuando las cosas se compliquen, puedes venir a canjear tus fichas.'],
    saludo: ['Bienvenido a la tienda.'],
    frases: [
        ['Me tengo que ganar la vida de alguna manera.'],
        ['Cuando las cosas se compliquen, los objetos te pueden ayudar.'],
        ['¿Tienes un corazón de pollo como yo?', 'Entonces compra una vida extra.', 'Finaliza maximizando tus fichas o la explosión con puntos dobles.'],
        ['La lupa es la mejor herramienta.', 'Úsala sabiamente.'],
        ['¿Cansado de que te regresen bombas?', 'Usa el escudo.'],
        ['¿Le echaste el ojo a una carta y la quieres de vuelta?', 'Usa el imán.', '¿Cómo funciona un imán con un pollito?', '¡El marketing hace milagros!'],
        ['Ablanda el corazón del rival con un regalo.', 'Claro, antes de apuñalarlo por la espalda.'],
        ['¿Cansado de mentiras y promesas falsas?', 'El contrato te ayudará.']
    ]
};

// Habla por partes y luego sigue con la frase que toca, mientras la tienda esté abierta. Al tocar el globo pasa a lo siguiente.
// historia.frase recuerda en cuál se quedó, para no repetir siempre las mismas
let relojKato = 0;
function katoDice(partes, i = 0) {
    clearTimeout(relojKato);
    const globo = el('tienda-kato-globo'), quedan = i < partes.length - 1;
    const siguiente = () => {
        if (el('tienda-kato').classList.contains('hidden')) return; // ya se cerró
        if (quedan) return katoDice(partes, i + 1);
        const n = (historia.frase || 0) % KATO_TIENDA.frases.length;
        historia.frase = n + 1;
        katoDice(KATO_TIENDA.frases[n]);
    };
    globo.textContent = partes[i] + (quedan ? ' ▼' : '');
    globo.onclick = siguiente;
    // Tiempo para leer; al terminar una frase espera un poco más
    relojKato = setTimeout(siguiente, (Math.max(SEGUNDOS_GLOBO, partes[i].length / 15) + (quedan ? 0 : 1.5)) * 1000 * VELOCIDAD_DIALOGO[opciones.dialogos]);
}
function abrirTiendaKato() {
    const jugando = ['screen-game', 'screen-mesa'].some(id => !el(id).classList.contains('hidden'));
    if (jugando && (!pendiente || usandoObjeto)) return;
    el('objetos-modal').classList.add('hidden');
    playSFX('click');
    if (jugando && nivelActual().habilidades[0] === 'servicio' && !gameState.hab.encendida) { gameState.hab.encendida = true; pintarHabilidad(); playSFX('habilidad'); }
    el('tienda-kato-foto').innerHTML = fotoKato();
    const primera = !historia.conoceTienda && !historia.cortesia;
    historia.conoceTienda = true;
    saveData();
    checkAchievements();
    katoDice(primera ? KATO_TIENDA.primera : KATO_TIENDA.saludo);
    el('tienda-kato-aviso').textContent = '';
    pintarTiendaKato();
    el('tienda-kato').classList.remove('hidden');
    musicaDeTienda(true);
}
function cerrarTiendaKato() { playSFX('click'); clearTimeout(relojKato); saveData(); el('tienda-kato').classList.add('hidden'); musicaDeTienda(false); }
const juntas = c => historia.fichas[c] + userData.fichas[c];
function pintarTiendaKato() {
    el('tienda-kato-fichas').innerHTML = `<p><span>Historia</span>${montonHTML(historia.fichas)}</p><p><span>Otros modos</span>${montonHTML(userData.fichas)}</p>`;
    const tarjeta = (dibujo, nombre, desc, pie) => `<div class="articulo"><div class="articulo-dibujo">${dibujo}</div>${nombre ? `<b>${nombre}</b>` : ''}${desc ? `<small>${desc}</small>` : ''}${pie}</div>`;
    // Cortesía: un solo objeto gratis, de los que cuestan hasta 1 ficha azul
    const cortesia = historia.cortesia ? '' : '<h3 class="cortesia"><i class="fa-solid fa-gift"></i> Cortesía de Kato: elige un objeto gratis</h3><div>' + OBJETOS.filter(esDeCortesia).map(o => tarjeta(`<i class="fa-solid ${o.icon}"></i>`, o.name, o.desc,
        `<button class="boton verde" onclick="elegirCortesia('${o.id}')">Gratis</button>`)).join('') + '</div>';
    el('tienda-kato-lista').innerHTML = cortesia + '<h3 id="kato-canjes">Canjear fichas</h3><div class="de-canje">' + CANJES_HISTORIA.map((c, i) => tarjeta(`${fichaHTML(c.da, c.cuantas)} <i class="fa-solid fa-arrow-right"></i> ${fichaHTML(c.recibe, c.n)}`, '', '',
        `<button class="boton oro" onclick="canjearConKato(${i})" ${juntas(c.da) < c.cuantas ? 'disabled' : ''}>Canjear</button>`)).join('') +
        '</div><h3>Objetos</h3><div>' + OBJETOS.map(o => tarjeta(`<i class="fa-solid ${o.icon}"></i>`, o.name, o.desc,
        `<em>Tienes ${(userData.objetos[o.id] || 0) + (historia.objetos[o.id] || 0)}</em><button class="boton oro" onclick="comprarAKato('${o.id}')">${precioHTML(o.precio)}</button>`)).join('') + '</div>';
    if (enHistoria() && gameState.pScore) updateScoreBoard();
    el('monton-mapa').innerHTML = montonHTML(historia.fichas);
    if (pendiente) el('objetos-total').textContent = totalObjetos();
}
// Quita primero de las fichas de la historia y lo que falte de las de otros modos
function gastarJuntas(color, n) {
    const deAqui = Math.min(n, historia.fichas[color]);
    historia.fichas[color] -= deAqui;
    userData.fichas[color] -= n - deAqui;
}
function canjearConKato(i) {
    const { da, cuantas, recibe, n } = CANJES_HISTORIA[i];
    if (juntas(da) < cuantas) return;
    gastarJuntas(da, cuantas);
    historia.fichas[recibe] += n; // lo canjeado con Kato se queda en la historia
    userData.extra.canjes++;
    saveData(); checkAchievements(); pintarTiendaKato(); playSFX('ficha');
}
const esDeCortesia = o => o.precio.azul <= 1 && !o.precio.roja && !o.precio.amarilla;
function elegirCortesia(id) {
    if (historia.cortesia || !esDeCortesia(OBJETOS.find(o => o.id === id))) return;
    historia.cortesia = true;
    historia.objetos[id] = (historia.objetos[id] || 0) + 1;
    el('tienda-kato-aviso').textContent = `¡Te llevas ${OBJETOS.find(o => o.id === id).name} gratis!`;
    saveData(); pintarTiendaKato(); playSFX('compra');
}
function comprarAKato(id) {
    const { azul = 0, roja = 0, amarilla = 0 } = OBJETOS.find(o => o.id === id).precio;
    const azules = Math.min(azul, juntas('azul')), rojas = roja + (azul - azules) * 2; // igual que en la otra tienda: 2 rojas valen 1 azul
    if (juntas('roja') < rojas || juntas('amarilla') < amarilla) {
        el('tienda-kato-aviso').textContent = 'No te alcanza. Junta más fichas o canjéalas aquí.';
        senalar(el('kato-canjes'), 'start'); // lleva la lista hasta los canjes y los ilumina
        sacudir(el('tienda-kato-fichas'));
        return playSFX('click');
    }
    gastarJuntas('azul', azules); gastarJuntas('roja', rojas); gastarJuntas('amarilla', amarilla);
    historia.objetos[id] = (historia.objetos[id] || 0) + 1;
    el('tienda-kato-aviso').textContent = '¡Compra lista!';
    saveData(); pintarTiendaKato(); playSFX('compra');
}