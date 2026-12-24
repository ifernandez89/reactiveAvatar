// Contornos normalizados por drawPulse. Cada elemento de la secuencia es una toma.
const paths = {
  linterna:'M0 24H30L43 15H51V45H43L30 36H0Z M8 24V36 M17 24V20H24V24 M43 15V45 M56 16L135 0 M56 44L135 60 M63 30H106',
  monte:'M0 65L29 28L45 43L76 6L130 65Z M57 28L74 21L86 29 M9 65Q48 45 91 65 M90 65Q67 48 125 50',
  ojo:'M0 28Q46 -26 96 28Q45 81 0 28Z M29 28C29 3 67 3 67 28C67 53 29 53 29 28Z M43 28C43 20 54 20 54 28C54 36 43 36 43 28Z',
  puerta:'M0 100V0H66V100 M6 100V6H60V100Z M13 14H53V54H13Z M13 72H53V93H13Z M53 62H39V65H53Z',
  manija:'M70 10C70 -4 94 -4 94 10V54H70V22H9Q0 22 0 15Q0 10 9 10Z M80 32L77 44H86L83 32Z',
  baldosa:'M0 0H64V64H0Z M32 0L64 32L32 64L0 32Z M32 12L39 25L52 32L39 39L32 52L25 39L12 32L25 25Z',
  abierta:'M0 90V0H64V90H0L38 105V16L0 0 M28 55H34 M64 90L89 105',
  esquina:'M0 25L55 0L95 18V73L55 88L0 65Z M55 0V88 M12 32L37 21V41L12 48Z M66 83V36L84 40V76 M0 85L53 103L118 78',
  casa:'M0 38L54 0L108 38H0 M10 38V111H98V38 M10 73H98 M21 46H40V64H21Z M68 46H87V64H68Z M43 111V82H65V111 M19 88H31V100H19Z M76 88H88V100H76Z',
  cama:'M0 65V8H7V42H108V27H115V65 M7 56H108 M12 42Q8 21 37 32V42 M37 30Q100 17 108 42',
  lapiz:'M0 75L8 54L62 0L75 13L21 67Z M8 54L21 67 M56 6L69 19 M14 60L61 13 M0 75H86',
  rostro:'M29 90L32 73Q12 65 13 42C-8 -10 76 -14 70 35L79 50L69 53Q70 77 51 71L55 90 M49 33Q55 29 61 34 M58 59H68',
  hoja:'M0 0H48L65 17V87H0Z M48 0V17H65 M10 27H48 M10 39H55 M10 51H39 M10 63H52',
  voz:'M0 4H8L17 26L26 -15L35 42L44 -34L53 16L62 -9L71 4H90',
  duda:'M0 20C0 -9 49 -9 49 19C49 40 24 33 24 54 M21 67H27V73H21Z',
  flor:'M40 95Q62 23 25 34C13 29 6 20 8 2Q25 24 30 24Q19 3 30 0L39 26Q56 4 62 8Q57 34 25 34 M44 84Q0 90 0 51Q37 49 44 84 M44 84Q50 42 84 44Q80 80 44 84',
  vidriera:'M0 18L8 0H101L110 18Q99 30 88 18Q77 30 66 18Q55 30 44 18Q33 30 22 18Q11 30 0 18 M6 22V84H104V22 M14 32H64V67H14Z M74 84V32H96V84 M25 67V47H34V67H44V43H34V48 M44 48L52 45L59 64L51 67Z',
  libro:'M0 0H68V83H0Q-8 79 0 72H68 M-4 78V7Q-4 0 0 0 M7 0V72 M18 15H57V36H18Z M26 24H50 M28 53H46',
  paginas:'M0 0Q28 -5 55 10Q80 -5 110 0V66Q80 61 55 76Q28 61 0 66Z M55 10V76 M9 13L42 18 M9 24L42 29 M9 35L42 40 M65 20L99 13 M65 32L99 25',
  herbario:'M0 0H76V99H0Z M22 88L53 14 M34 59Q9 55 14 23Q34 28 34 59 M42 40Q49 21 65 27Q59 42 42 40 M24 70H42V76H24Z M48 87H66',
  pluma:'M0 90L65 12 M14 70Q10 0 86 0L68 29L48 34L60 38Q42 65 14 70 M9 90H85',
  rota:'M0 0H33L26 20L36 33L23 57L31 78H0Z M45 0H73V78H43L35 57L48 33L38 20Z M6 12H22 M52 12H66',
  alcaucil:'M36 98V76Q4 65 0 31L16 37L13 13L29 21L39 0L52 21L67 13L63 37L79 31Q73 70 44 76V98Z M16 37L39 65L63 37 M27 51L39 31L52 51',
  nudo:'M0 0C52 0 48 80 100 80 M0 80C52 80 48 0 100 0 M0 40H100 M41 40C41 26 59 26 59 40C59 54 41 54 41 40Z',
  carta:'M0 0H100V62H0Z M0 0L50 40L100 0 M0 62L36 29 M100 62L64 29',
  barco:'M0 48H112L94 71H18Z M20 48V30H87V48 M34 30V12H45V30 M58 30V12H69V30 M0 80Q14 69 28 80Q42 91 56 80Q70 69 84 80Q98 91 112 80',
  sala:'M0 0H125V89H0Z M10 12H43V39H10Z M15 34L26 22L38 34 M86 10H115V45H86Z M91 15H110V40H91Z M29 62Q26 38 46 47Q62 33 78 47Q98 38 95 62 M27 70C6 52 43 54 36 66H88C81 54 118 52 97 70V75H27Z M35 75L31 83 M89 75L93 83',
  escalera:'M0 0H20V15H40V30H60V45H80V60H100V75H120 M0 10L98 85H120 M18 0V-22L114 50 M58 30V8 M98 60V38',
  ladrillos:'M0 0H100V60H0Z M0 20H100 M0 40H100 M25 0V20 M75 0V20 M50 20V40 M25 40V60 M75 40V60',
  boveda:'M0 85V52C0 -17 108 -17 108 52V85Z M10 85V52C10 -3 98 -3 98 52V85 M0 52H25V85 M108 52H83V85 M25 52Q54 11 83 52 M0 63H25 M83 63H108 M0 74H25 M83 74H108',
  losa:'M0 67L23 22H95L120 67Z M0 67V76H120V67 M50 48H71 M60 46C31 46 31 5 60 5C89 5 89 46 60 46Z',
  hueco:'M0 88L19 44V0H99V44L120 88Z M19 44H99 M16 52H103 M12 62H108 M7 74H113 M50 25Q60 5 70 25Q60 45 50 25',
  gruta:'M0 80L8 38L26 12L48 6L73 0L105 19L124 80Z M15 80L27 45L54 26L78 30L92 45L108 80 M34 71L44 53L53 66Z M65 70L60 59L73 61L82 70Z',
  craneo:'M15 53C-15 22 6 0 32 0C59 0 77 29 49 53L46 72H18Z M9 32Q20 23 27 36Q20 51 9 39Z M36 36Q44 23 55 32V39Q44 51 36 36 M32 44L27 54H37Z M18 61H46 M25 61V72 M34 61V72 M35 0L29 10L39 14L31 23',
  balanza:'M29 85H91L60 74V10 M0 20L60 10L120 0 M0 20L-18 57H18Z M-18 57Q0 83 18 57 M120 0L102 37H138Z M102 37Q120 63 138 37',
  mula:'M0 48L9 26Q14 21 52 25L72 9L69 -12L80 7L90 -11L87 12L106 33L98 41L81 32L69 52L72 81H64L57 52H31L19 81H10L18 48L13 36L0 58Z M86 20H90 M32 24V3H56V26L48 42H32Z',
  caballo:'M5 86Q32 62 29 29Q51 5 75 10L80 0L84 19L103 51L96 61L66 48Q53 58 63 86 M76 29H82 M69 12Q34 -3 4 47L23 40L0 68L17 61 M91 34L81 54L21 73',
  plano:'M0 0H100V80H0Z M0 39H36 M48 39H100 M60 39V64 M60 80V73 M36 39Q36 27 48 27V39 M72 6V33 M78 6V33 M84 6V33 M90 6V33',
};

// La segunda figura entra al nombrarse la palabra indicada.
const shots = [
  ['linterna','monte','paisaje'], ['ojo','linterna','linterna'], ['puerta','manija','manija'], ['baldosa','puerta','madera'], ['puerta','abierta','abrís'], ['esquina','duda','sorpresa'], ['casa'],
  ['cama','lapiz','lápiz'], ['rostro'], ['hoja','duda','dificultad'], ['voz','pluma','elegir'], ['puerta','duda','porque'], ['pluma','voz','relator'], ['hoja','flor','flor'],
  ['vidriera','flor','ciclamen'], ['libro','paginas','Abre'], ['herbario'], ['flor','rostro','mujer'], ['libro','pluma','escrito'], ['rota','alcaucil','alcaucil'], ['herbario','rota','chicos'],
  ['hoja','paginas','páginas'], ['nudo','libro','libro'], ['ojo','nudo','periferia'], ['pluma','libro','libro'], ['rota','paginas','ordenada'], ['paginas','voz','contarlo'], ['rostro','duda','preguntas'],
  ['pluma','hoja','hoja'], ['hoja','rota','primera'], ['hoja','hoja','versiones'], ['carta'], ['barco'], ['voz','duda','preguntas'], ['linterna','casa','casa'],
  ['sala'], ['escalera'], ['ladrillos','abierta','habitaciones'], ['abierta','boveda','sótano'], ['ladrillos','losa','argolla'], ['hueco','gruta','gruta'], ['craneo','craneo','dos'],
  ['craneo','duda','quién'], ['duda','rostro','Jung está'], ['voz','rota','mintió'], ['rostro','hoja','recuerdo'], ['craneo','casa','distancia'], ['sala','escalera','baja'], ['casa','gruta','gruta'],
  ['balanza'], ['balanza','ojo','atención'], ['ojo','balanza','platillo'], ['paginas','mula','mula'], ['mula'], ['caballo'], ['sala','gruta','pies'],
  ['abierta','escalera','escalera'], ['plano','pluma','guionista'], ['losa','ojo','observador'], ['voz','carta','amistad'], ['ojo','linterna','linterna'], ['pluma','voz','escuchar'], ['puerta','manija','manija'],
];

export function stage(i, line, start, end) {
  const [first, second, word] = shots[i];
  const duration = end - start;
  const offset = word ? line.indexOf(word) : 0;
  if (offset < 0) throw Error(word);
  const reveal = Math.max(0, offset / line.length * (duration - 1.25) - 0.5);
  return [first, second].filter(Boolean).map((symbol, j) => {
    const a = start + (j ? reveal : 0);
    const x = second ? (j ? 886 : 394) : 640;
    const y = 264;
    const reframe = !j && second && reveal > 2;
    const descent = symbol === 'escalera';
    const fade = Math.min(.5, (end-a)/4);
    return {
      type:'pulse', id:'ep6-'+i+'-'+j, cue:i, motif:j ? word : symbol,
      symbol, svgPath:paths[symbol], x, y, size:second ? 162 : 193,
      chakra: symbol==='ladrillos' ? 1 : j ? 3 : [5,6,4,5,4,6,5,4,5][Math.floor(i/7)], wave:.045,
      tracks:{
        opacity:[[a,i===0 && !j ? 1 : 0],[a+fade,1],[end-fade,1],[end,i===62 ? 1 : 0]],
        scale:reframe ? [[a,1.18],[a+reveal-1.8,1.24],[a+reveal,1],[end,1.05]] : [[a,.91],[end,1.05]],
        ...(reframe ? {x:[[a,640],[a+reveal-1.8,640],[a+reveal,x],[end,x]]} : {}),
        ...(symbol==='hueco' ? {y:[[a,330],[a+3,250],[end,250]]} : {}),
        ...(symbol==='linterna' ? {rotation:[[a,.18],[(a+end)/2,-.14],[end,0]]} : {}),
        glow:[[a,.9],[(a+end)/2,1.2],[end,.95]],
        ...(descent ? {x:[[a,x+40],[end,x-40]],y:[[a,y+36],[end,y-36]]} : {}),
        ...(symbol==='balanza' ? {rotation:[[a,-.15],[(a+end)/2,.18],[end,.08]]} : {}),
      }
    };
  });
}
