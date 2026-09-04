import { Link } from 'react-router-dom'
import { CalendarDays, FlaskConical, Radio, Scale } from 'lucide-react'
import { CRONOGRAMA, CURSO, PRACTICAS } from '../data/curso'
import { NOTAS } from '../data/evaluacion'

/**
 * Portada del curso.
 *
 * Igual que en los otros cursos, ningun bloque conoce contenido concreto: las
 * practicas salen de PRACTICAS y el cronograma de CRONOGRAMA, y cada seccion se
 * oculta sola mientras su arreglo este vacio. Publicar material es rellenar
 * curso.js, no tocar este archivo.
 */

function Tarjeta({ icono: Icono, titulo, texto, a, cta, tono }) {
  return (
    <div className="card flex flex-col p-6">
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${tono}`}>
        <Icono className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-bold text-slate-900 dark:text-white">{titulo}</h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {texto}
      </p>
      {a && (
        <Link
          to={a}
          className="mt-4 text-sm font-semibold text-brand-600 transition hover:text-brand-700 hover:underline dark:text-brand-300"
        >
          {cta} →
        </Link>
      )}
    </div>
  )
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:px-12">
      {/* ------------------------------------------------------------ portada */}
      <section className="animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-200">
          <Radio className="h-3.5 w-3.5" />
          {CURSO.periodo} · {CURSO.grupos.join(' y ')}
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          {CURSO.nombre}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
          Material de laboratorio del curso: guías de práctica, simulaciones y el esquema con el que
          se califica. {CURSO.facultad}.
        </p>
      </section>

      {/* --------------------------------------------------------- accesos */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Tarjeta
          icono={Scale}
          titulo="Cómo se califica"
          texto={`La nota final es el promedio de ${NOTAS.length} notas, cada una sobre 20. La página explica qué entra en cada una y con qué criterios se corrige.`}
          a="/calificaciones"
          cta="Ver el esquema"
          tono="bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300"
        />
        <Tarjeta
          icono={FlaskConical}
          titulo="Prácticas de laboratorio"
          texto={
            PRACTICAS.length === 0
              ? 'Todavía no hay guías publicadas. Aparecerán aquí en cuanto estén compiladas, con su PDF y sus archivos descargables.'
              : `${PRACTICAS.length} prácticas disponibles con guía en PDF y material descargable.`
          }
          tono="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
        />
        <Tarjeta
          icono={CalendarDays}
          titulo="Cronograma"
          texto={
            CRONOGRAMA.length === 0
              ? 'Las fechas de las sesiones se publicarán cuando estén confirmadas con el docente.'
              : `${CRONOGRAMA.length} semanas programadas.`
          }
          tono="bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300"
        />
      </div>

      {/* -------------------------------------------------------- practicas */}
      {PRACTICAS.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Prácticas
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {PRACTICAS.map((p) => (
              <article key={p.id} className="card p-6">
                <span className="text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-300">
                  Práctica {p.numero}
                </span>
                <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {p.resumen}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* -------------------------------------------------------- cronograma */}
      {CRONOGRAMA.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Cronograma
          </h2>
          <div className="card mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {CRONOGRAMA.map((c) => (
                  <tr key={c.semana}>
                    <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">
                      S{c.semana}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                      {c.tema ?? 'Por confirmar'}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 dark:text-slate-400">
                      {c.fecha}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
