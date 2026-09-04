import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NoEncontrado() {
  return (
    <div className="mx-auto grid max-w-xl place-items-center px-5 py-28 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
        <Compass className="h-7 w-7" />
      </span>
      <h1 className="mt-6 text-2xl font-extrabold text-slate-900 dark:text-white">
        Esta página no existe
      </h1>
      <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">
        El enlace puede estar mal escrito o apuntar a material que todavía no se ha publicado.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift"
      >
        Volver al inicio
      </Link>
    </div>
  )
}
