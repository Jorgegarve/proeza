/* Catálogo de Proeza. Todo el contenido editable vive aquí: ejercicios, ramas y retos. */

/* Patrones de movimiento. meta = series semanales de referencia para 4 días de 60 min. */
const PATRONES = {
  eh: { n: 'Empuje horizontal', g: 'Empuje', meta: 9 },
  ev: { n: 'Empuje vertical', g: 'Empuje', meta: 7 },
  th: { n: 'Tracción horizontal', g: 'Tracción', meta: 8 },
  tv: { n: 'Tracción vertical', g: 'Tracción', meta: 9 },
  ro: { n: 'Dominante de rodilla', g: 'Pierna', meta: 9 },
  ca: { n: 'Dominante de cadera', g: 'Pierna', meta: 8 },
  co: { n: 'Core', g: 'Core', meta: 9 },
  in: { n: 'Equilibrio y habilidad', g: 'Equilibrio', meta: 5 },
  fl: { n: 'Flexibilidad', g: 'Flexibilidad', meta: 9 },
  re: { n: 'Resistencia', g: 'Resistencia', meta: 2 },
  ag: { n: 'Agarre', g: 'Agarre', meta: 3 },
  ai: { n: 'Brazos, hombro lateral y gemelo', g: 'Brazos y detalle', meta: 0 }
};
const GRUPOS = ['Empuje', 'Tracción', 'Pierna', 'Brazos y detalle', 'Core', 'Flexibilidad', 'Equilibrio', 'Resistencia', 'Agarre'];

const MATERIAL = {
  barra: 'Barra de dominadas', paralelas: 'Paralelas', anillas: 'Anillas',
  pesas: 'Barra olímpica y discos', mancuernas: 'Mancuernas o kettlebell', maquinas: 'Máquinas y poleas', cardio: 'Remo o máquina de cardio', sitio: 'Espacio para acrobacias y malabares'
};

/* id | nombre | patrón | unidad (r reps, s segundos, k reps con kilos, m minutos) | series | desde | hasta | material | indicación */
const EJERCICIOS_TXT = `
fl_inc|Flexiones inclinadas|eh|r|3|8|15|-|Manos en un banco o mesa, cuerpo en línea.
fl|Flexiones|eh|r|3|5|15|-|Pecho al suelo, codos a 45° y cadera firme.
fl_dia|Flexiones diamante|eh|r|3|5|12|-|Pulgares e índices juntos, codos pegados.
fl_arq|Flexiones arquero|eh|r|3|3|8|-|Un brazo empuja y el otro queda estirado. Reps por lado.
fl_exp|Flexiones explosivas|eh|r|4|3|6|-|Empuja hasta despegar las manos y cae blando.
fl_una_i|Flexión a una mano inclinada|eh|r|3|3|8|-|Pies abiertos, mano en un banco. Baja la altura al progresar.
fl_una_n|Negativas a una mano|eh|r|4|2|5|-|Baja en 5 segundos sin girar la cadera.
ppl|Flexión pseudo planche|eh|r|3|5|12|-|Manos a la altura de la cintura y hombros adelantados.
fon_n|Negativas de fondos|eh|r|4|3|6|paralelas|Baja en 5 segundos y sube con ayuda de los pies.
fon|Fondos en paralelas|eh|r|4|3|12|paralelas|Baja hasta que el hombro quede por debajo del codo.
fon_l|Fondos lastrados|eh|k|4|4|8|paralelas|Anota solo el peso añadido.
fon_a|Fondos en anillas|eh|r|4|2|8|anillas|Termina arriba con las anillas giradas hacia fuera.
ap_a|Apoyo en anillas|eh|s|4|10|30|anillas|Brazos bloqueados y anillas separadas del cuerpo.
lean|Inclinación de planche|eh|s|4|10|30|-|Brazos rectos, inclina los hombros por delante de las manos.
pl_tuck|Planche agrupada|eh|s|5|4|12|-|Rodillas al pecho, brazos bloqueados, escápulas separadas.
pl_adv|Planche agrupada avanzada|eh|s|5|4|12|-|Espalda plana y cadera a la altura de los hombros.
pl_str|Planche straddle con banda|eh|s|5|3|8|-|Banda en la cadera, piernas abiertas y rectas.
banca|Press banca|eh|k|4|5|8|pesas|Escápulas juntas, pies firmes y siempre con topes u observador.
pr_man|Press con mancuernas|eh|k|3|8|12|mancuernas|En banco o suelo. Anota el peso de una mancuerna.
pica|Flexión en pica|ev|r|3|5|12|-|Cadera alta, la cabeza baja por delante de las manos.
pica_e|Pica con pies elevados|ev|r|4|4|10|-|Pies en un banco, torso casi vertical.
hspu_n|Negativas de pino contra pared|ev|r|4|2|5|-|Baja en 5 segundos sobre un cojín.
hspu|Flexiones de pino contra pared|ev|r|4|2|10|-|Cabeza al suelo sin rebotar y brazos bloqueados arriba.
hspu_d|Pino en paralelas, recorrido profundo|ev|r|4|1|5|-|Manos elevadas para bajar la cabeza por debajo de ellas.
militar|Press militar|ev|k|4|5|8|pesas|De pie, glúteos apretados, sin impulso de piernas.
pr_hom|Press de hombro con mancuernas|ev|k|3|8|12|mancuernas|Anota el peso de una mancuerna.
esc|Retracciones escapulares colgado|tv|r|3|6|12|barra|Brazos rectos: solo suben y bajan los hombros.
dom_n|Negativas de dominada|tv|r|4|3|6|barra|Sube con un salto y baja en 5 segundos.
dom_b|Dominadas con banda|tv|r|4|4|10|barra|Elige una banda que te deje llegar justo.
dom|Dominadas|tv|r|4|1|10|barra|Desde brazos estirados hasta pasar la barbilla.
dom_l|Dominadas lastradas|tv|k|4|3|6|barra|Anota solo el peso añadido.
dom_x|Dominadas explosivas al pecho|tv|r|5|2|5|barra|Tira de la barra hacia el esternón lo más rápido que puedas.
dom_q|Dominadas arquero|tv|r|4|1|6|barra|Un brazo tira y el otro queda estirado. Reps por lado.
dom_1n|Negativas a una mano|tv|r|4|1|4|barra|Baja en 5 segundos sin soltar la tensión del hombro.
dom_1a|Dominada a una mano asistida|tv|r|4|2|5|barra|La mano libre ayuda con una toalla o una banda.
mu_t|Transición de muscle-up en anillas bajas|tv|r|4|3|8|anillas|Con agarre falso y los pies ayudando en el suelo.
mu_n|Negativas de muscle-up|tv|r|4|1|4|barra|Desde el apoyo arriba, baja lento por toda la transición.
mu|Muscle-ups|tv|r|5|1|5|barra|Sin abrir los codos por separado.
jalon|Jalón al pecho|tv|k|3|8|12|pesas|En polea, sin echar el torso atrás.
rem_i|Remo invertido|th|r|3|6|15|barra|Barra baja, cuerpo en línea, pecho a la barra.
rem_a|Remo en anillas con pies elevados|th|r|3|5|12|anillas|Tira hasta que las manos toquen las costillas.
rem_b|Remo con barra|th|k|4|5|10|pesas|Torso a 45° y espalda neutra.
rem_m|Remo con mancuerna|th|k|3|8|12|mancuernas|Codo hacia la cadera. Reps por lado.
ytw|Y-T-W en el suelo|th|r|3|6|12|-|Boca abajo, eleva los brazos en Y, en T y en W.
fr_tuck|Front lever agrupado|th|s|5|5|15|barra|Brazos rectos, espalda paralela al suelo.
fr_adv|Front lever agrupado avanzado|th|s|5|4|12|barra|Cadera abierta a 90° y espalda plana.
fr_rem|Remo en front lever agrupado|th|r|4|3|8|barra|Tira de la barra hacia la cadera sin perder la línea.
fr_str|Front lever straddle|th|s|5|2|8|barra|Piernas abiertas y rectas, cadera extendida.
ger|German hang|th|s|3|10|30|anillas|Entra despacio y sal antes de que duela el hombro.
ba_tuck|Back lever agrupado|th|s|5|5|15|anillas|Brazos rectos, espalda paralela al suelo.
ba_adv|Back lever agrupado avanzado|th|s|5|4|12|anillas|Abre la cadera poco a poco.
sen|Sentadillas|ro|r|3|12|30|-|Cadera por debajo de la rodilla y talones en el suelo.
sen_p|Silla en la pared|ro|s|3|30|90|-|Muslos paralelos al suelo y espalda pegada.
zan|Zancada búlgara|ro|r|3|6|15|-|Pie de atrás en un banco. Reps por lado.
gob|Sentadilla goblet|ro|k|3|8|12|mancuernas|Peso pegado al pecho.
pis_c|Pistol a cajón|ro|r|3|4|8|-|Siéntate con control en un banco cada vez más bajo.
pis_a|Pistol asistida|ro|r|3|4|8|-|Sujétate a un marco o poste lo justo.
pis|Pistol squat|ro|r|4|1|8|-|Pierna libre estirada, talón pegado. Reps por lado.
shr_a|Shrimp squat asistida|ro|r|3|4|8|-|La rodilla de atrás baja a un cojín.
shr|Shrimp squat|ro|r|4|1|6|-|Sujeta el pie de atrás y toca el suelo con la rodilla.
sis|Sissy squat asistida|ro|r|3|5|12|-|Cadera extendida y rodillas hacia delante, con apoyo.
sen_b|Sentadilla con barra|ro|k|4|5|8|pesas|Barra trasera, topes de seguridad a tu altura.
sen_f|Sentadilla frontal|ro|k|4|3|6|pesas|Codos altos y torso vertical.
ohs|Sentadilla overhead|ro|k|4|3|6|pesas|Barra sobre la cabeza con brazos bloqueados.
s_caj|Salto al cajón|ro|r|5|2|4|-|Cae blando, extiende la cadera arriba y baja andando.
s_hor|Salto horizontal|ro|r|5|2|4|-|Pies juntos, clava la caída.
pue_g|Puente de glúteo a una pierna|ca|r|3|8|15|-|Empuja con el talón. Reps por lado.
nor_n|Curl nórdico, fase de bajada|ca|r|4|3|6|-|Talones sujetos, baja en 5 segundos con la cadera recta.
pmr|Peso muerto rumano con mancuernas|ca|k|3|8|12|mancuernas|Cadera atrás y espalda neutra.
pm|Peso muerto|ca|k|4|3|6|pesas|Barra pegada a la pierna y espalda neutra.
hip|Hip thrust|ca|k|4|6|12|pesas|Barbilla recogida y pausa de un segundo arriba.
swi|Swing con kettlebell|ca|k|4|10|20|mancuernas|El impulso sale de la cadera, no de los brazos.
car|Cargada|ca|k|5|2|3|pesas|Barra cerca del cuerpo, recibe con los codos altos.
arr|Arrancada|ca|k|5|1|3|pesas|Empieza ligero: la técnica manda.
plk|Plancha|co|s|3|20|90|-|Glúteos y abdomen apretados, sin hundir la cadera.
plk_l|Plancha lateral|co|s|3|15|60|-|Cuerpo recto. Tiempo por lado.
hol|Hollow hold|co|s|4|10|45|-|Zona lumbar pegada al suelo todo el rato.
rod|Elevación de rodillas colgado|co|r|3|5|15|barra|Sin balanceo, enrolla la pelvis al final.
t2b|Pies a la barra|co|r|4|2|12|barra|Piernas rectas y sin impulso.
rue|Rueda abdominal de rodillas|co|r|3|4|12|-|Con rueda o un trapo en suelo liso.
rue_p|Rueda abdominal de pie, a la pared|co|r|4|2|6|-|La pared frena la rueda: aléjate poco a poco.
ls_t|L-sit agrupado|co|s|5|8|25|-|Manos en suelo, sillas o paralelas, hombros abajo.
ls|L-sit|co|s|5|3|20|-|Rodillas bloqueadas y brazos rectos.
vup|V-ups|co|r|3|10|20|-|Tumbado, sube a la vez piernas rectas y torso hasta plegarte. Baja con control.
giro|Giros rusos con kettlebell|co|k|3|10|20|mancuernas|Sentado en equilibrio con los pies en el aire, lleva el peso de lado a lado. Reps por lado.
com|Compresiones sentado|co|r|3|8|15|-|Sentado con piernas rectas, despega los talones.
vs|V-sit|co|s|5|2|8|-|Piernas por encima de la cadera y manos en el suelo.
df_t|Dragon flag agrupado|co|r|4|3|8|-|Solo los hombros apoyados en el banco.
df_n|Negativas de dragon flag|co|r|4|2|6|-|Baja el cuerpo recto en 5 segundos.
lim|Limpiaparabrisas|co|r|3|2|8|barra|Piernas arriba y giro controlado de lado a lado.
ban_t|Bandera humana agrupada|co|s|5|2|10|barra|En poste o espaldera: el brazo de abajo empuja.
ban_s|Bandera humana straddle|co|s|5|2|6|barra|Abre las piernas para acortar la palanca.
tgu|Levantada turca|co|k|3|1|3|mancuernas|Mirada en el peso hasta estar de pie. Reps por lado.
pin_p|Pino cara a la pared|in|s|5|10|60|-|Pecho a la pared, empuja el suelo y mete costillas.
pin_t|Toques de hombro en pino|in|r|4|2|10|-|Cara a la pared, pasa el peso de una mano a otra.
pin_l|Intentos de pino libre|in|s|6|2|20|-|Anota el mejor intento de cada serie.
pin_c|Caminar en pino|in|s|6|5|20|sitio|Pasos cortos y hombros activos.
pin_1|Pino con peso en un brazo|in|s|5|3|15|-|Piernas abiertas, carga el peso y aligera la otra mano.
pre_n|Negativas de press a pino|in|r|4|1|4|-|Desde el pino, baja las piernas abiertas muy lento.
cue|Cuervo|in|s|5|5|30|-|Rodillas en los tríceps y mirada adelantada.
cab|Pino de cabeza|in|s|4|10|60|-|Triángulo entre manos y cabeza, peso en las manos.
ant|Pino de antebrazos|in|s|5|5|30|-|Codos al ancho de los hombros.
vol|Técnica de voltereta lateral|in|r|4|3|6|sitio|Mano, mano, pie, pie sobre una línea. Por lado.
kip|Técnica de kip-up|in|r|5|2|5|sitio|Rueda atrás, dispara las piernas y empuja con las manos.
equ|Equilibrio a una pierna con ojos cerrados|in|s|3|10|60|-|Descalzo. Tiempo por lado.
mal|Práctica de malabares|in|s|5|15|60|sitio|Lanza en arco a la altura de los ojos.
isq|Flexión de pie con piernas rectas|fl|s|3|30|60|-|Bisagra de cadera, relaja el cuello.
jef|Pancake y compresión sentado|fl|s|3|30|60|-|Piernas abiertas, inclina la pelvis, no la espalda.
psoas|Zancada larga con rodilla en la pared|fl|s|3|30|75|-|Glúteo apretado. Tiempo por lado.
spl_f|Split frontal con apoyos|fl|s|3|30|75|-|Manos en bloques, caderas mirando al frente.
ran|Rana|fl|s|3|30|90|-|Rodillas abiertas a 90° y cadera hacia atrás.
spl_l|Split lateral con apoyos|fl|s|3|30|75|-|Apoya los antebrazos cuando llegues.
pal|Paloma|fl|s|3|30|75|-|Espinilla delante y cadera cuadrada. Por lado.
pue|Puente|fl|s|4|5|30|-|Empuja el pecho hacia la pared, brazos rectos.
dis|Dislocaciones con palo o banda|fl|r|3|8|15|-|Brazos rectos, cierra el agarre con las semanas.
gua|Sentadilla profunda mantenida|fl|s|3|30|120|-|Talones abajo y pecho alto.
cos|Sentadilla cosaca|fl|r|3|5|10|-|Talón apoyado y la otra pierna recta. Por lado.
tob|Rodilla a la pared|fl|r|3|8|15|-|Aleja el pie sin levantar el talón. Por lado.
hom|Manos a la espalda con toalla|fl|s|3|30|60|-|Acerca las manos por la toalla. Por lado.
z2|Carrera suave|re|m|1|15|60|-|Ritmo al que podrías hablar.
tem|Carrera a ritmo|re|m|1|10|30|-|Ritmo exigente pero estable, con calentamiento.
ser|Series de carrera de 2 minutos|re|m|5|2|3|-|Fuerte, con 2 minutos suaves entre series.
cue_c|Comba|re|m|4|1|4|-|Saltos bajos y muñecas sueltas.
bur|Burpees|re|r|4|6|20|-|Pecho al suelo y salto arriba.
rem|Remoergómetro|re|m|3|4|10|cardio|Piernas, cadera y brazos, en ese orden.
nad|Natación|re|m|3|5|15|-|Exhala bajo el agua y alarga la brazada.
bici|Bici|re|m|1|30|120|-|Cadencia cómoda, zona suave.
colg|Colgarse de la barra|ag|s|3|15|75|barra|Hombros activos y agarre completo.
colg1|Colgarse a una mano|ag|s|4|4|25|barra|Con el hombro activo. Tiempo por lado.
colg_t|Colgarse de una toalla|ag|s|3|8|30|barra|Una toalla en cada mano o una doblada.
gra|Paseo del granjero|ag|s|4|20|45|mancuernas|Hombros atrás y pasos cortos con el peso más alto que controles.
aper|Aperturas en máquina|eh|k|3|10|15|maquinas|Codos algo flexionados, junta despacio y abre hasta notar el pecho estirado.
pr_gui|Press de hombro guiado|ev|k|3|6|10|maquinas|Baja hasta la barbilla y sube sin despegar la espalda.
rem_maq|Remo en máquina|th|k|3|8|12|maquinas|Pecho apoyado, codos atrás y un segundo de pausa.
paj|Pájaros en máquina|th|k|3|10|15|maquinas|Abre con el hombro de atrás, sin encoger el cuello.
pullov|Pullover en polea|tv|k|3|10|15|maquinas|Brazos casi rectos, lleva la barra a la cadera.
prensa|Prensa de piernas|ro|k|3|8|12|maquinas|Baja hasta donde la cadera no se despegue. Anota solo los discos.
bul_k|Búlgara con mancuernas|ro|k|3|8|12|mancuernas|Torso algo inclinado. Peso de una mancuerna, reps por lado.
rdl|Peso muerto rumano con barra|ca|k|3|6|10|pesas|Cadera atrás, barra pegada y rodillas casi quietas.
cur_fem|Curl femoral en máquina|ca|k|3|10|15|maquinas|Baja en 3 segundos, sin levantar la cadera.
cur_pol|Curl de bíceps en polea|ai|k|3|10|15|maquinas|Codos quietos y brazo estirado abajo.
tri|Tríceps en polea con cuerda|ai|k|3|10|15|maquinas|Codos pegados, abre la cuerda al final.
lat|Elevaciones laterales|ai|k|3|12|20|mancuernas|Sube hasta la altura del hombro sin balanceo.
gem|Elevación de gemelos|ai|k|3|10|15|maquinas|Dos segundos estirado abajo, sin rebotar.
cur_man|Curl con mancuernas|ai|k|3|8|12|mancuernas|Sin echar el cuerpo atrás. Peso de una mancuerna.
pin|Pinza de discos|ag|s|4|8|30|pesas|Dos discos lisos por fuera, solo con los dedos.
`;

const RAMAS = [
  { id: 'empuje', n: 'Empuje', c: '#e4312b', d: 'De la primera flexión a la planche' },
  { id: 'traccion', n: 'Tracción', c: '#1f6fe0', d: 'Dominadas, muscle-ups y palancas' },
  { id: 'core', n: 'Core', c: '#ffb300', d: 'L-sit, dragon flag y bandera humana' },
  { id: 'pierna', n: 'Pierna', c: '#00965e', d: 'Pistols, nórdicos y saltos' },
  { id: 'equilibrio', n: 'Equilibrio', c: '#8a3fd1', d: 'Pinos, cuervos y acrobacia básica' },
  { id: 'fuerza', n: 'Fuerza', c: '#2b2b33', d: 'Barra y discos, según tu peso' },
  { id: 'flex', n: 'Flexibilidad', c: '#9ac31c', d: 'Splits, puentes y movilidad' },
  { id: 'fondo', n: 'Resistencia', c: '#ff7a1a', d: 'Correr, saltar, remar y nadar' },
  { id: 'rarezas', n: 'Agarre y rarezas', c: '#17b3c1', d: 'Lo que nadie te pide y mola tener' }
];

/* id | nombre | nivel 1-6 | requisitos | ejercicios (ej:objetivo) | qué debe verse en el vídeo | levantamiento@valor (x = veces tu peso, kg = kilos) */
const RETOS_TXT = {
empuje: `
flex1|1 flexión|1|-|fl_inc|Una flexión completa: pecho al suelo y brazos bloqueados arriba.
flex10|10 flexiones|1|flex1|fl:10,fl_inc|10 seguidas con pecho al suelo.
flex25|25 flexiones|2|flex10|fl:25,fl_dia|25 seguidas sin apoyar las rodillas ni descansar abajo.
flex50|50 flexiones|3|flex25|fl:50,fl_dia|50 seguidas, pausa solo arriba.
flex100|100 flexiones|5|flex50|fl:100,fon|100 seguidas en una toma sin cortes.
diam10|10 flexiones diamante|2|flex10|fl_dia:10|10 con las manos juntas y el pecho tocándolas.
palmada|Flexión con palmada|2|flex10|fl_exp|3 seguidas con palmada audible.
palmada_e|Flexión con palmada a la espalda|4|palmada,flex25|fl_exp,fon|Una repetición con las manos tocándose detrás.
arquero|5 flexiones arquero por lado|3|diam10,flex25|fl_arq:5,ppl|5 por lado, el brazo de apoyo siempre recto.
una1|Flexión a una mano|4|arquero,plkl60|fl_una_i,fl_una_n|Una por lado, pecho a un puño del suelo, sin girar la cadera.
una5|5 flexiones a una mano|5|una1|fl_una_n,fl_una_i|5 seguidas por lado.
una_pie|Flexión a una mano y un pie|6|una5|fl_una_n,fl_arq|Una por lado con el pie contrario en el aire.
fondo1|1 fondo en paralelas|1|flex10|fon_n,fl|Hombro por debajo del codo y bloqueo arriba.
fondo10|10 fondos|2|fondo1|fon:10,fl_dia|10 seguidos con recorrido completo.
fondo20|20 fondos|3|fondo10|fon:20,fon_l|20 seguidos con recorrido completo.
anilla30|30 s de apoyo en anillas|2|fondo1|ap_a:30|Brazos bloqueados, anillas sin tocar los brazos.
fondo_a5|5 fondos en anillas|3|fondo10,anilla30|fon_a:5,ap_a|5 seguidos, anillas giradas hacia fuera arriba.
pica8|8 flexiones en pica|1|flex10|pica:8|8 seguidas con la cadera alta y la cabeza al suelo.
hspu1|1 flexión de pino en pared|3|pica8,pinp30|pica_e,hspu_n|De cabeza al suelo a brazos bloqueados.
hspu5|5 flexiones de pino en pared|4|hspu1|hspu:5,pica_e|5 seguidas sin rebotar con la cabeza.
hspu10|10 flexiones de pino en pared|5|hspu5|hspu:10,militar|10 seguidas.
hspu_pro|Flexión de pino profunda|5|hspu5|hspu_d,hspu|Manos elevadas y cabeza por debajo de ellas.
hspu_lib|Flexión de pino libre|6|hspu10,pinl30|hspu_d,pin_l|Una completa sin tocar la pared.
ppl10|10 pseudo planche|2|flex25|ppl:10,lean|10 con las manos a la altura de la cintura.
plt10|Planche agrupada 10 s|3|ppl10,cuervo30|pl_tuck:10,lean|Brazos bloqueados y pies en el aire.
pla8|Planche agrupada avanzada 8 s|4|plt10|pl_adv:8,ppl|Espalda plana y cadera a la altura de los hombros.
pls5|Planche straddle 5 s|5|pla8|pl_str,pl_adv|Piernas rectas y abiertas, brazos bloqueados.
plf3|Planche completa 3 s|6|pls5|pl_str,pl_adv|Piernas juntas, cuerpo paralelo al suelo.`,
traccion: `
remi10|10 remos invertidos|1|-|rem_i:10,ytw,esc|Cuerpo recto y pecho a la barra.
dom1|1 dominada|1|remi10|dom_n,dom_b,jalon|Desde brazos estirados hasta pasar la barbilla, sin balanceo.
dom5|5 dominadas|2|dom1|dom:5,dom_b|5 seguidas estirando abajo.
dom10|10 dominadas|3|dom5|dom:10,rem_i,rem_m|10 seguidas estirando abajo.
dom15|15 dominadas|4|dom10|dom:15,dom_l|15 seguidas estirando abajo.
dom20|20 dominadas|5|dom15|dom:20,dom_l|20 seguidas en una toma.
dom_pe|Dominada al pecho|3|dom5|dom_x,dom|La barra toca el pecho en 3 seguidas.
dom_ls|5 dominadas en L-sit|4|dom10,lsit10|dom:12,ls|Piernas rectas en horizontal las 5.
arq5|5 dominadas arquero por lado|4|dom10|dom_q:5,dom_l|El brazo libre queda recto sobre la barra.
una_neg|Negativa a una mano de 8 s|5|arq5|dom_1n,dom_1a|Bajada continua de 8 segundos por lado.
dom_una|Dominada a una mano|6|una_neg,dom_l50|dom_1a,dom_1n|Una por lado, desde brazo estirado hasta la barbilla.
mu1|Muscle-up en barra|4|dom_pe,dom10,fondo10|dom_x,mu_n,fon|Un muscle-up con los dos codos pasando a la vez.
mu5|5 muscle-ups|5|mu1|mu:5,dom_x|5 seguidos sin apoyar los pies.
mu_a|Muscle-up en anillas|4|dom10,fondo_a5|mu_t,fon_a|Uno sin impulso, terminando con brazos bloqueados.
mu_len|Muscle-up lento en anillas|6|mu_a,mu5|mu_t,mu_n|Al menos 3 segundos de subida continua.
frt10|Front lever agrupado 10 s|2|dom5,hol30|fr_tuck:10,rem_i|Brazos rectos y espalda paralela al suelo.
fra8|Front lever agrupado avanzado 8 s|3|frt10,dom10|fr_adv:8,fr_rem,rem_a|Cadera abierta a 90° y espalda plana.
frs5|Front lever straddle 5 s|5|fra8|fr_str:5,fr_rem|Piernas rectas y abiertas, cadera extendida.
frf3|Front lever 3 s|5|frs5|fr_str,fr_adv|Cuerpo recto, piernas juntas y paralelo al suelo.
frf10|Front lever 10 s|6|frf3|fr_str,fr_rem|10 segundos sin perder la línea.
ger30|German hang 30 s|2|remi10|ger:30|Brazos rectos, salida controlada.
bat10|Back lever agrupado 10 s|3|ger30|ba_tuck:10,ger|Espalda paralela al suelo.
baf5|Back lever 5 s|5|bat10|ba_adv,ba_tuck|Cuerpo recto y paralelo al suelo.`,
core: `
plk60|Plancha 1 min|1|-|plk:60,hol|Un minuto sin hundir la cadera.
plk120|Plancha 2 min|2|plk60|plk:120,rue|Dos minutos sin hundir la cadera.
plk300|Plancha 5 min|4|plk120|plk:300,hol|Cinco minutos en una toma con cronómetro visible.
plkl60|Plancha lateral 1 min por lado|2|plk60|plk_l:60|Un minuto por lado, cuerpo recto.
hol30|Hollow hold 30 s|1|-|hol:30,plk|Lumbar pegada al suelo, brazos y piernas rectos.
hol60|Hollow hold 1 min|2|hol30|hol:60,rod|Un minuto con la lumbar pegada.
rod10|10 elevaciones de rodillas|1|hol30|rod:10|10 colgado y sin balanceo.
t2b1|1 pies a la barra|2|rod10|t2b,rod|Uno estricto, con piernas rectas.
t2b10|10 pies a la barra|3|t2b1|t2b:10,com|10 seguidos sin impulso.
limp5|5 limpiaparabrisas por lado|4|t2b10|lim:5,t2b|Piernas rectas de lado a lado sin parar.
lsit10|L-sit 10 s|2|hol30|ls_t,ls:10|Piernas rectas y nada en contacto con el suelo salvo las manos.
lsit30|L-sit 30 s|4|lsit10|ls:30,com|30 segundos con rodillas bloqueadas.
vsit5|V-sit 5 s|5|lsit30,pancake|vs:5,com|Pies por encima de la cabeza y manos en el suelo.
manna|Manna 3 s|6|vsit5,puente30|vs,com|Cadera a la altura de los hombros y piernas por encima.
rued10|10 ruedas de rodillas|2|hol30|rue:10|10 hasta casi tocar el suelo con la nariz.
rued_p1|Rueda abdominal de pie|4|rued10,plk120|rue_p,rue|Una de pie, ida y vuelta, con rodillas rectas.
rued_p5|5 ruedas de pie|5|rued_p1|rue_p:5,df_n|5 seguidas.
df1|Dragon flag|4|t2b10,hol60|df_t,df_n|Uno completo con el cuerpo recto desde los hombros.
df5|5 dragon flags|5|df1|df_n,df_t|5 seguidos sin tocar abajo.
bant5|Bandera humana agrupada 5 s|3|plkl60,dom5|ban_t:5,plk_l|Brazos rectos y rodillas recogidas.
bans3|Bandera humana straddle 3 s|5|bant5|ban_s:3,ban_t|Piernas rectas y abiertas.
banf3|Bandera humana 3 s|6|bans3|ban_s,lim|Cuerpo recto, piernas juntas y paralelo al suelo.`,
pierna: `
sen30|30 sentadillas|1|-|sen:30,pue_g|30 seguidas por debajo del paralelo.
sen100|100 sentadillas|2|sen30|sen:100,zan|100 seguidas en una toma.
silla120|Silla en la pared 2 min|2|sen30|sen_p:120|Muslos paralelos y manos fuera de las piernas.
bulg12|12 búlgaras por pierna|1|sen30|zan:12|12 seguidas por lado.
pist1|Pistol squat|3|bulg12,sprof2|pis_c,pis_a|Una por pierna, talón pegado y sin ayuda.
pist5|5 pistols por pierna|4|pist1|pis:5,zan|5 seguidas por lado.
pist15|15 pistols por pierna|5|pist5|pis:15,gob|15 seguidas por lado.
shrimp1|Shrimp squat|3|bulg12|shr_a,zan|Una por pierna sujetando el pie de atrás.
shrimp5|5 shrimp squats por pierna|4|shrimp1|shr:5,shr_a|5 seguidas por lado.
dragon|Dragon squat|6|pist5,shrimp5,cosaca|pis,cos|Una por pierna con la libre cruzada por detrás.
sissy10|10 sissy squats|4|silla120,sen100|sis:10,sen_p|10 con la cadera extendida y sin manos.
nord5|Bajada nórdica de 5 s|2|sen30|nor_n:5,pue_g|Cadera recta y bajada continua de 5 segundos.
nord1|Curl nórdico|5|nord5|nor_n,pmr|Uno completo, abajo y arriba, sin empujar con las manos.
nord5r|5 curls nórdicos|6|nord1|nor_n,pmr|5 seguidos.
caj60|Salto al cajón de 60 cm|1|sen30|s_caj,sen|Caída estable y cadera extendida. Se ve la medida.
caj80|Salto al cajón de 80 cm|2|caj60|s_caj,zan|Caída estable. Se ve la medida.
caj100|Salto al cajón de 1 m|4|caj80|s_caj,sen_b|Caída estable. Se ve la medida.
caj120|Salto al cajón de 1,20 m|6|caj100|s_caj,sen_b|Caída estable. Se ve la medida.
hor200|Salto horizontal de 2 m|2|caj60|s_hor,sen|A pies juntos y con cinta métrica en plano.
hor240|Salto horizontal de 2,40 m|4|hor200|s_hor,sen_b|A pies juntos y con cinta métrica en plano.
hor270|Salto horizontal de 2,70 m|5|hor240|s_hor,sen_b|A pies juntos y con cinta métrica en plano.`,
equilibrio: `
ojos30|Una pierna, ojos cerrados 30 s|1|-|equ:30|30 segundos por lado sin mover el pie.
ojos60|Una pierna, ojos cerrados 1 min|3|ojos30|equ:60|Un minuto por lado sin mover el pie.
cabeza30|Pino de cabeza 30 s|1|plk60|cab:30,pica|Lejos de la pared y con control.
cuervo10|Cuervo 10 s|1|-|cue:10|Los dos pies en el aire 10 segundos.
cuervo30|Cuervo 30 s|2|cuervo10|cue:30,ppl|30 segundos con los pies en el aire.
grulla|Grulla con brazos rectos 10 s|3|cuervo30|cue,lean|Codos bloqueados y rodillas altas.
cuer_pin|De cuervo a pino|5|cuervo30,pinl10|pre_n,cue|Sube al pino y aguanta 2 segundos.
pinp30|Pino cara a la pared 30 s|1|plk60|pin_p:30,pica|Pecho a la pared y cuerpo recto.
pinp60|Pino cara a la pared 1 min|2|pinp30|pin_p:60,pin_t|Un minuto sin bajar.
toques10|10 toques de hombro en pino|3|pinp60|pin_t:10,pin_p|10 alternos cara a la pared.
pinl3|Pino libre 3 s|2|pinp60|pin_l:5,pin_p|3 segundos quieto y sin pared.
pinl10|Pino libre 10 s|3|pinl3|pin_l:10,pin_t|10 segundos sin caminar.
pinl30|Pino libre 30 s|4|pinl10,toques10|pin_l:30,pin_t|30 segundos en una toma.
pinl60|Pino libre 1 min|5|pinl30|pin_l:60,pin_p|Un minuto en una toma.
pinc5|5 m caminando en pino|3|pinl3,toques10|pin_c,pin_t|5 metros marcados en el suelo.
pinc15|15 m caminando en pino|4|pinc5|pin_c,hspu|15 metros sin bajar.
antb20|Pino de antebrazos 20 s|2|cabeza30|ant:20,pin_p|Lejos de la pared.
escorp|Escorpión 5 s|5|antb20,puente30|ant,pue|En antebrazos y con los pies tocando la cabeza.
press1|Press a pino con piernas abiertas|5|pinl30,pancake|pre_n,com|Sin salto, desde el suelo hasta el pino.
press_l|De L-sit a pino|6|press1,lsit30|pre_n,ls|Del L-sit al pino sin tocar el suelo.
pin1m|Pino a una mano 3 s|6|pinl60|pin_1,pin_t|Una sola mano en el suelo durante 3 segundos.
rueda_l|Voltereta lateral|1|-|vol|Piernas rectas por la vertical, por un lado.
rueda_1|Voltereta lateral a una mano|3|rueda_l|vol,pin_p|Una sola mano y salida estable.
kipup|Kip-up|4|rueda_l,puente10|kip,pue|Del suelo a de pie sin ayudarte con las rodillas.
rondada|Rondada|2|rueda_l|vol,s_hor|Las dos piernas caen juntas.`,
fuerza: `
ban50|Banca 0,5 × tu peso|1|-|banca,pr_man|Pausa en el pecho y bloqueo arriba.|banca@0.5x
ban75|Banca 0,75 × tu peso|2|ban50|banca,pr_man|Pausa en el pecho y bloqueo arriba.|banca@0.75x
ban100|Banca con tu peso|3|ban75|banca,fon|Pausa en el pecho y bloqueo arriba.|banca@1x
ban125|Banca 1,25 × tu peso|4|ban100|banca,fon_l|Pausa en el pecho y bloqueo arriba.|banca@1.25x
ban150|Banca 1,5 × tu peso|5|ban125|banca,fon_l|Pausa en el pecho y bloqueo arriba.|banca@1.5x
ban200|Banca 2 × tu peso|6|ban150|banca,fon_l|Pausa en el pecho y bloqueo arriba.|banca@2x
ban100k|Banca 100 kg|4|ban75|banca,pr_man|Pesaje de los discos visible.|banca@100kg
sq75|Sentadilla 0,75 × tu peso|1|-|sen_b,gob|Cadera por debajo de la rodilla, vista lateral.|sen_b@0.75x
sq100|Sentadilla con tu peso|2|sq75|sen_b,gob|Cadera por debajo de la rodilla, vista lateral.|sen_b@1x
sq150|Sentadilla 1,5 × tu peso|3|sq100|sen_b,sen_f|Cadera por debajo de la rodilla, vista lateral.|sen_b@1.5x
sq200|Sentadilla 2 × tu peso|5|sq150|sen_b,sen_f|Cadera por debajo de la rodilla, vista lateral.|sen_b@2x
sq250|Sentadilla 2,5 × tu peso|6|sq200|sen_b,sen_f|Cadera por debajo de la rodilla, vista lateral.|sen_b@2.5x
sq140k|Sentadilla 140 kg|4|sq100|sen_b,sen_f|Pesaje de los discos visible.|sen_b@140kg
front100|Sentadilla frontal con tu peso|3|sq100|sen_f,sen_b|Codos altos y cadera por debajo de la rodilla.|sen_f@1x
ohs75|Sentadilla overhead 0,75 × tu peso|4|front100,dislo|ohs,dis|Brazos bloqueados todo el recorrido.|ohs@0.75x
dl100|Peso muerto con tu peso|1|-|pm,pmr|Espalda neutra y cadera extendida arriba.|pm@1x
dl150|Peso muerto 1,5 × tu peso|2|dl100|pm,pmr|Espalda neutra y cadera extendida arriba.|pm@1.5x
dl200|Peso muerto 2 × tu peso|3|dl150|pm,hip|Espalda neutra y cadera extendida arriba.|pm@2x
dl250|Peso muerto 2,5 × tu peso|5|dl200|pm,hip|Espalda neutra y cadera extendida arriba.|pm@2.5x
dl300|Peso muerto 3 × tu peso|6|dl250|pm,hip|Espalda neutra y cadera extendida arriba.|pm@3x
dl180k|Peso muerto 180 kg|4|dl150|pm,pmr|Pesaje de los discos visible.|pm@180kg
hip150|Hip thrust 1,5 × tu peso|2|dl100|hip,pue_g|Pausa de un segundo arriba.|hip@1.5x
hip250|Hip thrust 2,5 × tu peso|4|hip150|hip,pm|Pausa de un segundo arriba.|hip@2.5x
mil50|Press militar 0,5 × tu peso|2|ban50|militar,pr_hom|De pie y sin impulso de piernas.|militar@0.5x
mil75|Press militar 0,75 × tu peso|4|mil50|militar,pr_hom|De pie y sin impulso de piernas.|militar@0.75x
mil100|Press militar con tu peso|6|mil75|militar,hspu|De pie y sin impulso de piernas.|militar@1x
dom_l25|Dominada con +25 % de tu peso|3|dom10|dom_l,dom|Una desde brazos estirados, peso visible.|dom_l@0.25x
dom_l50|Dominada con +50 % de tu peso|5|dom_l25|dom_l,dom_q|Una desde brazos estirados, peso visible.|dom_l@0.5x
dom_l75|Dominada con +75 % de tu peso|6|dom_l50|dom_l,dom_1a|Una desde brazos estirados, peso visible.|dom_l@0.75x
fon_l50|Fondo con +50 % de tu peso|4|fondo10|fon_l,fon|Hombro por debajo del codo, peso visible.|fon_l@0.5x
fon_l100|Fondo con +100 % de tu peso|6|fon_l50|fon_l,banca|Hombro por debajo del codo, peso visible.|fon_l@1x
carg75|Cargada 0,75 × tu peso|3|dl150,front100|car,sen_f|Del suelo a los hombros y de pie.|car@0.75x
carg100|Cargada con tu peso|4|carg75|car,sen_f|Del suelo a los hombros y de pie.|car@1x
carg125|Cargada 1,25 × tu peso|5|carg100|car,sen_f|Del suelo a los hombros y de pie.|car@1.25x
arr50|Arrancada 0,5 × tu peso|4|ohs75|arr,ohs|Del suelo a la cabeza en un solo gesto.|arr@0.5x
arr75|Arrancada 0,75 × tu peso|5|arr50,carg75|arr,car|Del suelo a la cabeza en un solo gesto.|arr@0.75x
arr100|Arrancada con tu peso|6|arr75|arr,car|Del suelo a la cabeza en un solo gesto.|arr@1x`,
flex: `
punta|Tocar la punta de los pies|1|-|isq|Piernas rectas, 5 segundos.
palmas|Palmas al suelo|2|punta|isq,jef|Piernas rectas y palmas completas, 5 segundos.
cabrod|Cabeza a las rodillas|4|palmas|isq,jef|De pie, piernas rectas, frente en las espinillas.
sprof2|Sentadilla profunda 2 min|1|-|gua:120,tob|Talones en el suelo dos minutos.
sprof10|Sentadilla profunda 10 min|2|sprof2|gua:180,tob|Diez minutos en una toma, sin apoyarte.
cosaca|5 cosacas por lado|2|sprof2|cos:5,ran|Cadera al talón y talón apoyado.
rana_s|Rana con cadera al suelo|3|cosaca|ran,cos|Pelvis y pecho en el suelo 10 segundos.
splfd|Split frontal, pierna fuerte|4|punta,psoas_t|spl_f,psoas|Las dos piernas rectas y la cadera en el suelo.
splfi|Split frontal, pierna débil|4|punta,psoas_t|spl_f,psoas|Las dos piernas rectas y la cadera en el suelo.
splov|Split frontal elevado|6|splfd,splfi|spl_f,isq|Pie delantero en alto y cadera por debajo.
pancake|Pancake|4|palmas,cosaca|jef,ran|Piernas abiertas y rectas con el pecho en el suelo.
spll|Split lateral|5|rana_s,pancake|spl_l,ran|Las dos piernas rectas y la pelvis en el suelo.
psoas_t|Talón al glúteo en la pared|2|-|psoas:60|Rodilla en la base de la pared y torso vertical, por lado.
paloma_r|Paloma real|5|psoas_t,puente30|pal,psoas|Pie trasero a la cabeza con las dos manos.
splpie|Split de pie|5|splfd,ojos30|spl_f,isq|De pie y con la pierna en vertical, sin apoyo.
puente10|Puente 10 s|1|-|pue:10,dis|Cabeza en el aire y brazos casi rectos.
puente30|Puente con brazos rectos 30 s|3|puente10|pue:30,dis|Codos bloqueados y piernas rectas o casi.
puente_l|Del puente a de pie|4|puente30|pue,psoas|Te levantas sin girar ni apoyar las rodillas.
puente_c|De pie al puente y arriba|5|puente_l|pue,psoas|Bajas y subes en un mismo gesto.
dislo|Dislocación a 1,5 × hombros|2|-|dis:15|Brazos rectos en 5 seguidas, con la medida visible.
dislo1|Dislocación al ancho de hombros|5|dislo|dis,hom|Brazos rectos y manos al ancho de los hombros.
espalda|Dedos enganchados a la espalda|2|-|hom:60|Una mano por arriba y otra por abajo, en los dos lados.
tobillo|Rodilla a la pared a 12 cm|2|-|tob:15,gua|Talón pegado y cinta métrica en plano, por lado.
loto|Loto completo 1 min|3|-|pal,ran|Los dos pies sobre los muslos sin forzar las rodillas.`,
fondo: `
km1|1 km sin parar|1|-|z2:15|Reloj o app con la distancia y tú en el vídeo.
km5|5 km sin parar|2|km1|z2:35,tem|Reloj o app al terminar.
km5_30|5 km en menos de 30 min|2|km5|tem,z2|Reloj o app al terminar.
km5_25|5 km en menos de 25 min|3|km5_30|tem,ser|Reloj o app al terminar.
km5_20|5 km en menos de 20 min|5|km5_25|ser,tem|Reloj o app al terminar.
km10|10 km sin parar|3|km5|z2:60,tem|Reloj o app al terminar.
km10_50|10 km en menos de 50 min|4|km10,km5_25|tem,ser|Reloj o app al terminar.
media|Media maratón|4|km10|z2:90,tem|Reloj, app o llegada de la carrera.
maraton|Maratón|6|media|z2:120,tem|Reloj, app o llegada de la carrera.
km1_4|1 km en menos de 4 min|3|km5_30|ser,tem|Reloj o app al terminar.
km1_3|1 km en menos de 3 min|6|km1_4,km5_20|ser,tem|Reloj o app al terminar.
comba100|100 saltos de comba|1|-|cue_c|100 seguidos sin fallo.
comba500|500 saltos de comba|2|comba100|cue_c:4|500 seguidos sin fallo.
dobles1|Salto doble|2|comba100|cue_c|3 dobles en la misma tanda.
dobles25|25 dobles seguidos|4|dobles1|cue_c,s_caj|25 seguidos sin salto simple.
dobles100|100 dobles seguidos|6|dobles25|cue_c,ser|100 seguidos sin salto simple.
burp20|20 burpees sin parar|1|-|bur:20|Pecho al suelo y salto con palmada arriba.
burp50|50 burpees en 4 min|3|burp20,flex25|bur:25,ser|Cronómetro visible.
burp100|100 burpees en 8 min|5|burp50|bur:30,ser|Cronómetro visible.
remo500|500 m de remo en 1:45|3|-|rem,rem_b|Pantalla del remoergómetro al acabar.
remo2k|2 km de remo en 8 min|4|remo500|rem:10,tem|Pantalla del remoergómetro al acabar.
remo2k7|2 km de remo en 7 min|6|remo2k|rem:10,ser|Pantalla del remoergómetro al acabar.
nado50|Nadar 50 m sin parar|1|-|nad|Dos largos de 25 m seguidos.
nado1k|Nadar 1 km sin parar|4|nado50|nad:15|Reloj o alguien contando los largos.
bici50|50 km en bici|2|-|bici:90|Reloj o app al terminar.
bici100|100 km en bici|4|bici50|bici:150|Reloj o app al terminar.
murph|Murph|5|km5_30,dom10,flex50,sen100|dom:12,fl:40,tem|1,6 km, 100 dominadas, 200 flexiones, 300 sentadillas y 1,6 km.`,
rarezas: `
colg60|Colgarse 1 min|1|-|colg:60|Un minuto con las dos manos.
colg120|Colgarse 2 min|3|colg60|colg:120,colg_t|Dos minutos sin soltar.
colg1_10|Colgarse a una mano 10 s|2|colg60,dom1|colg1:10,colg|10 segundos por lado.
colg1_30|Colgarse a una mano 30 s|4|colg1_10,colg120|colg1:30,colg_t|30 segundos por lado.
toalla30|Colgarse de toallas 30 s|3|colg60|colg_t:30|Solo tela en las manos.
domtoalla|5 dominadas con toalla|4|toalla30,dom10|colg_t,dom|5 completas agarrando solo la toalla.
granj1|Granjero con tu peso, 30 s|2|-|gra:30,colg|La suma de las dos manos llega a tu peso.
granj2|Granjero con 1,5 × tu peso, 30 s|4|granj1,dl100|gra:45,pm|La suma de las dos manos llega a 1,5 × tu peso.
pinza15|Pinza de dos discos de 10 kg, 15 s|3|granj1|pin:15,gra|Dos discos lisos por fuera, 15 segundos por mano.
cuerda|Trepar una cuerda de 5 m|3|dom5|colg_t,dom|Tocar arriba y bajar con control.
cuerda_b|Trepar la cuerda sin piernas|5|cuerda,dom10|colg_t,dom_x|Solo brazos hasta arriba.
cuerda_l|Trepar la cuerda en L-sit|6|cuerda_b,lsit30|dom_x,ls|Piernas en horizontal toda la subida.
turca16|Levantada turca con 16 kg|2|plk60|tgu,plk_l|Una por lado, brazo siempre bloqueado.|tgu@16kg
turca24|Levantada turca con 24 kg|3|turca16|tgu,pr_hom|Una por lado, brazo siempre bloqueado.|tgu@24kg
turca32|Levantada turca con 32 kg|4|turca24|tgu,pr_hom|Una por lado, brazo siempre bloqueado.|tgu@32kg
turca50|Levantada turca con la mitad de tu peso|6|turca32|tgu,gra|Una por lado, brazo siempre bloqueado.|tgu@0.5x
swing100|100 swings con 24 kg en 5 min|3|-|swi,gra|Cronómetro visible.
manos0|Sentarse y levantarse sin manos|1|-|pis_c,cos|Del suelo a de pie sin manos ni rodillas.
calcetin|Calcetín y zapato a la pata coja|1|-|equ:30|Te los pones sin apoyar el pie, en los dos lados.
malab3|Malabares con 3 pelotas 30 s|2|-|mal:30|30 segundos sin que caiga ninguna.
malab4|Malabares con 4 pelotas 15 s|5|malab3|mal|15 segundos sin que caiga ninguna.
malab_f|Malabares en sentadilla profunda|4|malab3,sprof2|mal,gua|20 segundos con talones en el suelo.
vaso|Levantada turca con un vaso de agua|2|plk60|tgu,plk_l|Vaso lleno sobre el puño, sin derramar, por lado.
vert|Vuelta al mundo sin soltar la barra|3|t2b1,dom5|t2b,lim|Vuelta atrás completa en la barra hasta el apoyo.`
};

/* Base de fuerza: ejercicios fijos por patrón, en orden de preferencia. Se usan los primeros que permita el material. */
const BASE = {
  eh: ['banca', 'fon_l', 'aper', 'pr_man', 'fl'],
  ev: ['pr_gui', 'militar', 'pr_hom', 'pica'],
  th: ['rem_maq', 'paj', 'rem_b', 'rem_m', 'rem_i'],
  tv: ['dom_l', 'jalon', 'pullov', 'dom'],
  ro: ['prensa', 'bul_k', 'sen_b', 'gob', 'zan'],
  ca: ['rdl', 'cur_fem', 'pmr', 'hip', 'pue_g'],
  ai: ['cur_pol', 'tri', 'lat', 'gem', 'cur_man'],
  co: ['rod', 'rue', 'plk_l']
};
/* Core para quien ya aguanta 1 min de plancha: sustituye al de BASE y arranca con más repeticiones. */
const CORE_ALTO = ['rue', 'vup', 'giro'];
const FIJOS = { ev: 1, ai: 4 };                   /* cuántos distintos rotan por patrón; el resto, 2 */
/* Series semanales de referencia para 4 días de 60 min. 'retos' usa las de PATRONES. */
const MODOS = {
  fisico: { n: 'Físico primero', d: 'Base de fuerza completa y un bloque de reto por sesión.', plazas: 1, meta: { eh: 10, ev: 5, th: 8, tv: 8, ro: 9, ca: 8, ai: 12, co: 4, in: 0, fl: 0, re: 0, ag: 0 } },
  mixto: { n: 'Mitad y mitad', d: 'Base de fuerza y dos bloques de reto por sesión.', plazas: 2, meta: { eh: 9, ev: 4, th: 7, tv: 8, ro: 9, ca: 7, ai: 9, co: 4, in: 0, fl: 0, re: 0, ag: 0 } },
  retos: { n: 'Retos ante todo', d: 'Todo sale del árbol, sin base fija. Peor para ganar músculo.', plazas: 0, meta: null }
};
/* Pesos reales de las placas: subir de peso es pasar a la siguiente. */
const POLEA = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59, 64, 68, 73, 77, 82, 86, 91, 95, 100, 104, 109];
const PLACAS = { cur_pol: POLEA, tri: POLEA, pullov: POLEA, jalon: POLEA, aper: Array.from({ length: 20 }, (_, i) => 9 * (i + 1)), paj: Array.from({ length: 20 }, (_, i) => 9 * (i + 1)) };

const EJ = {};
EJERCICIOS_TXT.trim().split('\n').forEach(l => {
  const [id, n, p, u, s, lo, hi, eq, cue] = l.split('|');
  EJ[id] = { id, n, p, u, s: +s, lo: +lo, hi: +hi, eq: eq === '-' ? null : eq, cue };
});

const RETO = {}, RETOS = [];
RAMAS.forEach(r => {
  RETOS_TXT[r.id].trim().split('\n').forEach(l => {
    const [id, n, t, req, ejs, crit, lift] = l.split('|');
    const reto = {
      id, n, t: +t, rama: r.id, crit,
      req: req === '-' ? [] : req.split(','),
      ejs: ejs.split(',').map(x => { const [e, g] = x.split(':'); return { e, meta: g ? +g : null }; })
    };
    if (lift) {
      const [e, v] = lift.split('@');
      reto.lift = { e, v: parseFloat(v), rel: v.endsWith('x') };
    }
    RETO[id] = reto; RETOS.push(reto);
  });
});
RETOS.forEach(r => { r.abre = RETOS.filter(x => x.req.includes(r.id)).map(x => x.id); });

const NIVELES = ['', 'Inicio', 'Básico', 'Medio', 'Avanzado', 'Élite', 'Leyenda'];
const PUNTOS = [0, 10, 20, 40, 80, 160, 320];

/* Escaleras para la puesta a punto: se marca lo más alto que ya sale. */
const ESCALERAS = [
  ['Flexiones seguidas', ['flex1', 'flex10', 'flex25', 'flex50', 'flex100'], ['1', '10', '25', '50', '100']],
  ['Dominadas seguidas', ['dom1', 'dom5', 'dom10', 'dom15', 'dom20'], ['1', '5', '10', '15', '20']],
  ['Fondos en paralelas', ['fondo1', 'fondo10', 'fondo20'], ['1', '10', '20']],
  ['Sentadillas seguidas', ['sen30', 'sen100'], ['30', '100']],
  ['Pistol squats por pierna', ['pist1', 'pist5', 'pist15'], ['1', '5', '15']],
  ['Pino', ['pinp30', 'pinp60', 'pinl3', 'pinl10', 'pinl30'], ['Pared 30 s', 'Pared 1 min', 'Libre 3 s', 'Libre 10 s', 'Libre 30 s']],
  ['L-sit', ['lsit10', 'lsit30'], ['10 s', '30 s']],
  ['Press banca', ['ban50', 'ban75', 'ban100', 'ban125', 'ban150'], null],
  ['Sentadilla con barra', ['sq75', 'sq100', 'sq150', 'sq200'], null],
  ['Peso muerto', ['dl100', 'dl150', 'dl200', 'dl250'], null],
  ['Flexión de pie', ['punta', 'palmas', 'cabrod'], ['Punta de los pies', 'Palmas al suelo', 'Cabeza a rodillas']],
  ['Carrera', ['km1', 'km5', 'km5_30', 'km5_25'], ['1 km', '5 km', '5 km en 30 min', '5 km en 25 min']]
];

/* Retos vistosos para sugerir en la puesta a punto. */
const SUGERIDOS = ['dom1', 'mu1', 'pinl10', 'pist1', 'lsit10', 'splfd', 'frf3', 'hspu1', 'ban100', 'dl200', 'km5_25', 'puente30', 'df1', 'plt10', 'banf3', 'spll', 'dom_una', 'kipup'];

if (typeof module !== 'undefined') module.exports = { CORE_ALTO, BASE, FIJOS, MODOS, PLACAS, PATRONES, GRUPOS, MATERIAL, EJ, RAMAS, RETO, RETOS, NIVELES, PUNTOS, ESCALERAS, SUGERIDOS };
