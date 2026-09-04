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
 * Cronograma del curso.
 *
 * Vacio a proposito: todavia no estan fijadas todas las fechas. El componente
 * que lo dibuja se oculta solo mientras el arreglo este vacio, asi que para
 * activarlo basta rellenarlo, sin tocar ningun componente:
 *
 *   { semana: 2, tema: 'Polarización y parámetros de antena',
 *     fecha: '27 de agosto', estado: 'completada' }
 *
 * estado: 'completada' | 'encurso' | 'programada'
 */
export const CRONOGRAMA = []

/**
 * Practicas de laboratorio.
 *
 * Vacio hasta que exista la primera guia compilada. Forma de cada entrada:
 *
 *   {
 *     id: 'lab1', numero: 1,
 *     titulo: '...', subtitulo: '...',
 *     estado: 'proximamente',        // 'disponible' | 'proximamente'
 *     duracion: '2 horas',
 *     resumen: '...',
 *     objetivos: ['...'],
 *     temas: ['...'],
 *     documento: { archivo: './practicas/lab1/Practica_1.pdf', paginas: 8 },
 *     descargas: [{ nombre: '...', archivo: './practicas/lab1/...', tipo: 'pdf' }],
 *   }
 */
export const PRACTICAS = []
