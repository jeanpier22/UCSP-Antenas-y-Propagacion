import { Link } from 'react-router-dom'
import { BookOpen, FlaskConical, Scale } from 'lucide-react'
import { CURSO } from '../data/curso'
import { NOTAS } from '../data/evaluacion'

/**
 * Portada del curso: foto con el logo, el nombre del curso y los accesos a
 * Teoría y Laboratorio.
 *
 * Foto: "SEST at La Silla at sunset", ESO / Iztok Boncina, CC BY 4.0. La
 * licencia exige mostrar el credito; no quitarlo mientras se use la foto.
 */

const archivo = (nombre) => `${import.meta.env.BASE_URL}${nombre}`

const boton =
  'inline-flex items-center justify-center gap-2 rounded-none border px-7 py-3 text-sm font-semibold uppercase tracking-wider transition'

export default function Home() {
  return (
    <div>
      {/* ------------------------------------------------------------ portada */}
      <section className="relative animate-fade-up overflow-hidden border-b-4 border-brand-600">
        <img
          src={archivo('portada.jpg')}
          alt="Radiotelescopio en la cima de un cerro al atardecer"
          className="absolute inset-0 h-full w-full object-cover sm:origin-[0%_0%] sm:scale-[1.45]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />

        <div className="relative mx-auto flex min-h-[34rem] max-w-6xl flex-col items-start justify-center px-5 py-16 sm:px-8 lg:px-12">
          <span className="bg-white px-4 py-2">
            <img src={archivo('logo-ucsp.jpg')} alt="Universidad Católica San Pablo" className="h-12 w-auto" />
          </span>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">{CURSO.facultad}</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-white sm:text-6xl">{CURSO.nombre}</h1>
          <p className="mt-4 text-sm text-white/80 sm:text-base">
            Periodo {CURSO.periodo} · {CURSO.grupos.join(' y ')}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/teoria" className={`${boton} border-brand-600 bg-brand-600 text-white hover:bg-brand-700`}>
              <BookOpen className="h-4 w-4" />
              Teoría
            </Link>
            <Link to="/laboratorio" className={`${boton} border-white/70 text-white hover:bg-white hover:text-slate-900`}>
              <FlaskConical className="h-4 w-4" />
              Laboratorio
            </Link>
          </div>
        </div>

        <a
          href="https://www.eso.org/public/images/ib-la-silla04/"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-2 right-3 text-[10px] text-white/70 hover:text-white"
        >
          Foto: ESO / Iztok Boncina · CC BY 4.0
        </a>
      </section>

      {/* --------------------------------------------------------- calificacion */}
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link to="/calificaciones" className="card flex items-center gap-4 border-l-4 border-l-brand-600 p-6">
          <Scale className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" />
          <span>
            <span className="block font-bold text-slate-900 dark:text-white">Cómo se califica</span>
            <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">
              La nota final es el promedio de {NOTAS.length} notas, cada una sobre 20. Ver el esquema →
            </span>
          </span>
        </Link>
      </div>
    </div>
  )
}
