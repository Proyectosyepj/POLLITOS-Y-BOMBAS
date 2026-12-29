// ====== NOMBRES DE USUARIO PERMITIDOS ======
// Único archivo que decide si un nombre se puede usar: revisa groserías y nombres prohibidos.
// Uso:  nombrePermitido('texto')  ->  true si se puede usar, false si no
//
// También atrapa los trucos: acentos y letras de otros alfabetos, números o símbolos (p3nd3j0, put@), letras repetidas (puuuto),
// separadas (p.u.t.o, pen dejo), sin vocales (pndjo), que suenan igual (berga, kabron), que se parecen (pvto), de más (puxto), tapadas (p*to) y al revés (otup)

const AVISO_NOMBRE = 'Ese nombre no está permitido.';

const nombrePermitido = (() => {
    // ====== LISTAS: agrega o quita palabras, separadas por comas. Escríbelas normal, sin trucos: de eso se encarga el código ======

    // Se bloquean en cualquier parte del nombre, aunque estén pegadas a otras letras: "elputoamo"
    const EN_CUALQUIER_PARTE = `puta,puto,putit,pendej,pindej,chinga,chingu,chingon,verga,verguita,vergon,vergot,vergud,mierda,mierdos,cabron,culero,culera,culiad,culiao,culead,culicag,joto,jotit,pinche,marica,maricon,
        mamada,mamado,mamador,mamona,mamones,mamaguev,mamahuev,mamabich,mamaverga,cagada,cagado,cagon,cagaste,nalgon,nalgas,nalgot,tetona,tetotas,chichona,chichota,verijas,panocha,chocho,chocha,pitote,
        huevon,huevud,huelebich,gonorrea,malparid,malnacid,hijoeput,hijueput,hijueperr,careverga,carechimba,carepicha,puñet,punet,prostitut,putain,pelotud,boludo,boluda,gilipolla,jilipolla,soplapolla,chupapolla,chupapija,soplapinga,
        cojones,cojonud,comemierd,conchatum,conchetum,conchasum,conchesum,conchadetu,tumadre,sumadre,tuputa,carajo,jodete,jodid,jodanse,follar,follada,follame,cogeme,cogerte,chupame,chupala,chupamel,mamame,mamela,mamamel,lameme,lamemel,lameculo,metemel,cometel,besamelcul,sobame,agarramel,
        estupid,idiota,imbecil,inbecil,tarado,tarada,retrasad,retardad,mongolic,mongolit,subnormal,asqueros,pichula,singao,singada,cerote,mayate,machorra,marimach,sodomi,negrata,sudaca,
        sexo,sexual,sexy,porno,pornhub,xvideo,xnxx,onlyfan,masturb,eyacul,orgasm,ereccion,vagina,esperma,escroto,clitoris,testicul,prepucio,cachond,zoofil,pedofil,pederast,necrofil,incesto,violador,violacion,bukkake,
        fuck,fvck,fukin,phuck,bitch,biatch,asshole,dickhead,cocksuck,slut,shithead,bullshit,shitty,motherf,mothaf,faggot,shemale,bastard,penis,porn,cumshot,blowjob,handjob,gangbang,wanker,cunt,
        caralho,scheiss,vaffancul,stronzo,blyat,hitler,suicidate,matatee,ahorcate,killyourself`;

    // Se bloquean solo si son una palabra completa (o con algo sencillo pegado: "miculo", "culito"), porque aparecen dentro de palabras normales
    const PALABRA_COMPLETA = `culo,culos,culito,culitos,culote,culon,culona,pene,penes,pito,pitos,pitito,polla,pollas,picha,pichas,pinga,pingas,pija,pijas,pijazo,teta,tetas,tetitas,nalga,nalgona,coño,coños,falo,semen,coito,condon,glande,
        caca,cacas,pedo,pedos,pedorro,pedorra,cagar,cago,mear,meados,mocos,verija,vulva,orgia,ramera,burdel,perra,perras,zorra,zorras,zorrita,golfa,furcia,piruja,pirujo,mujerzuela,huevos,webos,wevos,ojete,ojetes,cogida,hentai,pussy,nigger,niggers,nigga,niggas,rapist,guevos,huevotes,cojon,joder,follar,coger,cogiendo,violar,
        chichis,chichotas,bubis,mamar,mamon,naco,naca,nacos,trolo,trola,travelo,tortillera,mensa,menso,tonto,tonta,tontos,baboso,babosa,babosos,pajero,pajera,singar,putona,putiza,
        shit,shits,tits,boobs,milf,dildo,nude,nudes,naked,fag,fags,tranny,wank,rape,twat,crap,fuk,fak,merda,merde,muerete,matate`;

    // Abreviaturas y palabras muy cortas: solo cuando son una palabra completa y están escritas así
    const ABREVIATURAS = `hdp,hdpt,hdpta,hdptm,hdspm,hdsptm,hdtpm,hdlch,hdlgp,hdlv,hjdp,hjdlch,hjdsptm,hpta,hptas,hptm,pta,ptas,ptm,ptmr,ptmdr,ptmadre,lptm,lpm,ctm,ctmr,ctmre,ctmdre,ctmdr,csmre,chngtm,chtm,chng,chngd,alv,alvrg,vrg,vrga,vrgas,vtlv,vtalv,vtlvrg,lcdtm,lcdll,
        pndj,pndjo,pndja,pndjs,pnch,pnche,cbrn,cbron,cbrona,kbron,kbrona,mrd,mrda,mmg,mmgv,mmgvo,mmgvz,nmms,nlv,qlo,jto,wtf,stfu,gtfo,fck,fcking,fkn,fking,btch,kys,mofo,mfer,sht,ano,anal,anus,cum,dick,dicks,cock,cocks,kkk,fuq,nazi,nazis,jizz,dyke,whore,whores`;

    // Palabras normales que contienen una grosería: no estorban
    const NORMALES = `diputit,disputa,disputo,diputa,computa,computo,imputa,imputo,amputa,amputo,reputacion,reputati,putumayo,rasputin,vergara,envergadura,converga,alberga,albergo,berganza,bergamo,vargasllosa,vergonz,homosexual,bisexual,transexual,heterosexual,maricarmen,maricamen,mariacarla,mariacarmen,maricarla,
        espinche,pincheira,cajeto,sexto,sexta,essex,sussex,middlesex,unisex,ashita,yoshita,kishita,macarajo,chocholo,chinguetti,jotores,mamadou,mamadu,contumadre,desumadre,desnalgad,peniston,scunthorpe,cuntis,cunting,encunt,ranacunt,sexagesim,bissexto,bisexto,chochoc`;

    // NOMBRES PROHIBIDOS que no son groserías. Van como patrones porque se escriben de muchas formas.
    //   dentro = aunque esté pegado a otras letras.   exacto = solo si es la palabra completa
    const PROHIBIDOS = [
        { dentro: /(?:y|ll|j|i)h*a+h*[iy]+h*r+/ },                                    // yahir, yair, jair, jahir, llair...
        { dentro: /[kq]+u?[iy]+h*[kq]+u?(?:e+|[iy]+[ntcs])/ },                        // quique, kike, kique, quikin...
        { dentro: /m+a+r+[iy]+h*[bvw]+u?e+/, exacto: /^(?:a*r+[iy]+h*[bvw]+u?e+l+(?:on[ae]s?|it[ao]s?|ot[ae]s?|ill[ao]s?|[ao]s?)?|m+a+r+[iy]+e?|m+a+r+[iy]+h*(?:[szc]+[iy]+)?t+[aoi]s?)$/ }, // maribel, marivel, mari, marita...
        { dentro: /[jh]+u+a+r+e+[sz]+|e+n+r+[iy]+h*[kq]+u?e+(?![crtz])/, exacto: /^p+e+r+e+[sz]+(?:es)?$/ } // juárez, enrique, pérez
    ];
    const INICIALES = 'yepj'; // en cualquier orden, juntas o separadas

    // ====== DE AQUÍ PARA ABAJO, CÓMO FUNCIONA ======
    const PARECIDAS = { 'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','т':'t','в':'b','н':'h','і':'i','ј':'j','ѕ':'s','ԁ':'d','ɡ':'g','ӏ':'l','α':'a','β':'b','ε':'e','ι':'i','κ':'k','ν':'v','ο':'o','ρ':'p','τ':'t','υ':'u','χ':'x','ω':'w','ı':'i','ł':'l','ø':'o','đ':'d','ß':'ss','æ':'ae','œ':'oe','ɑ':'a','ǝ':'e','ɔ':'c','ʇ':'t','ɹ':'r','ʎ':'y','ɯ':'m','ɥ':'h','ʞ':'k' };
    const SIMBOLOS = { '@':'a','$':'s','€':'e','£':'l','¢':'c','©':'c','®':'r','¥':'y','!':'i','¡':'i','|':'i','+':'t' };
    const NUMEROS = { 0:'o',1:'i',2:'z',3:'e',4:'a',5:'s',6:'g',7:'t',8:'b',9:'g' };
    const lista = t => t.split(',').map(x => x.trim()).filter(Boolean);
    const limpiar = s => s.normalize('NFKC').replace(/[\u00ad\u034f\u061c\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff]/g, '')
        .replace(/([a-zñáéíóú])([A-ZÑÁÉÍÓÚ])/g, '$1 $2').toLowerCase().replace(/[^\x00-\x7fñ]/g, c => PARECIDAS[c] || c)
        .replace(/ñ/g, 'ny').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[@$€£¢©®¥!¡|+]/g, c => SIMBOLOS[c]);

    // Cómo suena: dos palabras que se leen igual quedan escritas igual. C = ch, S = sh, R = rr
    const sonido = s => s.replace(/([a-z])\1{2,}/g, (m, c) => c === 'r' ? 'rr' : c)
        .replace(/ph/g, 'f').replace(/ch/g, 'C').replace(/sh/g, 'S').replace(/rr/g, 'R').replace(/^x(?=[aeiou])/, 'C')
        .replace(/(^|[aeiou])(?:hu|gu|w)(?=[aeiou])/g, '$1u').replace(/w/g, 'u').replace(/h/g, '')
        .replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/G/g, 'g')
        .replace(/ll|y/g, 'i').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/[cq]/g, 'k').replace(/z/g, 's').replace(/v/g, 'b')
        .replace(/([a-zCSR])\1+/g, '$1');
    const suena = t => [...new Set(lista(t).map(x => sonido(limpiar(x).replace(/[^a-z]/g, ''))))].filter(x => x.length > 1);

    const RAICES = suena(EN_CUALQUIER_PARTE), SUELTAS = new Set(suena(PALABRA_COMPLETA)), CORTAS = new Set(lista(ABREVIATURAS)), BUENAS = suena(NORMALES).sort((a, b) => b.length - a.length);
    const sinVocales = s => s[0] + s.slice(1).replace(/[aeiou]/g, '');
    const MUDAS = new Set([...RAICES, ...SUELTAS].map(sinVocales).filter(x => x.length >= 4)); // pndj, cbrn, mrd...
    const alReves = s => [...s].reverse().join('');
    const REVES = new Set([...lista('puta,puto,verga,mierda,culero,cabron,pendejo,pendeja,pinche,joto,marica,maricon,chingada,fuck,bitch,nigger').map(alReves)].map(sonido).filter(x => x.length >= 4));
    const ANTES = '(?:el|la|los|las|mi|mis|tu|tus|su|un|una|soy|eres|super|mega|gran|don|big|the|lame|come|chupa|huele|kara|kabesa)', DESPUES = '(?:s|es|ito|ita|itos|itas|on|ote|asos?|man|boi|grande|gordo|loko|sukio|peludo|pro|gamer|mx|it)';
    const PEGADAS = new RegExp('^' + ANTES + '*(?:' + [...SUELTAS].filter(x => x.length >= 4 && !/^nij?/.test(x)).join('|') + ')' + DESPUES + '?$');

    const HAY_RAIZ = new RegExp(RAICES.join('|')), HAY_BUENA = new RegExp(BUENAS.join('|'), 'g');
    const quitarBuenas = s => s.replace(HAY_BUENA, '.');
    const raizEn = s => HAY_RAIZ.test(quitarBuenas(s));
    const palabraMala = s => raizEn(s) || SUELTAS.has(s) || PEGADAS.test(s) || REVES.has(s) || (!/[aeiou]/.test(s.slice(1)) && MUDAS.has(s));

    // Las formas en que se puede leer un pedazo: los números como letras o de adorno, x o * tapando una vocal, v por u, l por i...
    function lecturas(p) {
        const r = new Set(), sinFinal = p.replace(/[0-9]+$/, '');
        const comoLetra = (s, uno) => s.replace(/[0-9]/g, d => d === '1' ? uno : NUMEROS[d]);
        for (const s of [p, sinFinal]) for (const uno of ['i', 'l']) r.add(comoLetra(s, uno));
        r.add(p.replace(/[0-9]/g, ''));
        for (const s of [...r]) {
            if (/v/.test(s)) r.add(s.replace(/v/g, 'u'));
            if (/rn/.test(s)) r.add(s.replace(/rn/g, 'm'));
            if (/[xw]/.test(s.slice(1))) r.add(s[0] + s.slice(1).replace(/[xw]/g, ''));
        }
        for (const s of [...r]) { // p*to, pxto: se prueba cada vocal, hasta en 2 lugares
            const tapadas = s.slice(1).match(/\*|x(?=.)/g);
            if (!tapadas || tapadas.length > 2) continue;
            (function abrir(t, desde) {
                const n = t.slice(desde).search(/\*|x(?=.)/);
                if (n < 0) return r.add(t);
                for (const v of 'aeiou') abrir(t.slice(0, desde + n) + v + t.slice(desde + n + 1), desde + n + 1);
            })(s, 1);
        }
        return [...new Set([...r].map(s => s.replace(/[^a-z]/g, '')))].filter(s => s.length > 1);
    }

    const ordenar = s => [...s].sort().join('');
    const nombreProhibido = s => PROHIBIDOS.some(v => v.dentro.test(s) || (v.exacto && v.exacto.test(s)));
    const sonIniciales = s => s.length === INICIALES.length && ordenar(s) === ordenar(INICIALES);
    const pedazoMalo = p => lecturas(p).some(s => palabraMala(sonido(s)) || !/[xw]/.test(p.slice(1)) && CORTAS.has(s.replace(/(.)\1{2,}/g, '$1$1')) || nombreProhibido(s) || sonIniciales(s) || (s.length === INICIALES.length + 1 && [...s].some((_, i) => sonIniciales(s.slice(0, i) + s.slice(i + 1)))));


    return function (texto) {
        const pedazos = limpiar(String(texto || '')).split(/[^a-z0-9*]+/).filter(Boolean);
        if (/^(?:x{3,}|k{3,})$/.test(pedazos.join('')) || pedazos.some(pedazoMalo)) return false;
        // Partida en pedazos: "p u t o", "pen dejo", "ya hir". Se leen juntos los pedazos seguidos
        for (let i = 0; i < pedazos.length; i++) for (let j = i + 1; j < pedazos.length; j++) {
            const grupo = pedazos.slice(i, j + 1), junto = grupo.join(''), primero = grupo[0].length, ultimo = grupo[grupo.length - 1].length;
            if (junto.length > 20) break;
            const corto = grupo.some(p => p.length <= 2);
            if (grupo.every(p => p.length === 1) && pedazoMalo(junto)) return false;
            for (const s of lecturas(junto)) {
                if (sonIniciales(s)) return false;
                // el nombre prohibido debe abarcar todo el grupo: "ya hir" sí, "soy aire" no
                if (PROHIBIDOS.some(v => { const m = s.match(v.dentro); return (m && m[0].length >= s.length - 1) || (corto && v.exacto && v.exacto.test(s)); })) return false;
                const f = sonido(s);
                if (corto && f.length >= 4 && (SUELTAS.has(f) || REVES.has(f))) return false;
                const m = quitarBuenas(f).match(HAY_RAIZ);
                if (!m) continue;
                const fin = f.length - m.index - m[0].length; // letras que sobran después
                if (m[0] === f || (m[0].length >= 5 && (m.index === 0 || fin <= 3) && m.index < primero && fin < ultimo)) return false;
            }
        }
        return true;
    };
})();