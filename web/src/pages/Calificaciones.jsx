import { Fragment, useEffect, useState } from 'react'
import { CheckCircle2, ClipboardList, Lock, Scale, ShieldAlert, Info } from 'lucide-react'
import { CURSO } from '../data/curso'
import { CRITERIOS, FECHAS, NOTAS } from '../data/evaluacion'

/**
 * Calificaciones.
 *
 * La MISMA pagina sirve para el alumno y para el docente, y lo que cambia es si
 * encuentra o no el archivo de datos:
 *
 *   - Sin  notas.json  -> esquema de evaluacion. Es lo que ve cualquiera que
 *     abra el sitio publicado, porque ese archivo esta en .gitignore y nunca
 *     llega a GitHub Pages.
 *   - Con  notas.json  -> ademas, el tablero completo con los 23 alumnos. Solo
 *     ocurre en la maquina del docente, tras correr exportar_notas.py.
 *
 * Asi no existe una version "secreta" de la pagina que se pueda publicar por
 * descuido: lo que no se publica es el dato, no el codigo.
 *
 * Aqui NO se calcula ninguna nota. Los numeros vienen ya resueltos de
 * calculo.py, que es la misma fuente que usa el tablero local. Reimplementar la
 * formula en JavaScript acabaria dando dos notas distintas para el mismo alumno.
 */

// Coma decimal, como en el resto del curso: 7.5 -> "7,5"
const num = (n) =>
  n === null || n === undefined ? '' : String(Math.round(n * 100) / 100).replace('.', ',')

function Bloque({ icono: Icono, titulo, descripcion, tono, children }) {
  return (
    <section className="card p-6 sm:p-7">
      <div className="flex gap-4">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-none ${tono}`}>
          <Icono className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-slate-900 dark:text-white">{titulo}</h2>
          {descripcion && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {descripcion}
            </p>
          )}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------- esquema (siempre visible) */

function Esquema() {
  return (
    <div className="mt-10 grid gap-5">
      <Bloque
        icono={Scale}
        titulo="Cómo se llega a la nota final"
        descripcion={`Las ${NOTAS.length} notas valen lo mismo y se promedian. Cada una se califica sobre 20.`}
        tono="bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300"
      >
        <p className="rounded-none bg-slate-50 px-4 py-3 text-center font-mono text-sm font-semibold text-slate-900 dark:bg-slate-800 dark:text-white">
          Nota final = ( {NOTAS.map((n) => `Nota ${n.numero}`).join(' + ')} ) / {NOTAS.length}
        </p>

        <ul className="mt-5 grid gap-4">
          {NOTAS.map((n) => (
            <li key={n.numero} className="rounded-none border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="rounded-none bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200">
                  Nota {n.numero}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{n.titulo}</span>
              </div>
              {n.detalle && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {n.detalle}
                </p>
              )}
              <ul className="mt-3 grid gap-1.5">
                {n.tareas.map((t) => (
                  <li key={t.etiqueta} className="flex flex-wrap gap-x-2 text-sm">
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.etiqueta}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{t.titulo}</span>
                    {t.semana && (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        · semana {t.semana}
                      </span>
                    )}
                    {t.detalle && (
                      <span className="w-full text-xs text-slate-500 dark:text-slate-400">
                        {t.detalle}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Bloque>

      {CRITERIOS.length > 0 && (
        <Bloque
          icono={ClipboardList}
          titulo="Criterios de corrección"
          descripcion="Se anuncian antes de calificar, no después."
          tono="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
        >
          <ul className="grid gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {CRITERIOS.map((c) => (
              <li key={c} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </Bloque>
      )}

      {FECHAS.length > 0 && (
        <Bloque
          icono={ClipboardList}
          titulo="Fechas de evaluación"
          tono="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
        >
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {FECHAS.map((f) => (
                <tr key={f.evento}>
                  <td className="py-3 pr-4 align-top font-semibold text-slate-900 dark:text-white">
                    {f.evento}
                    <span className="mt-0.5 block font-normal text-slate-500 dark:text-slate-400">
                      {f.fecha}
                    </span>
                  </td>
                  <td className="py-3 align-top text-slate-600 dark:text-slate-400">{f.contenido}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Bloque>
      )}
    </div>
  )
}

/* ------------------------------------------------- tablero (solo en local) */

const th = 'border-b-2 border-slate-200 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400'
const td = 'border-b border-slate-100 px-2 py-1.5 text-center tabular-nums dark:border-slate-800'

function Celda({ alumno, act }) {
  const crudo = alumno.crudos[act.id]
  if (crudo === undefined)
    return (
      <td className={`${td} text-slate-300 dark:text-slate-600`} title="Sin registrar">
        ·
      </td>
    )

  const valor = alumno.valores[act.id]
  const lleno = act.crudo && crudo >= act.crudo
  const color = crudo === 0 ? 'text-rose-600 dark:text-rose-400' : lleno ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''
  const escalada = act.factor !== 1

  return (
    <td
      className={`${td} ${color}`}
      title={escalada ? `${num(crudo)} de ${num(act.crudo)} corregidos, valen ${num(valor)} de ${num(act.efectivo)}` : undefined}
    >
      {escalada ? (
        <>
          {num(crudo)} <span className="text-[0.86em] opacity-60">({num(valor)})</span>
        </>
      ) : (
        num(valor)
      )}
    </td>
  )
}

function Tabla({ grupo, alumnos, notas, formula, divisor }) {
  const promedio = alumnos.reduce((s, a) => s + a.final, 0) / (alumnos.length || 1)

  return (
    <section className="card overflow-hidden p-5 sm:p-6">
      <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-bold text-slate-900 dark:text-white">{grupo}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {alumnos.length} alumnos · nota final promedio {num(promedio)} de 20, provisional: lo no
          rendido cuenta 0
        </span>
      </h3>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th rowSpan={3} className={`${th} text-left`}>
                Alumno
              </th>
              {notas.map((n) => (
                <th
                  key={n.numero}
                  colSpan={
                    n.tareas.reduce((s, t) => s + t.actividades.length + 1, 0) + (n.promedia ? 1 : 0)
                  }
                  title={n.titulos}
                  className="border-b border-slate-200 bg-slate-100 px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-brand-300"
                >
                  Nota {n.numero}
                  {n.sellada && <Lock className="ml-1 inline h-3 w-3" aria-label="sellada" />}
                </th>
              ))}
              <th rowSpan={3} className={`${th} border-l-2 border-brand-500 text-brand-700 dark:text-brand-300`} title={`( ${formula} ) / ${divisor}`}>
                Nota
                <br />
                final
              </th>
            </tr>
            <tr>
              {notas.map((n) => (
                <Fragment key={n.numero}>
                  {n.tareas.map((t) => (
                    <th
                      key={t.tarea}
                      colSpan={t.actividades.length + 1}
                      title={t.titulo}
                      className="border-b border-l border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                    >
                      {t.etiqueta}
                    </th>
                  ))}
                  {n.promedia && (
                    <th
                      key={`p${n.numero}`}
                      rowSpan={2}
                      title={`Nota ${n.numero} = promedio de ${n.titulos}`}
                      className={`${th} border-l border-slate-200 bg-slate-100 dark:bg-slate-800`}
                    >
                      Nota {n.numero}
                      <span className="block font-normal normal-case opacity-70">promedio</span>
                    </th>
                  )}
                </Fragment>
              ))}
            </tr>
            <tr>
              {notas.flatMap((n) =>
                n.tareas.flatMap((t) => [
                  ...t.actividades.map((a) => (
                    <th key={a.id} className={`${th} ${a.efectivo ? '' : 'opacity-50'}`} title={a.actividad}>
                      {a.columna}
                      {a.sellada && <Lock className="ml-1 inline h-3 w-3" aria-label="sellada" />}
                      <span className="block font-normal normal-case opacity-70">
                        {a.efectivo ? `sobre ${num(a.efectivo)}` : 'por definir'}
                        {a.factor !== 1 && ` ×${num(a.factor)}`}
                      </span>
                    </th>
                  )),
                  <th key={`s${t.tarea}`} className={`${th} bg-slate-50 dark:bg-slate-800/60`}>
                    Σ
                    <span className="block font-normal normal-case opacity-70">
                      {t.completa ? `de ${num(t.tope)}` : t.tope ? `de ${num(t.tope)}+` : '—'}
                    </span>
                  </th>,
                ]),
              )}
            </tr>
          </thead>
          <tbody>
            {alumnos.map((al) => (
              <tr key={al.nombre} className="hover:bg-brand-50/60 dark:hover:bg-brand-950/40">
                <th scope="row" className="whitespace-nowrap border-b border-slate-100 py-1.5 pr-4 text-left font-medium text-slate-800 dark:border-slate-800 dark:text-slate-200">
                  {al.nombre
                    .toLowerCase()
                    .replace(/(^|\s)\S/g, (c) => c.toUpperCase())}
                </th>
                {notas.flatMap((n) => [
                  ...n.tareas.flatMap((t) => [
                    ...t.actividades.map((a) => <Celda key={a.id} alumno={al} act={a} />),
                    <td key={`s${t.tarea}`} className={`${td} bg-slate-50 font-semibold dark:bg-slate-800/60`}>
                      {al.tareas[t.tarea].rendida ? num(al.tareas[t.tarea].suma) : <span className="text-slate-300 dark:text-slate-600">·</span>}
                    </td>,
                  ]),
                  ...(n.promedia
                    ? [
                        <td key={`p${n.numero}`} className={`${td} border-l border-slate-200 bg-slate-100 font-bold dark:border-slate-700 dark:bg-slate-800`}>
                          {num(al.notas[n.numero])}
                        </td>,
                      ]
                    : []),
                ])}
                <td
                  className={`${td} border-l-2 border-brand-500 text-base font-bold text-brand-700 dark:text-brand-300`}
                  title={`( ${formula} ) / ${divisor} · ${al.rendidas} de ${al.total_tareas} tareas rendidas`}
                >
                  {al.provisional && (
                    <span className="font-normal opacity-50" title="Provisional: faltan tareas por rendir">
                      ~
                    </span>
                  )}
                  {num(al.final)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ pagina */

export default function Calificaciones() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // Un 404 aqui no es un error: es el caso normal en el sitio publicado.
    fetch(`${import.meta.env.BASE_URL}notas.json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => {
        setDatos(d && d.grupos ? d : null)
        setCargando(false)
      })
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Calificaciones
      </h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-400">
        Cómo se compone la nota de{' '}
        <strong className="text-slate-800 dark:text-slate-200">{CURSO.nombre}</strong> ({CURSO.periodo}).
        Las notas individuales no se publican en este sitio: se consultan con el jefe de práctica,{' '}
        {CURSO.jefePractica}.
      </p>

      {!cargando && datos && (
        <>
          {datos.alterados?.length > 0 && (
            <div className="mt-8 flex gap-4 rounded-none border border-rose-300 bg-rose-50 p-5 dark:border-rose-800 dark:bg-rose-950/40">
              <ShieldAlert className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <p className="text-sm leading-relaxed text-rose-800 dark:text-rose-200">
                Los puntajes de <strong>{datos.alterados.join(', ')}</strong> cambiaron sin pasar por
                el candado. Estos números no son de fiar.
              </p>
            </div>
          )}

          <div className="mt-8 flex gap-4 rounded-none border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/40">
            <Info className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-200">
              <strong>Vista local del docente.</strong> Estás viendo{' '}
              <code className="rounded-none bg-amber-100 px-1 dark:bg-amber-900">web/public/notas.json</code>,
              que existe solo en esta máquina y está excluido de git. El sitio publicado no lo tiene y
              muestra únicamente el esquema de abajo.
            </p>
          </div>

          <div className="mt-6 grid gap-5">
            {Object.entries(datos.grupos).map(([grupo, alumnos]) => (
              <Tabla
                key={grupo}
                grupo={grupo}
                alumnos={alumnos}
                notas={datos.notas}
                formula={datos.formula}
                divisor={datos.divisor}
              />
            ))}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>·</strong> = sin registrar; cuenta como 0 en el promedio, pero no se escribe el 0.
            {' '}<strong>~</strong> = nota provisional, faltan tareas por rendir.{' '}
            <strong>3 (7,5)</strong> = 3 puntos corregidos que valen 7,5 en la tarea.{' '}
            <Lock className="inline h-3 w-3" /> = cerrada y sellada.
          </p>
        </>
      )}

      <Esquema />
    </div>
  )
}
