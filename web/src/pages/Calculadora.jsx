import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { ArrowLeft, Calculator, Info } from 'lucide-react'
import { calcular, calcularGeneral, filaAlpha, phiDeAlpha, terminosAlpha } from '../lib/arrayCalc'

/* ------------------------------------------------------------ utilidades */

// Texto normal, con coma decimal y signo menos tipografico.
const num = (x, dec = 2) => (Number.isFinite(x) ? x.toFixed(dec).replace('.', ',').replace('-', '−') : '—')
const gr = (x, dec = 1) => (Number.isFinite(x) ? `${num(x, dec)}°` : '—')
const dB = (x, dec = 1) => (Number.isFinite(x) ? `${num(x, dec)} dB` : '−∞ dB')
const aNumero = (txt) => parseFloat(String(txt).trim().replace(',', '.'))

// Numero para LaTeX: la coma decimal va entre llaves para que no lleve espacio.
// Solo recibe numeros calculados por esta pagina, nunca texto del usuario.
const nl = (x, dec = 2) => (Number.isFinite(x) ? x.toFixed(dec).replace('.', '{,}') : '?')

const PRESETS = [
  { id: 'A', etiqueta: 'Caso A · d = 60 mm', valores: { f: '2.5', d: '60', N: '5', beta: '0' } },
  { id: 'B', etiqueta: 'Caso B · d = 120 mm', valores: { f: '2.5', d: '120', N: '5', beta: '0' } },
  { id: 'C', etiqueta: 'Haz a 60° · d = 60 mm, β = −90°', valores: { f: '2.5', d: '60', N: '5', beta: '-90' } },
]

// Distribuciones de magnitud para el modo "por elemento"
const binomial = (n) => {
  const fila = [1]
  for (let i = 1; i < n; i++) fila.push((fila[i - 1] * (n - i)) / i)
  return fila.map((x) => Math.round(x))
}
const triangular = (n) => Array.from({ length: n }, (_, i) => 1 + Math.min(i, n - 1 - i))

const botonSec =
  'rounded-none border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-brand-300'

/* ------------------------------------------------------------ componentes */

/** Formula LaTeX renderizada con KaTeX. bloque = ecuacion centrada; si no, en linea. */
function Tex({ t, bloque = false }) {
  const html = useMemo(
    () => katex.renderToString(t, { displayMode: bloque, throwOnError: false, strict: 'ignore', output: 'html' }),
    [t, bloque],
  )
  if (bloque) {
    return (
      <div
        className="overflow-x-auto rounded-none border border-slate-200 bg-slate-50 px-3 py-2 text-[1.05rem] dark:border-slate-700 dark:bg-slate-950"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
const M = ({ t }) => <Tex t={t} />

function Campo({ etiqueta, unidad, valor, onChange, ayuda, error }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{etiqueta}</span>
      <div className="mt-1.5 flex items-stretch overflow-hidden rounded-none border border-slate-300 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:focus-within:ring-brand-900">
        <input
          type="text"
          inputMode="decimal"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent px-3 py-2 font-mono text-base text-slate-900 outline-none dark:text-white"
        />
        {unidad && (
          <span className="grid place-items-center border-l border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            {unidad}
          </span>
        )}
      </div>
      {error ? (
        <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{error}</span>
      ) : (
        ayuda && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{ayuda}</span>
      )}
    </label>
  )
}

function Paso({ n, titulo, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-none bg-brand-600 text-sm font-bold text-white">
          {n}
        </span>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{titulo}</h2>
      </div>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{children}</div>
    </section>
  )
}

function Tabla({ cabeceras, filas, vacio }) {
  if (filas.length === 0) {
    return <p className="text-sm italic text-slate-500 dark:text-slate-400">{vacio}</p>
  }
  return (
    <div className="overflow-x-auto rounded-none border border-slate-200 dark:border-slate-700">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            {cabeceras.map((c, i) => (
              <th key={i} className="whitespace-nowrap px-3 py-2 text-left text-xs font-bold text-slate-500 dark:text-slate-400">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
              {f.map((c, j) => (
                <td key={j} className="whitespace-nowrap px-3 py-2 font-mono text-[13px]">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Resumen({ etiqueta, valor, nota }) {
  return (
    <div className="rounded-none border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{etiqueta}</p>
      <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">{valor}</p>
      {nota && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{nota}</p>}
    </div>
  )
}

/** Corte del plano xy en polar (dB). phi = 0 a la derecha (+x), 90 arriba (+y). */
function Polar({ corte, marcas, referencia }) {
  const R = 140
  const cx = 175
  const cy = 175
  const piso = -40
  const radio = (db) => (R * (Math.max(db, piso) - piso)) / -piso
  const punto = (phi, r) => {
    const t = (phi * Math.PI) / 180
    return [cx + r * Math.cos(t), cy - r * Math.sin(t)]
  }
  const trazo = (datos) =>
    datos
      .map((p, i) => {
        const [x, y] = punto(p.phi, radio(p.db))
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ') + ' Z'
  const anillos = [0, -10, -20, -30]
  return (
    <svg viewBox="0 0 350 350" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label="Corte polar del plano xy, nivel en dB">
      {anillos.map((a) => (
        <g key={a}>
          <circle cx={cx} cy={cy} r={radio(a)} fill="none" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
          <text x={cx + 3} y={cy - radio(a) + 11} className="fill-slate-400 text-[9px] dark:fill-slate-500">
            {a} dB
          </text>
        </g>
      ))}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const [x, y] = punto(a, R)
        return <line key={a} x1={cx} y1={cy} x2={x} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
      })}
      {referencia && (
        <path d={trazo(referencia)} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" strokeDasharray="4 3" strokeLinejoin="round" />
      )}
      <path d={trazo(corte)} fill="none" className="stroke-brand-600 dark:stroke-brand-400" strokeWidth="2" strokeLinejoin="round" />
      {marcas.map((m, i) => {
        const [x, y] = punto(m, R)
        return <circle key={i} cx={x} cy={y} r="3.5" className="fill-amber-500" />
      })}
      {[
        [0, 'φ = 0°'],
        [90, '90°'],
        [180, '180°'],
        [270, '270°'],
      ].map(([a, t]) => {
        const [x, y] = punto(a, R + 15)
        return (
          <text key={a} x={x} y={y + 3} textAnchor="middle" className="fill-slate-600 text-[10px] font-semibold dark:fill-slate-300">
            {t}
          </text>
        )
      })}
    </svg>
  )
}

function CeldaNumero({ valor, onChange, etiqueta, invalido }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      aria-label={etiqueta}
      className={[
        'w-24 rounded-none border bg-white px-2 py-1 text-right font-mono text-sm text-slate-900 outline-none focus:ring-2 dark:bg-slate-900 dark:text-white',
        invalido
          ? 'border-rose-400 focus:ring-rose-200 dark:border-rose-700'
          : 'border-slate-300 focus:border-brand-500 focus:ring-brand-200 dark:border-slate-700 dark:focus:ring-brand-900',
      ].join(' ')}
    />
  )
}

/* --------------------------------------------------------------- pagina */

export default function Calculadora() {
  const [modo, setModo] = useState('uniforme') // 'uniforme' | 'general'
  const [f, setF] = useState('2.5')
  const [d, setD] = useState('60')
  const [N, setN] = useState('5')
  const [beta, setBeta] = useState('0')
  const [alfas, setAlfas] = useState('90, 75, 60, 45, 30, 0')
  const [ampTxt, setAmpTxt] = useState([])
  const [faseTxt, setFaseTxt] = useState([])
  const [alfaEj, setAlfaEj] = useState('60')

  const fn = aNumero(f)
  const dn = aNumero(d)
  const Nn = parseInt(N, 10)
  const bn = beta.trim() === '' ? 0 : aNumero(beta)

  const errores = {
    f: !(fn > 0) ? 'Escribe una frecuencia mayor que 0.' : '',
    d: !(dn > 0) ? 'Escribe una distancia mayor que 0.' : '',
    N: !(Nn >= 2 && Nn <= 16) ? 'N debe ser un entero entre 2 y 16.' : '',
    beta: !Number.isFinite(bn) ? 'Escribe un número (grados).' : '',
  }
  const hayError = Object.values(errores).some(Boolean)
  const Nvalido = Nn >= 2 && Nn <= 16

  // Excitacion por elemento (modo general)
  const ampsN = useMemo(
    () => (Nvalido ? Array.from({ length: Nn }, (_, i) => aNumero(ampTxt[i] ?? '1')) : []),
    [Nvalido, Nn, ampTxt],
  )
  const fasesN = useMemo(
    () => (Nvalido ? Array.from({ length: Nn }, (_, i) => aNumero(faseTxt[i] ?? '0')) : []),
    [Nvalido, Nn, faseTxt],
  )
  const ampsOk = ampsN.length > 0 && ampsN.every((a) => Number.isFinite(a) && a >= 0) && ampsN.some((a) => a > 0)
  const fasesOk = fasesN.length > 0 && fasesN.every((p) => Number.isFinite(p))
  const ampsKey = ampsN.join('|')
  const fasesKey = fasesN.join('|')

  // Array uniforme en fase: referencia, y calculo cerrado del modo "uniforme"
  const r0 = useMemo(() => (hayError ? null : calcular({ f: fn, d: dn, N: Nn, beta: 0 })), [fn, dn, Nn, hayError])
  const r = useMemo(
    () => (hayError || modo !== 'uniforme' ? null : calcular({ f: fn, d: dn, N: Nn, beta: bn })),
    [fn, dn, Nn, bn, hayError, modo],
  )
  const g = useMemo(() => {
    if (hayError || modo !== 'general' || !ampsOk || !fasesOk) return null
    return calcularGeneral({ f: fn, d: dn, N: Nn, amps: ampsKey.split('|').map(Number), fases: fasesKey.split('|').map(Number) })
  }, [fn, dn, Nn, hayError, modo, ampsOk, fasesOk, ampsKey, fasesKey])

  const alfaEjN = Math.min(180, Math.max(0, aNumero(alfaEj)))
  const terminos = useMemo(
    () => (g && Number.isFinite(alfaEjN) ? terminosAlpha(alfaEjN, g.kd, ampsKey.split('|').map(Number), fasesKey.split('|').map(Number)) : null),
    [g, alfaEjN, ampsKey, fasesKey],
  )

  const filasAlfa = useMemo(() => {
    if (!r) return []
    return alfas
      .split(/[;\s,]+/)
      .map(aNumero)
      .filter((a) => Number.isFinite(a) && a >= 0 && a <= 180)
      .slice(0, 12)
      .map((a) => filaAlpha(a, r.kd, bn, Nn))
  }, [r, alfas, bn, Nn])

  const aplicar = (v) => {
    setF(v.f)
    setD(v.d)
    setN(v.N)
    setBeta(v.beta)
  }
  const dEn = (fraccion) => {
    if (!(fn > 0)) return
    setD(((299.792458 / fn) * fraccion).toFixed(2))
  }

  // Presets de excitacion
  const ponerAmps = (arr) => setAmpTxt(arr.map(String))
  const ponerFases = (arr) => setFaseTxt(arr.map((x) => String(Math.round(x * 100) / 100)))
  const cambiarAmp = (i, v) =>
    setAmpTxt((prev) => {
      const s = Array.from({ length: Nn }, (_, k) => prev[k] ?? '1')
      s[i] = v
      return s
    })
  const cambiarFase = (i, v) =>
    setFaseTxt((prev) => {
      const s = Array.from({ length: Nn }, (_, k) => prev[k] ?? '0')
      s[i] = v
      return s
    })

  const phis = (alpha) => phiDeAlpha(alpha).map((p) => `${num(p, 1)}°`).join(' y ')
  const signoB = bn < 0 ? '+' : '-' // para "− β" (pasos 3)
  const signoPsi = bn < 0 ? '-' : '+' // para "+ β" (paso 2)
  const absB = Math.abs(bn)

  const datosPolar = modo === 'uniforme' ? r : g
  const marcasPolar =
    modo === 'uniforme'
      ? r
        ? r.maximos.flatMap((m) => phiDeAlpha(m.alpha))
        : []
      : g
        ? g.maximos.filter((m) => m.tipo !== 'secundario').flatMap((m) => phiDeAlpha(m.alpha))
        : []
  const hpbwMostrar = modo === 'uniforme' ? (r?.haz.visible ? r.haz.hpbw : null) : g ? g.haz.hpbw : null
  const nMaxGrandes = modo === 'uniforme' ? r?.maximos.length : g?.maximos.filter((m) => m.tipo !== 'secundario').length

  const nivelSecUniforme = r0 && r0.secundarios.length ? Math.max(...r0.secundarios.map((s) => 20 * Math.log10(s.nivel))) : null

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <Link
        to="/laboratorio"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:gap-3 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Todas las prácticas
      </Link>

      <header className="mt-6 animate-fade-up">
        <div className="flex items-center gap-3">
          <span className="rounded-none bg-brand-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            Práctica 6
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Calculator className="h-3.5 w-3.5" />
            Herramienta de cálculo
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Calculadora de array lineal
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Escribe la frecuencia, la distancia entre elementos y el número de elementos. La calculadora muestra paso a paso
          las ecuaciones, con tus datos reemplazados. Con el modo <b>Uniforme</b> todos los elementos van con la misma
          magnitud; con <b>Por elemento</b> puedes poner la magnitud y la fase de cada uno, como en <i>Edit Sources</i> de
          HFSS. Úsala para predecir lo que debe salir antes de simular, y para comparar después.
        </p>
      </header>

      {/* ------------------------------------- Datos + corte (lado a lado) */}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Datos</h2>
            <div className="inline-flex rounded-none border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800" role="group" aria-label="Modo de excitación">
              {[
                ['uniforme', 'Uniforme'],
                ['general', 'Por elemento'],
              ].map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModo(id)}
                  aria-pressed={modo === id}
                  className={[
                    'rounded-none px-3 py-1.5 text-sm font-semibold transition',
                    modo === id
                      ? 'bg-brand-600 text-white shadow-soft'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                  ].join(' ')}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Frecuencia f" unidad="GHz" valor={f} onChange={setF} error={errores.f} />
            <Campo
              etiqueta="Distancia entre elementos d"
              unidad="mm"
              valor={d}
              onChange={setD}
              error={errores.d}
              ayuda={r0 ? `d = ${num(r0.dSobreLambda, 3)} λ` : ''}
            />
            <Campo etiqueta="Número de elementos N" valor={N} onChange={setN} error={errores.N} />
            <Campo
              etiqueta="Fase progresiva β"
              unidad="°"
              valor={beta}
              onChange={setBeta}
              error={errores.beta}
              ayuda={modo === 'uniforme' ? '0° = todos en fase' : 'Solo para el botón "Progresiva β" de las fases'}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Poner d en:</span>
            {[
              ['λ/4', 0.25],
              ['λ/2', 0.5],
              ['3λ/4', 0.75],
              ['λ', 1],
            ].map(([t, fr]) => (
              <button key={t} type="button" onClick={() => dEn(fr)} className={botonSec}>
                {t}
              </button>
            ))}
          </div>

          {modo === 'uniforme' && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Ejemplos:</span>
              {PRESETS.map((p) => (
                <button key={p.id} type="button" onClick={() => aplicar(p.valores)} className={botonSec}>
                  {p.etiqueta}
                </button>
              ))}
            </div>
          )}

          {/* ---- Excitacion de cada elemento (solo modo general) ---- */}
          {modo === 'general' && (
            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Excitación de cada elemento</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Magnitud relativa y fase de cada puerto, como en <i>Edit Sources</i>. El elemento 1 está en x = 0 y los
                demás cada d.
              </p>

              {Nvalido ? (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Magnitudes:</span>
                    <button type="button" className={botonSec} onClick={() => ponerAmps(Array(Nn).fill(1))}>
                      Uniforme
                    </button>
                    <button type="button" className={botonSec} onClick={() => ponerAmps(triangular(Nn))}>
                      Triangular
                    </button>
                    <button type="button" className={botonSec} onClick={() => ponerAmps(binomial(Nn))}>
                      Binomial
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Fases:</span>
                    <button type="button" className={botonSec} onClick={() => ponerFases(Array(Nn).fill(0))}>
                      Todas en fase
                    </button>
                    <button
                      type="button"
                      className={botonSec}
                      onClick={() => ponerFases(Array.from({ length: Nn }, (_, i) => i * (Number.isFinite(bn) ? bn : 0)))}
                    >
                      Progresiva β
                    </button>
                    <button type="button" className={botonSec} onClick={() => ponerFases(Array.from({ length: Nn }, (_, i) => (i % 2) * 180))}>
                      Alternada 0°/180°
                    </button>
                  </div>

                  <div className="mt-3 overflow-x-auto rounded-none border border-slate-200 dark:border-slate-700">
                    <table className="w-full border-collapse text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                          {['Elemento', 'Posición x (mm)', 'Magnitud', 'Fase (°)'].map((c) => (
                            <th key={c} className="whitespace-nowrap px-3 py-2 text-left text-xs font-bold text-slate-500 dark:text-slate-400">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Nn }, (_, i) => (
                          <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="px-3 py-1.5 font-mono text-[13px]">{i + 1}</td>
                            <td className="px-3 py-1.5 font-mono text-[13px]">{Number.isFinite(dn) ? num(i * dn, 1) : '—'}</td>
                            <td className="px-3 py-1.5">
                              <CeldaNumero
                                valor={ampTxt[i] ?? '1'}
                                onChange={(v) => cambiarAmp(i, v)}
                                etiqueta={`Magnitud del elemento ${i + 1}`}
                                invalido={!(Number.isFinite(ampsN[i]) && ampsN[i] >= 0)}
                              />
                            </td>
                            <td className="px-3 py-1.5">
                              <CeldaNumero
                                valor={faseTxt[i] ?? '0'}
                                onChange={(v) => cambiarFase(i, v)}
                                etiqueta={`Fase del elemento ${i + 1}`}
                                invalido={!Number.isFinite(fasesN[i])}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!ampsOk && (
                    <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                      Las magnitudes deben ser números mayores o iguales que 0, y al menos una distinta de 0.
                    </p>
                  )}
                  {!fasesOk && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">Las fases deben ser números (grados).</p>}
                </>
              ) : (
                <p className="mt-3 text-sm italic text-slate-500 dark:text-slate-400">Escribe un N válido (2 a 16) para ver la tabla.</p>
              )}
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Supone elementos idénticos sobre el eje x. α es el ángulo medido desde el eje del array. Para dipolos
              paralelos a z, en el plano xy de HFSS (θ = 90°) se cumple φ = α. Es teoría con elementos ideales: no incluye
              el acoplamiento mutuo, así que HFSS puede diferir unos grados y 1 o 2 dB.
            </span>
          </p>
        </section>

        {/* Corte del plano xy: al costado en pantallas anchas, debajo en las angostas */}
        <aside className="card p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Corte del plano xy</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">θ = 90°, nivel en dB según φ</p>
          {datosPolar ? (
            <>
              <div className="mt-3">
                <Polar corte={datosPolar.corte} marcas={marcasPolar} referencia={modo === 'general' && r0 ? r0.corte : undefined} />
              </div>
              <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                {modo === 'general'
                  ? 'Línea azul: su excitación. Línea gris punteada: array uniforme en fase. Cada una con 0 dB en su máximo y −40 dB al centro.'
                  : 'Factor de array, con −40 dB al centro. Los puntos ámbar marcan los máximos grandes.'}
              </p>
              <p className="mt-2 text-center font-mono text-xs text-slate-700 dark:text-slate-300">
                {nMaxGrandes} máximo{nMaxGrandes === 1 ? '' : 's'} grande{nMaxGrandes === 1 ? '' : 's'} ·{' '}
                {hpbwMostrar != null ? `HPBW ${gr(hpbwMostrar)}` : 'sin lóbulo principal visible'}
              </p>
            </>
          ) : (
            <p className="mt-4 rounded-none border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
              Revisa los datos marcados en rojo para ver el corte.
            </p>
          )}
        </aside>
      </div>

      {/* =============================================================== */}
      {/*                      MODO UNIFORME (formulas)                    */}
      {/* =============================================================== */}
      {modo === 'uniforme' && r && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Resumen etiqueta={<>Longitud de onda <M t="\lambda" /></>} valor={`${num(r.lambda, 1)} mm`} />
            <Resumen etiqueta={<>Fase que gana en d, <M t="kd" /></>} valor={gr(r.kd)} nota={`d = ${num(r.dSobreLambda, 3)} λ`} />
            <Resumen
              etiqueta="Ancho del haz (HPBW)"
              valor={r.haz.visible ? gr(r.haz.hpbw) : '—'}
              nota={r.haz.visible ? (r.haz.recortado ? 'recortado por el borde' : 'lóbulo principal') : 'principal fuera de rango'}
            />
            <Resumen etiqueta="Directividad, dipolos en z" valor={`${num(r.dDipolos, 1)} dBi`} nota={`ideal isotrópico: ${num(r.dIso, 1)} dB`} />
          </div>

          <Paso n={1} titulo="Longitud de onda, k y kd">
            <p>
              Una longitud de onda completa son 360° de fase. Entonces <M t="k" /> es los grados de fase que avanza la onda
              por cada milímetro, y <M t="kd" /> es la fase que gana al recorrer la distancia <M t="d" /> entre dos
              elementos vecinos.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \lambda &= \frac{c}{f} = \frac{299{,}79}{${nl(fn, 3)}} = ${nl(r.lambda)}\ \text{mm}\\[4pt]
                k &= \frac{360^\circ}{\lambda} = \frac{360^\circ}{${nl(r.lambda)}\ \text{mm}} = ${nl(r.k, 3)}\ ^\circ/\text{mm}\\[4pt]
                kd &= k\cdot d = ${nl(r.k, 3)} \times ${nl(dn)} = ${nl(r.kd)}^\circ\\[4pt]
                kd &= 360^\circ\,\frac{d}{\lambda} = 360^\circ \times ${nl(r.dSobreLambda, 3)} = ${nl(r.kd)}^\circ
              \end{aligned}`}
            />
          </Paso>

          <Paso n={2} titulo="Desfase entre vecinos ψ y factor de array">
            <p>
              En una dirección <M t="\alpha" /> (medida desde el eje del array), la onda de un elemento recorre{' '}
              <M t="d\cos\alpha" /> más que la de su vecino. Esa distancia, convertida a fase y sumada a la fase de la
              fuente <M t="\beta" />, es el desfase total <M t="\psi" />.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \psi &= kd\cos\alpha + \beta = ${nl(r.kd)}^\circ\cos\alpha ${signoPsi} ${nl(absB)}^\circ\\[6pt]
                |FA| &= \left|\,\frac{\sin\!\left(N\psi/2\right)}{N\,\sin\!\left(\psi/2\right)}\,\right|
                      = \left|\,\frac{\sin\!\left(${Nn}\psi/2\right)}{${Nn}\,\sin\!\left(\psi/2\right)}\,\right|
              \end{aligned}`}
            />
            <p>Si eliges un <M t="\alpha" />, calculas <M t="\psi" /> y luego <M t="|FA|" />. Pruébalo con tus propios ángulos (separados por comas):</p>
            <input
              type="text"
              value={alfas}
              onChange={(e) => setAlfas(e.target.value)}
              className="w-full max-w-md rounded-none border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-brand-900"
              aria-label="Ángulos alfa a evaluar, en grados"
            />
            <Tabla
              cabeceras={[
                <M key="a" t="\alpha" />,
                <M key="c" t="\cos\alpha" />,
                <M key="p" t="\psi = kd\cos\alpha+\beta" />,
                <M key="f" t="|FA|" />,
                'Nivel',
              ]}
              filas={filasAlfa.map((x) => [gr(x.alpha), num(x.cos, 3), gr(x.psi), num(x.fa, 3), dB(x.db)])}
              vacio="Escribe ángulos entre 0 y 180."
            />
          </Paso>

          <Paso n={3} titulo="Máximos grandes: ψ = 360°·n">
            <p>
              Las <M t="N" /> ondas llegan todas en fase cuando <M t="\psi" /> es 0° o un múltiplo de 360°, porque la fase
              se repite cada vuelta completa. Se despeja el ángulo y se queda con los <M t="n" /> para los que{' '}
              <M t="\cos\alpha" /> existe (entre −1 y 1):
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \psi &= 360^\circ\, n \qquad n = 0,\ \pm1,\ \pm2,\ \dots\\[4pt]
                \cos\alpha &= \frac{360^\circ\, n - \beta}{kd} = \frac{360^\circ\, n ${signoB} ${nl(absB)}^\circ}{${nl(r.kd)}^\circ}\\[6pt]
                |\cos\alpha| \le 1 &\;\Rightarrow\; ${nl((bn - r.kd) / 360)} \le n \le ${nl((bn + r.kd) / 360)}
              \end{aligned}`}
            />
            <Tabla
              cabeceras={[<M key="n" t="n" />, <M key="c" t="\cos\alpha" />, <M key="a" t="\alpha" />, <span key="p"><M t="\varphi" /> en el plano xy</span>, 'Tipo']}
              filas={r.maximos.map((m) => [
                m.n,
                num(m.cos, 3),
                gr(m.alpha),
                phis(m.alpha),
                m.tipo === 'principal' ? 'Lóbulo principal' : 'Lóbulo de rejilla',
              ])}
              vacio="No hay máximos en la región visible."
            />
            {r.maximos.length === 1 ? (
              <p>
                Solo cabe <M t="n=0" />: hay un único lóbulo principal. Con <M t="d" /> más grande (<M t="d\ge\lambda" /> con{' '}
                <M t="\beta=0" />) aparecen más valores de <M t="n" />, que son los lóbulos de rejilla.
              </p>
            ) : (
              <p>
                Además del principal (<M t="n=0" />) caben otros valores de <M t="n" />: son <b>lóbulos de rejilla</b>, del
                mismo nivel que el principal. Aparecen cuando la separación llega a una longitud de onda.
              </p>
            )}
          </Paso>

          <Paso n={4} titulo="Ceros del patrón">
            <p>
              El numerador <M t="\sin(N\psi/2)" /> se anula cuando <M t="N\psi/2" /> es un múltiplo de 180°, sin contar los
              casos en que <M t="\psi" /> es múltiplo de 360° (esos son máximos). Entonces{' '}
              <M t="\psi = 360^\circ m/N" />, con <M t="m" /> entero que no sea múltiplo de <M t="N" />.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \psi &= \frac{360^\circ\, m}{N} = ${nl(360 / Nn)}^\circ\, m \qquad (m \text{ no múltiplo de } ${Nn})\\[6pt]
                \cos\alpha &= \frac{\psi - \beta}{kd}
              \end{aligned}`}
            />
            <Tabla
              cabeceras={[
                <M key="m" t="m" />,
                <M key="p" t="\psi" />,
                <M key="c" t="\cos\alpha" />,
                <M key="a" t="\alpha" />,
                <span key="f"><M t="\varphi" /> en xy</span>,
                <span key="t"><M t="\theta" /> en xz</span>,
              ]}
              filas={r.ceros.map((c) => [c.m, gr(c.psi), num(c.cos, 3), gr(c.alpha), phis(c.alpha), gr(Math.abs(90 - c.alpha))])}
              vacio="No hay ceros en la región visible."
            />
          </Paso>

          <Paso n={5} titulo="Lóbulos secundarios">
            <p>
              Los máximos pequeños quedan a medio camino entre ceros, donde el numerador vale ±1, es decir{' '}
              <M t="N\psi/2 = (2m+1)\cdot 90^\circ" />. Su nivel es entonces <M t="1/(N\,|\sin(\psi/2)|)" />.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \psi &\approx \frac{180^\circ\,(2m+1)}{N} = ${nl(180 / Nn)}^\circ\,(2m+1)\\[6pt]
                \cos\alpha &= \frac{\psi - \beta}{kd}\\[6pt]
                |FA| &= \frac{1}{N\,\left|\sin(\psi/2)\right|}
              \end{aligned}`}
            />
            <Tabla
              cabeceras={[
                <M key="p" t="\psi" />,
                <M key="c" t="\cos\alpha" />,
                <span key="e"><M t="\alpha" /> estimado</span>,
                <span key="x"><M t="\alpha" /> exacto</span>,
                'Nivel',
                <span key="f"><M t="\varphi" /> en xy</span>,
              ]}
              filas={r.secundarios.map((s) => [
                gr(s.psi),
                num(s.cos, 3),
                gr(s.alpha),
                s.alphaExacto == null ? '(borde)' : gr(s.alphaExacto),
                dB(20 * Math.log10(s.nivel)),
                phis(s.alphaExacto ?? s.alpha),
              ])}
              vacio="Con estos datos no hay lóbulos secundarios propios."
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              El α estimado sale de la fórmula; el exacto es el pico real del factor de array. Los niveles son relativos al
              máximo principal. Un ángulo a pocos grados del eje (0° o 180°) es el borde del patrón, no un lóbulo aparte:
              por ejemplo, con d = λ/2 el nivel sobre el eje queda en unos −14 dB.
            </p>
          </Paso>

          <Paso n={6} titulo="Ancho del haz a media potencia (HPBW)">
            <p>
              Se busca el <M t="\psi_h" /> donde <M t="|FA|^2" /> baja a la mitad (−3 dB) y se convierte a ángulo a cada
              lado del máximo.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                |FA|^2 &= 0{,}5 \;\Rightarrow\; \psi_h = ${nl(r.haz.psiH)}^\circ \qquad \text{(resuelto numéricamente para } N=${Nn}\text{)}\\[6pt]
                \cos\alpha_{\pm} &= \frac{\pm\psi_h - \beta}{kd}\\[6pt]
                \cos\alpha_{+} &= ${nl(r.haz.cMas, 4)} \;\Rightarrow\; \alpha_{+} = ${nl(r.haz.a1)}^\circ\\[4pt]
                \cos\alpha_{-} &= ${nl(r.haz.cMenos, 4)} \;\Rightarrow\; \alpha_{-} = ${nl(r.haz.a2)}^\circ\\[6pt]
                \mathrm{HPBW} &= \alpha_{-} - \alpha_{+} = ${nl(r.haz.hpbw)}^\circ
              \end{aligned}`}
            />
            {r.haz.visible ? (
              <p>
                El lóbulo principal está en <b>α₀ = {gr(r.haz.alpha0)}</b> (<M t="\cos\alpha_0 = -\beta/(kd)" /> ={' '}
                {num(r.haz.cos0, 3)}).
                {r.haz.recortado && ' El haz llega al borde de la región visible, así que el ancho está recortado.'}
              </p>
            ) : (
              <p>
                El máximo principal no cae en una dirección real con estos datos (<M t="|\cos\alpha_0|>1" />).
              </p>
            )}
          </Paso>

          <Paso n={7} titulo="Directividad">
            <p>
              No se calcula a mano de forma exacta: es una integral sobre toda la esfera. Con el factor de array de este
              cálculo, el resultado numérico es:
            </p>
            <Tabla
              cabeceras={['Caso', 'Directividad']}
              filas={[
                ['Elementos isotrópicos (solo el array)', `${num(r.dIso, 2)} dB`],
                ['N dipolos de media onda paralelos a z, array en x', `${num(r.dDipolos, 2)} dBi`],
              ]}
              vacio=""
            />
            <p>
              Referencia rápida: <M t="N" /> elementos suman unos <M t="10\log_{10}N" /> dB sobre un elemento, y un dipolo
              de media onda tiene 2,15 dBi:
            </p>
            <Tex bloque t={String.raw`10\log_{10}(${Nn}) + 2{,}15 = ${nl(10 * Math.log10(Nn) + 2.15, 1)}\ \text{dBi}`} />
          </Paso>

          <Paso n={8} titulo="Cómo se ve en HFSS">
            <p>
              Dipolos paralelos a z, array sobre x. El corte más cómodo para comparar es el <b>plano xy</b> (
              <M t="\theta = 90^\circ" />, variando <M t="\varphi" />): ahí <M t="\varphi = \alpha" /> y no hay que convertir
              nada (el gráfico está arriba, junto a los datos). En el plano xz (<M t="\varphi = 0^\circ" />) el ángulo es{' '}
              <M t="\theta = 90^\circ - \alpha" />.
            </p>
            <Tabla
              cabeceras={[
                'Qué',
                <M key="a" t="\alpha" />,
                <span key="f"><M t="\varphi" /> en xy (<M t="\theta=90^\circ" />)</span>,
                <span key="t"><M t="\theta" /> en xz (<M t="\varphi=0^\circ" />)</span>,
              ]}
              filas={[
                ...r.maximos.map((m) => [m.tipo === 'principal' ? 'Principal' : 'Rejilla', gr(m.alpha), phis(m.alpha), gr(Math.abs(90 - m.alpha))]),
                ...r.ceros.map((c) => ['Cero', gr(c.alpha), phis(c.alpha), gr(Math.abs(90 - c.alpha))]),
              ]}
              vacio=""
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              En el plano xz, θ se lee desde z; para α mayor que 90° el mismo ángulo cae del lado φ = 180°. Además, el
              dipolo no radia sobre su eje: verás huecos en θ = 0° y 180° que no vienen del factor de array.
            </p>
          </Paso>
        </div>
      )}

      {/* =============================================================== */}
      {/*              MODO POR ELEMENTO (magnitud y fase propias)         */}
      {/* =============================================================== */}
      {modo === 'general' && !g && (
        <p className="mt-6 rounded-none border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
          Revisa los datos marcados en rojo (incluida la tabla de excitación) para ver los cálculos.
        </p>
      )}

      {modo === 'general' && g && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Resumen etiqueta={<>Longitud de onda <M t="\lambda" /></>} valor={`${num(g.lambda, 1)} mm`} />
            <Resumen etiqueta="Lóbulo mayor en" valor={gr(g.haz.alpha0)} nota="α desde el eje del array" />
            <Resumen
              etiqueta="Ancho del haz (HPBW)"
              valor={gr(g.haz.hpbw)}
              nota={`array uniforme: ${r0?.haz.visible ? gr(r0.haz.hpbw) : '—'}`}
            />
            <Resumen
              etiqueta="Directividad, dipolos en z"
              valor={`${num(g.dDipolos, 1)} dBi`}
              nota={`uniforme en fase: ${r0 ? num(r0.dDipolos, 1) : '—'} dBi`}
            />
          </div>

          <Paso n={1} titulo="Longitud de onda, k y kd">
            <p>
              Igual que en el modo uniforme: <M t="kd" /> es la fase que gana la onda al recorrer la distancia{' '}
              <M t="d" /> entre dos elementos vecinos.
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                \lambda &= \frac{c}{f} = \frac{299{,}79}{${nl(fn, 3)}} = ${nl(g.lambda)}\ \text{mm}\\[4pt]
                k &= \frac{360^\circ}{\lambda} = ${nl(g.k, 3)}\ ^\circ/\text{mm}\\[4pt]
                kd &= k\cdot d = ${nl(g.k, 3)} \times ${nl(dn)} = ${nl(g.kd)}^\circ
              \end{aligned}`}
            />
          </Paso>

          <Paso n={2} titulo="Factor de array con magnitud y fase de cada elemento">
            <p>
              Cada elemento <M t="n" /> aporta una onda de magnitud <M t="a_n" />. Su fase es la de la fuente{' '}
              <M t="\phi_n" /> más la que gana por su posición, <M t="n\,kd\cos\alpha" />. El patrón es la suma de todas, y
              se normaliza con <M t="S=\sum a_n" /> (el máximo posible si todas llegaran en fase y con la misma magnitud):
            </p>
            <Tex
              bloque
              t={String.raw`\begin{aligned}
                FA(\alpha) &= \sum_{n=0}^{N-1} a_n\, e^{\,j\left(n\,kd\cos\alpha \,+\, \phi_n\right)}\\[6pt]
                |FA|_{\text{norm}} &= \frac{|FA(\alpha)|}{S}, \qquad S = \sum_{n=0}^{N-1} a_n = ${nl(g.S, 2)}
              \end{aligned}`}
            />
            <p>
              Con magnitudes iguales y <M t="\phi_n = n\beta" /> esta suma da exactamente la fórmula del modo uniforme.
              Cuando las magnitudes o fases son distintas ya no hay una fórmula cerrada para los ceros, así que el patrón
              se calcula numéricamente.
            </p>
          </Paso>

          <Paso n={3} titulo="Evaluar la suma en un ángulo">
            <p>
              Elige un ángulo <M t="\alpha" /> y mira cómo se suman las contribuciones de cada elemento:
            </p>
            <Campo etiqueta="Ángulo α a evaluar" unidad="°" valor={alfaEj} onChange={setAlfaEj} />
            {terminos && (
              <>
                <Tabla
                  cabeceras={[
                    <M key="n" t="n" />,
                    <M key="a" t="a_n" />,
                    <span key="p">Fase por posición <M t="n\,kd\cos\alpha" /></span>,
                    <span key="f">Fase fuente <M t="\phi_n" /></span>,
                    'Fase total',
                    <M key="r" t="a_n\cos(\cdot)" />,
                    <M key="i" t="a_n\sin(\cdot)" />,
                  ]}
                  filas={terminos.filas.map((x) => [
                    x.n,
                    num(x.a, 2),
                    gr(x.fasePos),
                    gr(x.faseFuente),
                    gr(x.faseTotal),
                    num(x.re, 3),
                    num(x.im, 3),
                  ])}
                  vacio=""
                />
                <Tex
                  bloque
                  t={String.raw`\begin{aligned}
                    \mathrm{Re} &= \sum a_n\cos(\cdot) = ${nl(terminos.re, 3)} \qquad
                    \mathrm{Im} = \sum a_n\sin(\cdot) = ${nl(terminos.im, 3)}\\[6pt]
                    |FA| &= \sqrt{\mathrm{Re}^2 + \mathrm{Im}^2} = ${nl(terminos.mag, 3)}\\[6pt]
                    |FA|_{\text{norm}} &= \frac{|FA|}{S} = \frac{${nl(terminos.mag, 3)}}{${nl(terminos.S, 2)}} = ${nl(terminos.fa, 4)}\\[6pt]
                    \text{Nivel respecto al máximo} &= 20\log_{10}\frac{|FA|_{\text{norm}}}{${nl(g.vmax, 4)}} = ${
                      terminos.fa > 0 ? nl(20 * Math.log10(terminos.fa / g.vmax), 1) : '-\\infty'
                    }\ \text{dB}
                  \end{aligned}`}
                />
              </>
            )}
          </Paso>

          <Paso n={4} titulo="Máximos y valles (barrido numérico)">
            <p>
              Se calcula <M t="|FA|" /> para α de 0° a 180° en pasos de 0,01° y se localizan los máximos locales y los
              mínimos. Los niveles son relativos al lóbulo mayor de <i>este</i> patrón. Un máximo a pocos grados del eje
              (0° o 180°) es el borde del patrón.
            </p>
            <Tabla
              cabeceras={['Tipo', <M key="a" t="\alpha" />, <span key="f"><M t="\varphi" /> en xy</span>, 'Nivel']}
              filas={g.maximos.map((m) => [
                m.tipo === 'principal' ? 'Lóbulo mayor' : m.tipo === 'rejilla' ? 'Rejilla' : 'Secundario',
                gr(m.alpha),
                phis(m.alpha),
                dB(m.db),
              ])}
              vacio="No hay máximos."
            />
            <p>Mínimos profundos (por debajo de −20 dB). Un valle que baja de −60 dB es un cero:</p>
            <Tabla
              cabeceras={[<M key="a" t="\alpha" />, <span key="f"><M t="\varphi" /> en xy</span>, <span key="t"><M t="\theta" /> en xz</span>, 'Profundidad']}
              filas={g.valles.map((v) => [
                gr(v.alpha),
                phis(v.alpha),
                gr(Math.abs(90 - v.alpha)),
                v.db < -60 ? 'cero' : dB(v.db),
              ])}
              vacio="Este patrón no tiene valles por debajo de −20 dB."
            />
          </Paso>

          <Paso n={5} titulo="Ancho del haz, lóbulos y directividad frente al array uniforme">
            <p>
              A −3 dB del lóbulo mayor el patrón mide <b>{gr(g.haz.hpbw)}</b> (de α = {gr(g.haz.a1)} a α = {gr(g.haz.a2)}
              ). {g.haz.recortado && 'El haz llega al borde de la región visible, así que el ancho está recortado.'} La
              directividad se obtiene integrando el patrón sobre toda la esfera. La tabla compara su excitación con el
              array uniforme en fase, con el mismo <M t="d" /> y <M t="N" />:
            </p>
            <Tabla
              cabeceras={['', 'Uniforme en fase', 'Su excitación']}
              filas={[
                ['HPBW', r0?.haz.visible ? gr(r0.haz.hpbw) : '—', gr(g.haz.hpbw)],
                [
                  'Mayor lóbulo secundario',
                  nivelSecUniforme == null ? 'ninguno' : dB(nivelSecUniforme),
                  g.nivelSecundarioMax == null ? 'ninguno' : dB(g.nivelSecundarioMax),
                ],
                ['Directividad, dipolos en z', r0 ? `${num(r0.dDipolos, 2)} dBi` : '—', `${num(g.dDipolos, 2)} dBi`],
                ['Directividad, isotrópicos', r0 ? `${num(r0.dIso, 2)} dB` : '—', `${num(g.dIso, 2)} dB`],
              ]}
              vacio=""
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Por ejemplo, con una distribución binomial el ancho del haz crece y la directividad baja, pero desaparecen
              los lóbulos secundarios. Cambiar la fase en lugar de la magnitud mueve el haz sin cambiar su forma.
            </p>
          </Paso>

          <Paso n={6} titulo="Qué escribir en HFSS (Edit Sources)">
            <p>
              Estos son los valores por puerto para reproducir este caso. En una solución <b>Modal</b> la magnitud de{' '}
              <i>Edit Sources</i> se da en potencia (W), así que una magnitud relativa <M t="a_n" /> corresponde a{' '}
              <M t="a_n^2" /> W; en una solución <b>Terminal</b> se da en tensión (V) y se usa <M t="a_n" />. La ruta del
              menú puede variar según la versión.
            </p>
            <Tabla
              cabeceras={['Puerto', 'Posición x (mm)', 'Magnitud a_n', 'Potencia a_n² (W)', 'Fase (°)']}
              filas={ampsN.map((a, i) => [i + 1, num(i * dn, 1), num(a, 2), num(a * a, 2), gr(fasesN[i])])}
              vacio=""
            />
            <p>
              El plano xy de HFSS (θ = 90°, variando φ) es el corte más cómodo: ahí φ = α. Los ángulos de las tablas del
              paso 4 son α; la columna φ en xy es lo que debes leer en la gráfica.
            </p>
          </Paso>
        </div>
      )}
    </div>
  )
}
