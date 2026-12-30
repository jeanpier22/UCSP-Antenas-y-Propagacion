/**
 * Contenidos de teoria, tomados del silabo 2026-2 (seccion 7). Las semanas
 * saltan la 8 y la 16, que son de examenes.
 * Archivo PUBLICO: se compila dentro del sitio.
 */
export const UNIDADES = [
  {
    numero: 1,
    titulo: 'Parámetros de las antenas',
    semanas: '1 a 4',
    temas: ['Introducción a la teoría de antenas', 'Tipos de antenas', 'Mecanismos de radiación', 'Parámetros de la antena', 'Mediciones de antenas'],
    materiales: [
      { titulo: 'Introducción a las antenas' },
      { titulo: 'Parámetros de antenas' },
      { titulo: 'Charla de C. Balanis: educación electromagnética y tecnología de antenas', url: 'https://drive.google.com/file/d/1yjyfNWbU7LFuZPmBfuRnxUVtSB_NsH7U/view' },
    ],
  },
  {
    numero: 2,
    titulo: 'Antenas primarias',
    semanas: '5 y 6',
    temas: ['Dipolo', 'Monopolo', 'Antenas de lazo'],
    materiales: [
      { titulo: 'Antenas lineales: dipolo' },
      { titulo: 'Problemas de dipolos' },
      { titulo: 'Antenas de lazo' },
      { titulo: 'Ejercicios de antenas de lazo' },
    ],
  },
  {
    numero: 3,
    titulo: 'Arreglos de antenas',
    semanas: '7 y 8',
    temas: ['Arrays lineales, planares y circulares', 'Síntesis de arreglos'],
    materiales: [
      { titulo: 'Array de antenas' },
      { titulo: 'Ejercicios de array' },
    ],
  },
  {
    numero: 4,
    titulo: 'Antenas planares',
    semanas: '9 y 10',
    temas: ['Antenas patch rectangulares y circulares', 'Características de las antenas patch', 'Arrays y redes de alimentación'],
    materiales: [
      { titulo: 'Antenas planares' },
      { titulo: 'Ejercicios de antenas planares' },
    ],
  },
  {
    numero: 5,
    titulo: 'Antenas de apertura',
    semanas: '11 y 12',
    temas: ['Antena tipo horn', 'Antenas de apertura'],
    materiales: [
      { titulo: 'Antenas de apertura' },
      { titulo: 'Video: antenas de apertura', url: 'https://youtu.be/q3ZC0inB0Jw' },
    ],
  },
  {
    numero: 6,
    titulo: 'Propagación de ondas',
    semanas: '13 y 14',
    temas: ['Modelos en espacio libre y entornos urbanos', 'Pérdidas por trayectoria, difracción y reflexión', 'Propagación en radiofrecuencia y microondas', 'Impacto en 5G, satélite y comunicaciones móviles'],
    materiales: [],
  },
]

export const BIBLIOGRAFIA = [
  'C. A. Balanis, Antenna Theory: Analysis and Design, 3ª ed., Wiley, 2005.',
  'E. G. San Román, P. R. Castillo y otros, Aplicaciones y Teoría de Ingeniería de Microondas, 2014.',
  'J. M. Hernando Rábanos, Transmisión por radio, 6ª ed., 2008.',
]
