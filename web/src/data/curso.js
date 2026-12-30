/**
 * Catalogo del curso de Antenas y Propagacion.
 *
 * Este es el UNICO archivo que hay que editar para publicar una practica:
 *   1. Copiar sus archivos a  web/public/practicas/labN/
 *   2. Cambiar  estado: 'proximamente'  por  estado: 'disponible'
 *   3. Rellenar  documento{} y descargas[]  con las rutas reales
 * Ningun componente conoce el contenido: todos leen de aqui.
 *
 * Este archivo es PUBLICO: se compila dentro del sitio y cualquiera que abra la
 * pagina puede leerlo. NO poner aqui nombres de alumnos ni notas individuales.
 * El registro por alumno vive en privado/, fuera de web/ y fuera de git.
 */

export const CURSO = {
  nombre: 'Antenas y Propagación',
  iniciales: 'AP',
  periodo: '2026-2',
  universidad: 'Universidad Católica San Pablo',
  facultad: 'Facultad de Ingeniería · Ing. Electrónica y de Telecomunicaciones',
  // TODO: confirmar el nombre del docente titular del curso.
  docente: 'Por confirmar',
  jefePractica: 'Ing. Jeanpier Ancori Sánchez',
  correoRetroalimentacion: 'jbancori@ucsp.edu.pe',
  grupos: ['IET8-1.1', 'IET8-1.2'],
}

/**
 * Cronograma de laboratorio, segun las semanas publicadas en el Moodle del
 * grupo IET8-1.1 (2026-2). Las semanas que no constan alli no se rellenan, y
 * las fechas sin confirmar van en null ("Por confirmar").
 */
export const CRONOGRAMA = [
  { semana: 1, tema: 'Parámetros de antena e introducción a HFSS', fecha: null },
  { semana: 2, tema: 'Polarización de una antena', fecha: '27 de agosto', practica: 'lab1' },
  { semana: 3, tema: 'Líneas de transmisión microstrip', fecha: null, practica: 'lab2' },
  { semana: '4 y 5', tema: 'Diseño y análisis de una antena dipolo', fecha: null, practica: 'lab3' },
  { semana: 8, tema: 'Antena microstrip (patch)', fecha: null, practica: 'lab5' },
  { semana: 13, tema: 'Array de antenas', fecha: null, practica: 'lab4' },
]

/**
 * Practicas de laboratorio.
 *
 * Forma de cada entrada: ver lab1 mas abajo. Mientras  estado sea
 * 'proximamente', la ficha se dibuja apagada y no enlaza a ninguna parte; el
 * PDF no hace falta hasta ese momento.
 */
export const PRACTICAS = [
  {
    id: 'lab1',
    numero: 1,
    titulo: 'Polarización de una antena',
    subtitulo: 'Primera unidad · Parámetros de antenas',
    estado: 'disponible',
    duracion: '2 horas',
    resumen:
      'Simulación de una antena de polarización circular en Ansys HFSS. Se revisan S11, el diagrama de radiación en 3D, el Axial Ratio y el Polarization Ratio, y se cierra descomponiendo el vector de campo eléctrico en 2D para corroborar si la polarización es circular o elíptica.',
    objetivos: [
      'Simular una antena de polarización circular en Ansys HFSS.',
      'Determinar la frecuencia de resonancia y la impedancia a partir del S11.',
      'Ubicar la zona de mayor ganancia en el patrón de radiación 3D e identificar los ángulos theta y phi de interés.',
      'Analizar el Axial Ratio en esas zonas y deducir el tipo de polarización de la antena.',
      'Definir el sentido de rotación del campo eléctrico (RHCP o LHCP) con el Polarization Ratio.',
      'Descomponer el vector de campo eléctrico en sus componentes x e y para corroborar el tipo de polarización.',
    ],
    temas: [
      'Ansys HFSS',
      'Polarización circular',
      'S11',
      'Diagrama de radiación 3D',
      'Axial Ratio',
      'Polarization Ratio',
      'RHCP / LHCP',
      'Campo eléctrico',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/lab1/Practica_1.pdf',
      paginas: 6,
      peso: '116 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/lab1/Practica_1.pdf',
        nombre: 'Practica_1_Polarizacion_de_una_antena.pdf',
        tipo: 'PDF',
        peso: '116 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/lab1/Practica_1_LaTeX.zip',
        nombre: 'Practica_1_LaTeX.zip',
        tipo: 'TEX',
        peso: '42 KB',
        destacado: false,
      },
    ],
  },
  {
    id: 'lab2',
    numero: 2,
    titulo: 'Líneas de transmisión microstrip',
    subtitulo: 'Primera unidad · Semana 3',
    // Las tres tablas de la seccion IV van vacias a proposito: las levanta el
    // alumno con sus propias simulaciones. No son un dato que falte.
    estado: 'disponible',
    duracion: '2 horas',
    resumen:
      'Dos partes con insumos distintos. Primero se justifican físicamente los parámetros S de una línea microstrip de dos puertos, entregados de la simulación hecha en clase. Después el alumno corre nueve simulaciones propias —tres sustratos Rogers por tres anchos de pista—, completa las tablas y sustenta con esos datos qué sustrato conviene para una línea de alta impedancia con el menor ancho posible.',
    objetivos: [
      'Justificar físicamente los valores de S11, S22, S12 y S21 en términos de reflexión, transmisión y adaptación de los puertos.',
      'Obtener por simulación, para tres sustratos y tres anchos de pista, la permitividad efectiva y la impedancia característica de la línea.',
      'Analizar sobre esos resultados propios cómo influyen el sustrato dieléctrico y el ancho de pista.',
      'Identificar tendencias en un conjunto de resultados de simulación y formular un criterio de selección de sustrato.',
      'Sustentar técnicamente una decisión de diseño usando exclusivamente la evidencia disponible.',
    ],
    temas: [
      'Línea microstrip',
      'Parámetros S',
      'Reflexión y transmisión',
      'Adaptación de puertos',
      'Impedancia característica',
      'Permitividad efectiva',
      'Rogers RO3003 / RO3006 / RO3010',
      'Ansys HFSS',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/lab2/Practica_2.pdf',
      paginas: 3,
      peso: '107 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/lab2/Practica_2.pdf',
        nombre: 'Practica_2_Lineas_de_transmision_microstrip.pdf',
        tipo: 'PDF',
        peso: '107 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/lab2/Practica_2_LaTeX.zip',
        nombre: 'Practica_2_LaTeX.zip',
        tipo: 'TEX',
        peso: '45 KB',
        destacado: false,
      },
    ],
  },
  {
    id: 'lab3',
    numero: 3,
    titulo: 'Antena dipolo',
    subtitulo: 'Segunda unidad · Antenas lineales',
    estado: 'disponible',
    duracion: '2 horas',
    resumen:
      'Diseño y simulación de un dipolo de media longitud de onda en Ansys HFSS. Se calculan las dimensiones a partir de la frecuencia de trabajo y luego se extraen y comentan los parámetros de la antena simulada: S11, Port Zo, impedancia de entrada, diagrama de Smith, patrón de radiación en 3D y polarización.',
    objetivos: [
      'Simulación y construcción de un dipolo a una frecuencia específica.',
      'Análisis de las características del dipolo.',
    ],
    temas: [
      'Dipolo de media onda',
      'Ansys HFSS',
      'S11',
      'Port Zo',
      'Impedancia de entrada',
      'Diagrama de Smith',
      'Patrón de radiación 3D',
      'Polarización',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/lab3/Practica_3.pdf',
      paginas: 10,
      peso: '545 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/lab3/Practica_3.pdf',
        nombre: 'Practica_3_Antena_dipolo.pdf',
        tipo: 'PDF',
        peso: '545 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/lab3/Practica_3_LaTeX.zip',
        nombre: 'Practica_3_LaTeX.zip',
        tipo: 'TEX',
        peso: '558 KB',
        destacado: false,
      },
    ],
  },
  {
    id: 'lab4',
    numero: 6,
    titulo: 'Simulación de un array de antenas',
    subtitulo: 'Arrays de antenas',
    estado: 'disponible',
    duracion: 'Reporte individual',
    // Herramienta asociada: la ficha de la practica la enlaza (ruta interna).
    herramienta: {
      etiqueta: 'Abrir la calculadora de array lineal',
      titulo: 'Calculadora de array lineal',
      detalle:
        'Escribe la frecuencia, la separación y N, y obtén paso a paso los máximos, ceros y lóbulos para compararlos con tus cortes de HFSS.',
      ruta: '/calculadora',
    },
    resumen:
      'Simulación en Ansys HFSS de un array lineal de dipolos con la herramienta create array. Se obtienen S11, Port Zo, impedancia, diagrama de Smith, patrón de radiación y polarización, se parametriza la separación entre los dipolos y se implementa un array de 4 elementos que se compara con una sola antena patch.',
    objetivos: [
      'Simular un array de antenas en Ansys HFSS y sus herramientas para generar arrays.',
      'Obtener los parámetros de simulación del array.',
      'Analizar el efecto de la separación entre los dipolos en el patrón de radiación.',
      'Implementar un array de 4 elementos y compararlo con una sola antena.',
    ],
    temas: [
      'Array de antenas',
      'Ansys HFSS',
      'S11',
      'Diagrama de Smith',
      'Patrón de radiación',
      'Polarización',
      'Microstrip',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/lab4/Practica_6.pdf',
      paginas: 6,
      peso: '140 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/lab4/Practica_6.pdf',
        nombre: 'Practica_6_Array_de_antenas.pdf',
        tipo: 'PDF',
        peso: '140 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/lab4/Practica_6_LaTeX.zip',
        nombre: 'Practica_6_LaTeX.zip',
        tipo: 'TEX',
        peso: '101 KB',
        destacado: false,
      },
    ],
  },
  {
    id: 'lab5',
    numero: 5,
    titulo: 'Antena microstrip (patch)',
    subtitulo: 'Tercera unidad · Antenas planares',
    estado: 'disponible',
    duracion: 'Grupos de 2 integrantes',
    resumen:
      'Simulación de una antena planar microstrip a una frecuencia específica y análisis de sus características eléctricas, con un estudio paramétrico.',
    objetivos: [
      'Simular una antena planar (microstrip) a una frecuencia específica.',
      'Analizar sus características eléctricas.',
    ],
    temas: [
      'Antena patch',
      'Microstrip',
      'Ansys HFSS',
      'S11',
      'Impedancia',
      'Estudio paramétrico',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/lab5/Practica_5.pdf',
      paginas: 8,
      peso: '370 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/lab5/Practica_5.pdf',
        nombre: 'Practica_5_Antena_patch.pdf',
        tipo: 'PDF',
        peso: '370 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/lab5/Practica_5_LaTeX.zip',
        nombre: 'Practica_5_LaTeX.zip',
        tipo: 'TEX',
        peso: '335 KB',
        destacado: false,
      },
    ],
  },
  {
    id: 'loop',
    numero: 4,
    titulo: 'Antena de lazo (loop)',
    subtitulo: 'Segunda unidad · Antenas lineales',
    estado: 'disponible',
    duracion: 'Por confirmar',
    resumen:
      'Simulación de una antena de lazo a una frecuencia específica y análisis de sus características eléctricas, comparando lo simulado con lo medido.',
    objetivos: [
      'Simular una antena de lazo a una frecuencia específica.',
      'Analizar sus características eléctricas.',
    ],
    temas: [
      'Antena de lazo',
      'Ansys HFSS',
      'S11',
      'Port Zo',
      'Diagrama de Smith',
      'Patrón de radiación',
    ],
    documento: {
      // Visor principal embebido en la pagina
      src: 'practicas/loop/Practica_4.pdf',
      paginas: 8,
      peso: '163 KB',
    },
    descargas: [
      {
        etiqueta: 'Práctica en PDF',
        detalle: 'Guía de laboratorio para imprimir o completar en digital',
        archivo: 'practicas/loop/Practica_4.pdf',
        nombre: 'Practica_4_Antena_de_lazo.pdf',
        tipo: 'PDF',
        peso: '163 KB',
        destacado: true,
      },
      {
        etiqueta: 'Fuente LaTeX',
        detalle: 'Archivos .tex, estilo e imágenes para recompilar (XeLaTeX)',
        archivo: 'practicas/loop/Practica_4_LaTeX.zip',
        nombre: 'Practica_4_LaTeX.zip',
        tipo: 'TEX',
        peso: '117 KB',
        destacado: false,
      },
    ],
  },
].sort((a, b) => a.numero - b.numero)

export const getPractica = (id) => PRACTICAS.find((p) => p.id === id)
