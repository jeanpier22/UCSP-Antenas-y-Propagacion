import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { FolderGit2, Mail } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { CURSO } from '../data/curso'

function Navbar() {
  // Las fichas de practica y la calculadora pertenecen a Laboratorio.
  const { pathname } = useLocation()
  const enLaboratorio = pathname.startsWith('/practica') || pathname === '/calculadora'

  const enlace = ({ isActive }) =>
    [
      'flex items-center border-b-4 px-4 text-sm font-medium transition',
      isActive
        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
        : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
    ].join(' ')

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800/70 dark:bg-slate-950/80">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:px-8 lg:px-12">
        <Link to="/" className="group flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-none bg-brand-700 text-[15px] font-extrabold leading-none tracking-tight text-white transition">
            {CURSO.iniciales}
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-bold text-slate-900 dark:text-white">
              {CURSO.nombre}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Teoría y laboratorio · {CURSO.periodo}
            </span>
          </span>
        </Link>

        <div className="ml-auto flex min-w-0 items-stretch self-stretch overflow-x-auto whitespace-nowrap">
          <NavLink to="/" className={enlace} end>
            Inicio
          </NavLink>
          <NavLink to="/teoria" className={enlace}>
            Teoría
          </NavLink>
          <NavLink to="/laboratorio" className={(s) => enlace({ isActive: s.isActive || enLaboratorio })}>
            Laboratorio
          </NavLink>
          <NavLink to="/calificaciones" className={enlace}>
            Calificaciones
          </NavLink>
          <NavLink to="/acerca" className={enlace}>
            Acerca de
          </NavLink>
          <span className="mx-2 hidden h-6 w-px self-center bg-slate-200 dark:bg-slate-700 sm:block" />
          <span className="flex items-center">
            <ThemeToggle />
          </span>
        </div>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:px-12 md:grid-cols-3">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">{CURSO.nombre}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {CURSO.facultad}
            <br />
            {CURSO.universidad}
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">Docente</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {CURSO.docente}
            <br />
            <span className="text-xs">Jefe de práctica: {CURSO.jefePractica}</span>
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">Retroalimentación</p>
          <a
            href={`mailto:${CURSO.correoRetroalimentacion}`}
            className="mt-2 inline-flex items-center gap-2 text-sm text-brand-600 transition hover:text-brand-700 hover:underline dark:text-brand-300"
          >
            <Mail className="h-4 w-4" />
            {CURSO.correoRetroalimentacion}
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <FolderGit2 className="h-4 w-4" />
            Repositorio del curso
          </a>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
        Material académico con fines educativos · {CURSO.periodo}
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()

  // Al cambiar de pagina, volver al inicio.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
