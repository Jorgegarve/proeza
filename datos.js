/* Catálogo general. La rutina personal, con pesos y objetivos, no está aquí: llega de plan.json (privado).
   id | nombre | músculo | tipo (k = peso, x = lastre sobre tu cuerpo, r = solo repeticiones) | material | técnica */
const POLEA = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59, 64, 68, 73, 77, 82, 86, 91, 95, 100, 104, 109];
const NUEVE = Array.from({ length: 20 }, (_, i) => 9 * (i + 1));
const EJ = {};
`
banca|Press banca|Pecho|k|barra|Escápulas juntas, baja al pecho controlando y empuja con los pies.
inc_man|Press inclinado con mancuernas|Pecho|k|manc|Banco a 30 grados, codos a 45 y baja hasta notar el estiramiento. Peso de una mancuerna.
inc_maq|Press inclinado en máquina|Pecho|k|maq|Espalda pegada y recorrido completo.
pr_man|Press plano con mancuernas|Pecho|k|manc|Baja hasta la altura del pecho. Peso de una mancuerna.
fon_l|Fondos lastrados|Pecho|x|lastre|Torso algo inclinado, hombro por debajo del codo y sin rebotar.
fon|Fondos en paralelas|Pecho|r|cuerpo|Torso algo inclinado y recorrido completo.
aper|Aperturas en máquina|Pecho|k|placas|Codos algo flexionados, junta despacio y abre hasta estirar.
ap_pol|Cruce de poleas|Pecho|k|polea|Abraza un barril y aguanta un segundo delante.
rem_maq|Remo con pecho apoyado|Espalda|k|maq|Pecho pegado, codos atrás y un segundo de pausa.
rem_man|Remo con mancuerna|Espalda|k|manc|Codo hacia la cadera, sin girar el tronco.
rem_pol|Remo en polea baja|Espalda|k|polea|Tronco quieto, lleva el agarre al ombligo.
dom_l|Dominadas lastradas|Espalda|x|lastre|Desde brazos estirados hasta pasar la barbilla, sin balanceo.
dom|Dominadas|Espalda|r|cuerpo|Estira del todo abajo, sin balanceo.
jalon|Jalón al pecho|Espalda|k|polea|Codos hacia los bolsillos, sin echarte atrás.
pullov|Pullover en polea|Espalda|k|polea|Brazos casi rectos, lleva la barra a la cadera.
pr_gui|Press de hombro guiado|Hombro|k|barra|Baja hasta la barbilla y sube sin despegar la espalda. La barra cuenta 20 kg.
pr_hom|Press de hombro con mancuernas|Hombro|k|manc|Costillas abajo, sube sin arquear. Peso de una mancuerna.
militar|Press militar de pie|Hombro|k|barra|Glúteos y abdomen apretados, la barra sube pegada a la cara.
lat|Elevaciones laterales|Hombro|k|manc|Sube hasta la altura del hombro sin balanceo y baja despacio.
lat_pol|Laterales en polea|Hombro|k|polea|Polea abajo, un brazo cada vez. Reps por lado.
paj|Pájaros en máquina|Hombro|k|placas|Abre con el hombro de atrás, sin encoger el cuello.
cara|Tirón a la cara en polea|Hombro|k|polea|Tira hacia la frente y gira los puños atrás.
tri|Tríceps en polea con cuerda|Tríceps|k|polea|Codos pegados y abre la cuerda al final.
tri_cab|Tríceps sobre la cabeza en polea|Tríceps|k|polea|Codos apuntando al frente, estira bien atrás.
tri_fr|Press francés con mancuernas|Tríceps|k|manc|Baja al lado de las orejas sin abrir los codos.
cur_pol|Curl en polea|Bíceps|k|polea|Codos quietos y brazo estirado abajo.
cur_inc|Curl inclinado|Bíceps|k|manc|Banco a 60 grados, brazo colgando por detrás del cuerpo.
cur_man|Curl con mancuernas|Bíceps|k|manc|Sin echar el cuerpo atrás. Peso de una mancuerna.
rue|Rueda abdominal|Core|r|cuerpo|Glúteos apretados y espalda redonda, sin hundir la cadera.
vup|V-ups|Core|r|cuerpo|Manos y pies se encuentran arriba, baja despacio.
giro|Giros rusos con kettlebell|Core|k|maq|Pies en el aire, gira el pecho y no solo los brazos. Reps por lado.
rod|Elevación de rodillas colgado|Core|r|cuerpo|Sube la pelvis hacia las costillas, sin balanceo.
plk|Crunch en polea|Core|k|polea|Enrolla la espalda, la cadera no se mueve.
cosaca|Sentadilla cosaca|Pierna ágil|k|manc|Una mancuerna al pecho. Baja a un lado todo lo que puedas con el talón apoyado. Reps por lado.
bul_p|Búlgara profunda|Pierna ágil|k|manc|Paso largo y baja lento, hasta notar el estiramiento. Peso de una mancuerna, reps por pierna.
rdl_l|Peso muerto rumano ligero|Pierna ágil|k|barra|Baja en 3 segundos hasta notar el femoral. Aquí no se busca peso.
gem_1|Gemelo a una pierna|Pierna ágil|r|cuerpo|En un escalón, dos segundos estirado abajo. Reps por pierna.
dom_x|Dominadas explosivas al pecho|Espalda|r|cuerpo|Sube lo más rápido que puedas.
pin_p|Pino cara a la pared|Hombro|r|cuerpo|Cuerpo recto y hombros a las orejas.
`.trim().split('\n').forEach(l => { const [id, n, m, t, eq, cue] = l.split('|'); EJ[id] = { id, n, m, t, eq, cue }; });
const MUSCULOS = ['Pecho', 'Espalda', 'Hombro', 'Tríceps', 'Bíceps', 'Core', 'Pierna ágil'];
const CARDIO = { correr: 'Correr', bici: 'Bici', nadar: 'Nadar' };
const AGIL = ['Saltos al cajón o a una pierna, 3 × 5', 'Desplazamientos laterales, 4 × 10 m', '4 aceleraciones de 60 m, sin llegar al máximo'];

/* Rutina genérica, sin pesos: solo se usa hasta que llega la personal. Campos: e ejercicio, s series, lo-hi repeticiones, d descanso (s), g pareja, kg inicio. */
const PLAN_BASE = {
  id: 'base', orden: ['A', 'B', 'C'], semana: 3, cardio: 2, dias: {
    A: { n: 'Banca y remo', items: [{ e: 'banca', s: 4, lo: 5, hi: 8, d: 90, g: 1 }, { e: 'rem_maq', s: 4, lo: 8, hi: 12, d: 90, g: 1 }, { e: 'pr_gui', s: 3, lo: 6, hi: 10, d: 75, g: 2 }, { e: 'jalon', s: 3, lo: 8, hi: 12, d: 75, g: 2 }, { e: 'lat', s: 3, lo: 12, hi: 20, d: 45, g: 3 }, { e: 'tri', s: 3, lo: 10, hi: 15, d: 45, g: 3 }] },
    B: { n: 'Dominadas y fondos', items: [{ e: 'dom_l', s: 4, lo: 5, hi: 8, d: 90, g: 1 }, { e: 'fon_l', s: 4, lo: 8, hi: 12, d: 90, g: 1 }, { e: 'aper', s: 3, lo: 10, hi: 15, d: 60, g: 2 }, { e: 'paj', s: 3, lo: 12, hi: 15, d: 60, g: 2 }, { e: 'cur_pol', s: 3, lo: 10, hi: 15, d: 60, g: 3 }, { e: 'rue', s: 3, lo: 8, hi: 15, d: 10, g: 4 }, { e: 'vup', s: 3, lo: 8, hi: 15, d: 10, g: 4 }, { e: 'giro', s: 3, lo: 10, hi: 20, d: 75, g: 4 }] },
    C: { n: 'Inclinado y brazos', items: [{ e: 'inc_man', s: 4, lo: 8, hi: 12, d: 90, g: 1 }, { e: 'rem_maq', s: 3, lo: 10, hi: 15, d: 75, g: 1 }, { e: 'lat', s: 3, lo: 12, hi: 20, d: 45, g: 2 }, { e: 'cur_inc', s: 3, lo: 10, hi: 15, d: 60, g: 2 }, { e: 'tri_cab', s: 3, lo: 10, hi: 15, d: 60, g: 3 }, { e: 'cosaca', s: 2, lo: 8, hi: 12, d: 30, g: 4 }, { e: 'bul_p', s: 2, lo: 8, hi: 12, d: 45, g: 4 }, { e: 'rdl_l', s: 2, lo: 10, hi: 12, d: 45, g: 5 }, { e: 'gem_1', s: 2, lo: 12, hi: 20, d: 30, g: 5 }] }
  }
};
if (typeof module !== 'undefined') module.exports = { POLEA, NUEVE, EJ, MUSCULOS, CARDIO, AGIL, PLAN_BASE };
