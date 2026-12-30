import { GraduationCap, Mail, ShieldCheck } from 'lucide-react'
import { CURSO } from '../data/curso'

export default function Acerca() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Acerca de este sitio
      </h1>
      <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-400">
        Material de laboratorio del curso de {CURSO.nombre} ({CURSO.periodo}) de la{' '}
        {CURSO.universidad}. Se publica para que las guías, los archivos de simulación y el esquema
        de calificación estén siempre en un mismo sitio y accesibles desde el celular.
      </p>

      <div className="mt-10 grid gap-5">
        <section className="card flex gap-4 p-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-none bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">El curso</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {CURSO.facultad}.<br />
              Grupos {CURSO.grupos.join(' y ')}.<br />
              Docente: {CURSO.docente}. Jefe de práctica: {CURSO.jefePractica}.
            </p>
          </div>
        </section>

        <section className="card flex gap-4 p-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-none bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Datos de los alumnos</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Este sitio no publica nombres ni notas individuales. La página de Calificaciones
              explica cómo se compone la nota, nada más. El registro por alumno se lleva fuera de
              este sitio y no forma parte de lo que se publica.
            </p>
          </div>
        </section>

        <section className="card flex gap-4 p-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-none bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Dudas y reclamos de nota</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Escribe a{' '}
              <a
                href={`mailto:${CURSO.correoRetroalimentacion}`}
                className="font-medium text-brand-600 hover:underline dark:text-brand-300"
              >
                {CURSO.correoRetroalimentacion}
              </a>
              . Cada cambio de nota queda registrado con su motivo y su fecha, así que se puede
              revisar cualquier calificación y explicar de dónde sale.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
