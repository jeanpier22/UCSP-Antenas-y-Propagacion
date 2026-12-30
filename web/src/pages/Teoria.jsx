import { BIBLIOGRAFIA, UNIDADES } from '../data/teoria'

export default function Teoria() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Teoría</h1>
      <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
        Unidades del curso según el sílabo 2026-2, en 16 semanas. La semana 8 incluye el examen parcial y la 16 el examen final. Las diapositivas y ejercicios se publican en Moodle.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {UNIDADES.map((u) => (
          <article key={u.numero} className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
              Unidad {u.numero} · Semanas {u.semanas}
            </p>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{u.titulo}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
              {u.temas.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            <h3 className="mt-5 border-t border-slate-200 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700">
              Materiales
            </h3>
            {u.materiales.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Próximamente.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {u.materiales.map((m) => (
                  <li key={m.titulo}>
                    {m.url ? (
                      <a
                        className="font-medium text-brand-600 hover:underline dark:text-brand-300"
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {m.titulo} ↗
                      </a>
                    ) : (
                      <span className="text-slate-600 dark:text-slate-400">{m.titulo}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Bibliografía básica</h2>
        <ul className="card mt-6 space-y-2 p-6 text-sm text-slate-600 dark:text-slate-400">
          {BIBLIOGRAFIA.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
