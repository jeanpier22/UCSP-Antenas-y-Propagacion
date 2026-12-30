import { Link } from 'react-router-dom'
import PracticaCard from '../components/PracticaCard'
import { CRONOGRAMA, PRACTICAS } from '../data/curso'

export default function Laboratorio() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Laboratorio</h1>
      <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
        Guías de práctica, material descargable y cronograma de las sesiones.
      </p>
      <Link
        to="/calculadora"
        className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
      >
        Calculadora de array lineal →
      </Link>

      {/* -------------------------------------------------------- practicas */}
      {PRACTICAS.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Prácticas
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {PRACTICAS.map((p, i) => (
              <PracticaCard key={p.id} practica={p} indice={i} />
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
                      {/* Sin fecha confirmada se dice, no se deja el hueco en
                          blanco: el alumno no debe deducir una fecha del vacio. */}
                      {c.fecha ?? <span className="italic text-slate-400">Por confirmar</span>}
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
