/**
 * Calculo del factor de array de un array lineal uniforme.
 *
 * Modulo sin React: son funciones puras, para poder verificarlas con Node y
 * reutilizarlas. Lo usa la pagina Calculadora.
 *
 * Convenciones (las mismas de la guia de la Practica 4):
 *   - Los elementos estan sobre el eje x, separados una distancia d, y todos
 *     con la misma magnitud. La fase progresiva entre vecinos es beta.
 *   - alpha es el angulo medido DESDE EL EJE DEL ARRAY (eje x), de 0 a 180 grados.
 *   - psi = k*d*cos(alpha) + beta es el desfase total entre vecinos.
 *   - Para dipolos paralelos a z, en el plano xy (theta = 90) se cumple
 *     alpha = phi. En el plano xz (phi = 0), theta = 90 - alpha.
 *
 * Es teoria con elementos ideales: no incluye el acoplamiento mutuo.
 */

export const C_MM_GHZ = 299.792458 // velocidad de la luz en mm por ns (= mm*GHz)
const D2R = Math.PI / 180
const R2D = 180 / Math.PI

const acosDeg = (c) => Math.acos(Math.max(-1, Math.min(1, c))) * R2D

/** Desfase total entre vecinos (grados) para un angulo alpha (grados). */
export const psiDe = (alphaDeg, kd, beta) => kd * Math.cos(alphaDeg * D2R) + beta

/** |FA| normalizado (vale 1 en el maximo). psi en grados. */
export function modFA(psiDeg, N) {
  const h = (psiDeg * D2R) / 2
  const s = Math.sin(h)
  if (Math.abs(s) < 1e-9) return 1
  return Math.abs(Math.sin(N * h) / (N * s))
}

export const aDb = (x) => (x <= 1e-12 ? -Infinity : 20 * Math.log10(x))

// Tolerancia relativa sobre |cos alpha| <= 1. Sirve para que d = lambda
// redondeado (por ejemplo 119,9 mm en vez de 119,92) siga contando los
// lobulos de rejilla que estan justo en el borde, en alpha = 0 y 180.
const EPS = 1e-3

/** Maximos grandes: psi = 360*n. Existen mientras |cos alpha| <= 1. */
function maximosGrandes(kd, beta) {
  const nMin = Math.ceil((-kd * (1 + EPS) + beta) / 360)
  const nMax = Math.floor((kd * (1 + EPS) + beta) / 360)
  const filas = []
  for (let n = nMin; n <= nMax; n++) {
    const psi = 360 * n
    const cos = (psi - beta) / kd
    filas.push({ n, psi, cos, alpha: acosDeg(cos), tipo: n === 0 ? 'principal' : 'rejilla' })
  }
  return filas.sort((a, b) => a.alpha - b.alpha)
}

/** Ceros: psi = 360*m/N con m entero distinto de 0 y de multiplo de N. */
function ceros(kd, beta, N) {
  const filas = []
  const mMax = Math.ceil(((kd + Math.abs(beta)) / 360) * N) + 1
  for (let m = -mMax; m <= mMax; m++) {
    if (m === 0 || m % N === 0) continue
    const psi = (360 * m) / N
    const cos = (psi - beta) / kd
    if (Math.abs(cos) <= 1 + EPS) filas.push({ m, psi, cos, alpha: acosDeg(cos) })
  }
  return filas.sort((a, b) => a.alpha - b.alpha)
}

/** Barrido fino de |FA| en alpha, para localizar picos exactos. */
function escanear(kd, beta, N) {
  const pasos = 18000
  const a = new Array(pasos + 1)
  const v = new Array(pasos + 1)
  for (let i = 0; i <= pasos; i++) {
    const al = (i * 180) / pasos
    a[i] = al
    v[i] = modFA(psiDe(al, kd, beta), N)
  }
  return { a, v }
}

function picosLocales({ a, v }) {
  const out = []
  for (let i = 1; i < v.length - 1; i++) {
    if (v[i] > v[i - 1] && v[i] >= v[i + 1] && v[i] > 1e-3) out.push({ alpha: a[i], nivel: v[i] })
  }
  return out
}

/** Lobulos secundarios: estimacion en psi = 180*(2m+1)/N, y pico exacto cercano. */
function secundarios(kd, beta, N, picos) {
  const filas = []
  const mMax = Math.ceil(((kd + Math.abs(beta)) / 360) * N) + 2
  for (let m = -mMax - 1; m <= mMax; m++) {
    const psi = (180 * (2 * m + 1)) / N
    const cos = (psi - beta) / kd
    if (Math.abs(cos) > 1 + EPS) continue
    const alpha = acosDeg(cos)
    const nivel = modFA(psi, N)
    // Si cae dentro de un lobulo grande (antes del primer cero a cada lado de
    // psi = 360*n) es parte de su falda, no un lobulo secundario propio.
    const n = Math.round(psi / 360)
    if (Math.abs(psi - 360 * n) < 360 / N - 1e-9) continue
    let exacto = null
    let mejor = 8
    for (const p of picos) {
      const dist = Math.abs(p.alpha - alpha)
      if (dist < mejor) {
        mejor = dist
        exacto = p
      }
    }
    filas.push({ psi, cos, alpha, nivel, alphaExacto: exacto ? exacto.alpha : null })
  }
  return filas.sort((a, b) => a.alpha - b.alpha)
}

/** Ancho de haz a media potencia del lobulo principal (psi = 0). */
function anchoDeHaz(kd, beta, N) {
  // psi_h: |FA|^2 = 0,5 entre 0 y 360/N (aqui |FA| decrece de 1 a 0).
  let lo = 1e-6
  let hi = 360 / N
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (modFA(mid, N) ** 2 > 0.5) lo = mid
    else hi = mid
  }
  const psiH = (lo + hi) / 2
  const cos0 = -beta / kd
  const cMas = (psiH - beta) / kd
  const cMenos = (-psiH - beta) / kd
  const visible = Math.abs(cos0) <= 1 + 1e-9
  const recortado = cMas > 1 || cMenos < -1
  const a1 = acosDeg(cMas)
  const a2 = acosDeg(cMenos)
  return { psiH, cos0, cMas, cMenos, alpha0: visible ? acosDeg(cos0) : null, a1, a2, hpbw: a2 - a1, visible, recortado }
}

/** Directividad ideal (elementos isotropicos) en dB. */
function directividadIsotropica(kd, beta, N) {
  const M = 3600
  let max = 0
  let integral = 0
  for (let i = 0; i < M; i++) {
    const al = ((i + 0.5) * 180) / M
    const f = modFA(psiDe(al, kd, beta), N) ** 2
    if (f > max) max = f
    integral += f * Math.sin(al * D2R) * (Math.PI / M)
  }
  return 10 * Math.log10((2 * max) / integral)
}

/**
 * Directividad en dBi de N dipolos de media onda paralelos a z, con el array
 * sobre x (sin acoplamiento mutuo). Integra en 3D.
 */
function directividadDipolos(kd, beta, N) {
  const nT = 180
  const nP = 360
  let umax = 0
  let integral = 0
  const dT = Math.PI / nT
  const dP = (2 * Math.PI) / nP
  for (let i = 0; i < nT; i++) {
    const t = ((i + 0.5) * Math.PI) / nT
    const st = Math.sin(t)
    const el = (Math.cos((Math.PI / 2) * Math.cos(t)) / st) ** 2
    for (let j = 0; j < nP; j++) {
      const p = ((j + 0.5) * 2 * Math.PI) / nP
      const fa = modFA(psiDe(Math.acos(st * Math.cos(p)) * R2D, kd, beta), N) ** 2
      const u = el * fa
      if (u > umax) umax = u
      integral += u * st * dT * dP
    }
  }
  return 10 * Math.log10((4 * Math.PI * umax) / integral)
}

/** Corte del plano xy (theta = 90): nivel en dB para phi de 0 a 359 grados. */
function corteXY(kd, beta, N) {
  const out = []
  for (let phi = 0; phi < 360; phi++) {
    out.push({ phi, db: aDb(modFA(psiDe(phi, kd, beta), N)) })
  }
  return out
}

/**
 * Calculo completo. Entradas: f en GHz, d en mm, N elementos, beta en grados.
 * Devuelve null si algun dato no es valido.
 */
export function calcular({ f, d, N, beta = 0 }) {
  if (!(f > 0) || !(d > 0) || !Number.isInteger(N) || N < 2 || !Number.isFinite(beta)) return null
  const lambda = C_MM_GHZ / f
  const k = 360 / lambda
  const kd = k * d
  const escaneo = escanear(kd, beta, N)
  const picos = picosLocales(escaneo)
  return {
    entrada: { f, d, N, beta },
    lambda,
    k,
    kd,
    dSobreLambda: d / lambda,
    maximos: maximosGrandes(kd, beta),
    ceros: ceros(kd, beta, N),
    secundarios: secundarios(kd, beta, N, picos),
    haz: anchoDeHaz(kd, beta, N),
    dIso: directividadIsotropica(kd, beta, N),
    dDipolos: directividadDipolos(kd, beta, N),
    corte: corteXY(kd, beta, N),
  }
}

/** Fila de la tabla psi y |FA| para un angulo alpha elegido. */
export function filaAlpha(alphaDeg, kd, beta, N) {
  const cos = Math.cos(alphaDeg * D2R)
  const psi = kd * cos + beta
  const fa = modFA(psi, N)
  return { alpha: alphaDeg, cos, psi, fa, db: aDb(fa) }
}

/** phi (plano xy) que corresponden a un alpha: phi = alpha y 360 - alpha. */
export function phiDeAlpha(alpha) {
  const a = Math.round(alpha * 10) / 10
  if (a === 0 || a === 180) return [a]
  return [a, Math.round((360 - alpha) * 10) / 10]
}

/* =====================================================================
 * MODO "POR ELEMENTO": magnitud y fase distintas en cada elemento.
 *
 * Aqui ya no hay formulas cerradas para los ceros y los lobulos, asi que el
 * patron se barre numericamente. El elemento i (i = 0 ... N-1) esta en x = i*d
 * y se excita con magnitud amps[i] y fase fases[i] (grados):
 *
 *   FA(alpha) = suma_i  amps[i] * exp( j * ( i*kd*cos(alpha) + fases[i] ) )
 *
 * Con amps = 1 y fases[i] = i*beta da exactamente el caso uniforme de arriba.
 * ===================================================================== */

/** Suma compleja de las N contribuciones para un angulo alpha (grados). */
function sumaCompleja(alphaDeg, kd, amps, fases) {
  const c = Math.cos(alphaDeg * D2R)
  let re = 0
  let im = 0
  for (let i = 0; i < amps.length; i++) {
    const ph = (i * kd * c + fases[i]) * D2R
    re += amps[i] * Math.cos(ph)
    im += amps[i] * Math.sin(ph)
  }
  return { re, im, mag: Math.hypot(re, im) }
}

/** Detalle termino a termino de la suma, para mostrar el calculo en un alpha. */
export function terminosAlpha(alphaDeg, kd, amps, fases) {
  const c = Math.cos(alphaDeg * D2R)
  const mod360 = (x) => ((x % 360) + 360) % 360
  let re = 0
  let im = 0
  const filas = amps.map((a, i) => {
    const fasePos = i * kd * c
    const faseTotal = fasePos + fases[i]
    const r = a * Math.cos(faseTotal * D2R)
    const m = a * Math.sin(faseTotal * D2R)
    re += r
    im += m
    return { n: i, a, fasePos: mod360(fasePos), faseFuente: fases[i], faseTotal: mod360(faseTotal), re: r, im: m }
  })
  const S = amps.reduce((s, a) => s + a, 0)
  const mag = Math.hypot(re, im)
  return { filas, re, im, mag, S, fa: S > 0 ? mag / S : 0 }
}

/**
 * Calculo numerico del patron con excitacion arbitraria.
 * Devuelve null si algun dato no es valido.
 */
export function calcularGeneral({ f, d, N, amps, fases }) {
  if (!(f > 0) || !(d > 0) || !Number.isInteger(N) || N < 2) return null
  if (amps.length !== N || fases.length !== N) return null
  if (!amps.every((a) => Number.isFinite(a) && a >= 0) || !fases.every((p) => Number.isFinite(p))) return null
  const S = amps.reduce((s, a) => s + a, 0)
  if (!(S > 0)) return null

  const lambda = C_MM_GHZ / f
  const k = 360 / lambda
  const kd = k * d

  const pasos = 18000
  const a = new Array(pasos + 1)
  const v = new Array(pasos + 1)
  let vmax = 0
  let iMax = 0
  for (let i = 0; i <= pasos; i++) {
    const al = (i * 180) / pasos
    a[i] = al
    v[i] = sumaCompleja(al, kd, amps, fases).mag / S
    if (v[i] > vmax) {
      vmax = v[i]
      iMax = i
    }
  }
  const rel = (x) => x / vmax
  const nivelDb = (x) => aDb(rel(x))

  // Maximos locales (incluye los bordes alpha = 0 y 180 si el patron sube hacia ellos)
  const maximos = []
  for (let i = 0; i <= pasos; i++) {
    const izq = i === 0 ? -1 : v[i - 1]
    const der = i === pasos ? -1 : v[i + 1]
    if (v[i] > izq && v[i] >= der && rel(v[i]) > 0.005) {
      const db = nivelDb(v[i])
      const principal = i === iMax
      // Un lobulo con casi el mismo nivel que el principal es de rejilla.
      const tipo = principal ? 'principal' : db > -0.5 ? 'rejilla' : 'secundario'
      maximos.push({ alpha: a[i], nivel: rel(v[i]), db, borde: i === 0 || i === pasos, principal, tipo })
    }
  }

  // Valles: minimos locales con al menos 20 dB por debajo del maximo. Los puntos
  // vecinos de un mismo cero (una "meseta" numerica) se funden en uno solo.
  const crudos = []
  for (let i = 1; i < pasos; i++) {
    if (v[i] < v[i - 1] && v[i] <= v[i + 1] && rel(v[i]) < 0.1) {
      crudos.push({ alpha: a[i], nivel: rel(v[i]), db: Math.max(nivelDb(v[i]), -120) })
    }
  }
  const valles = []
  for (const c of crudos) {
    const ultimo = valles[valles.length - 1]
    if (ultimo && c.alpha - ultimo.alpha < 0.5) {
      if (c.nivel < ultimo.nivel) valles[valles.length - 1] = c
    } else {
      valles.push(c)
    }
  }

  // Ancho de haz del lobulo mas grande (a -3 dB de potencia = 0,7071 en campo)
  const objetivo = vmax / Math.SQRT2
  let j = iMax
  while (j < pasos && v[j] > objetivo) j++
  let i0 = iMax
  while (i0 > 0 && v[i0] > objetivo) i0--
  const haz = {
    alpha0: a[iMax],
    a1: a[i0],
    a2: a[j],
    hpbw: a[j] - a[i0],
    recortado: i0 === 0 || j === pasos,
  }

  // Directividad isotropica
  let integral = 0
  const M = 3600
  for (let i = 0; i < M; i++) {
    const al = ((i + 0.5) * 180) / M
    const x = sumaCompleja(al, kd, amps, fases).mag / S
    integral += x * x * Math.sin(al * D2R) * (Math.PI / M)
  }
  const dIso = 10 * Math.log10((2 * vmax * vmax) / integral)

  // Directividad con dipolos de media onda paralelos a z, array sobre x (3D)
  const nT = 180
  const nP = 360
  let umax = 0
  let integral3 = 0
  const dT = Math.PI / nT
  const dP = (2 * Math.PI) / nP
  for (let ti = 0; ti < nT; ti++) {
    const t = ((ti + 0.5) * Math.PI) / nT
    const st = Math.sin(t)
    const el = (Math.cos((Math.PI / 2) * Math.cos(t)) / st) ** 2
    for (let pj = 0; pj < nP; pj++) {
      const p = ((pj + 0.5) * 2 * Math.PI) / nP
      const al = Math.acos(Math.max(-1, Math.min(1, st * Math.cos(p)))) * R2D
      const x = sumaCompleja(al, kd, amps, fases).mag / S
      const u = el * x * x
      if (u > umax) umax = u
      integral3 += u * st * dT * dP
    }
  }
  const dDipolos = 10 * Math.log10((4 * Math.PI * umax) / integral3)

  // Corte del plano xy (alpha = phi), relativo al maximo de este patron
  const corte = []
  for (let phi = 0; phi < 360; phi++) {
    corte.push({ phi, db: nivelDb(sumaCompleja(phi, kd, amps, fases).mag / S) })
  }

  const secundarios = maximos.filter((m) => m.tipo === 'secundario' && !m.borde)
  const nivelSecundarioMax = secundarios.length ? Math.max(...secundarios.map((m) => m.db)) : null

  return { lambda, k, kd, dSobreLambda: d / lambda, S, vmax, maximos, valles, haz, dIso, dDipolos, corte, nivelSecundarioMax }
}
