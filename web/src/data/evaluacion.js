/**
 * Esquema de calificacion del curso.
 *
 * Este archivo es PUBLICO: se compila dentro del sitio y cualquiera que abra la
 * pagina puede leerlo. No poner aqui nombres de alumnos ni notas individuales.
 * El registro por alumno se lleva en privado/, fuera de web/ y fuera de git, y
 * llega a la pagina de Calificaciones por notas.json, que tampoco se publica.
 *
 * Lo que hay aqui es el CONTRATO con el alumno: como se compone su nota. Debe
 * coincidir con privado/tareas.csv, que es lo que el tablero calcula de verdad.
 *
 * Cada seccion se oculta sola cuando su arreglo esta vacio, igual que hace
 * CRONOGRAMA en curso.js. Para activar una, basta rellenarla.
 */

// Como se llega a la nota final. Cada nota vale lo mismo: se promedian.
export const NOTAS = [
  {
    numero: 1,
    titulo: 'Actividades de clase',
    detalle:
      'Promedio de tres tareas cortas. Las tres juntas pesan lo mismo que un laboratorio, ' +
      'de modo que ninguna sola decide la nota.',
    tareas: [
      {
        etiqueta: 'Tarea 1',
        titulo: 'Polarización y parámetros de antena',
        semana: 2,
        detalle: 'Simulación en HFSS (10 puntos) + formulario (10 puntos).',
      },
      {
        etiqueta: 'Tarea 2',
        titulo: 'Práctica de laboratorio — Polarización',
        semana: 2,
        detalle: null,
      },
      {
        etiqueta: 'Tarea 3',
        titulo: 'Práctica de laboratorio — Líneas de transmisión',
        semana: 3,
        detalle: null,
      },
    ],
  },
  {
    numero: 2,
    titulo: 'Laboratorio de antena dipolo',
    detalle: null,
    tareas: [{ etiqueta: 'Dipolo', titulo: 'Laboratorio de antena dipolo', semana: null, detalle: null }],
  },
  {
    numero: 3,
    titulo: 'Laboratorio de antena loop',
    detalle: null,
    tareas: [{ etiqueta: 'Loop', titulo: 'Laboratorio de antena loop', semana: null, detalle: null }],
  },
]

// Criterios que el alumno tiene derecho a conocer de antemano, porque son los
// que se aplican al corregir y los que se citan si reclama.
export const CRITERIOS = [
  'Cada nota se califica sobre 20. La nota final es el promedio de las tres.',
  'Una tarea no rendida cuenta como cero en el promedio de su nota.',
  'Si una actividad se corrige sobre un puntaje distinto de 20, se escala. La ' +
    'escala se anuncia junto con la actividad, nunca después de corregir.',
  'Si se entrega más de una vez la misma actividad, vale la entrega con menor nota.',
  'Cualquier bonificación por un error en el enunciado se aplica a todos los que ' +
    'entregaron, sin superar el puntaje máximo, y queda registrada con su motivo.',
]

// Fechas de evaluacion. Vacio mientras no esten confirmadas.
export const FECHAS = []
