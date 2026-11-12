import Calculadora from './pages/Calculadora'
import ThemeToggle from './components/ThemeToggle'

/** Sitio de una sola pagina: la calculadora de array lineal de la Practica 4. */
export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800/70 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3 sm:px-8 lg:px-12">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-[15px] font-extrabold leading-none tracking-tight text-white shadow-glow">
            AP
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-slate-900 dark:text-white">Antenas y Propagación</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Laboratorios · 2026-2</span>
          </span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Calculadora />
      </main>

      <footer className="mt-20 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">
        Universidad Católica San Pablo · Facultad de Ingeniería · Material académico con fines educativos · 2026-2
      </footer>
    </div>
  )
}