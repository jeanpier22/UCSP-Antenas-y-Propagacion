#!/usr/bin/env python3
"""
Genera el tablero de puntos del curso a partir de los CSV de privado/.

    python herramientas/tablero.py            genera privado/tablero.html
    python herramientas/tablero.py --servir   ademas lo sirve en localhost

Por que un HTML generado y no una pagina de la web del curso: privado/ lleva
nombres de alumnos y notas individuales. Ese material no entra a web/ ni a git
(privado/.gitignore ignora la carpeta entera). El tablero se abre desde el disco
o desde localhost, y nunca se publica.

TRES NIVELES, de arriba abajo:

    Nota 1 ......... promedio de Tarea 1, Tarea 2 y Tarea 3
      Tarea 1 ...... suma de sus actividades (HFSS + formulario = 20)
        actividad .. lo que se corrige y se registra en puntos.csv
    Nota 2 ......... Dipolo
    Nota 3 ......... Loop

    Nota final = ( Nota 1 + Nota 2 + Nota 3 ) / 3

Las tres tareas pequenas juntas pesan lo mismo que un solo laboratorio; por eso
se promedian entre ellas antes de entrar a la nota final, y no de corrido con
las demas.

LO QUE NO SE HA RENDIDO CUENTA COMO CERO. Los promedios dividen entre TODAS las
tareas, no solo entre las rendidas: la nota que se ve es la que saldria si el
curso cerrara hoy. Pero la celda de una tarea sin registrar queda vacia (un
punto gris), nunca con un 0 escrito: un 0 es una calificacion que el docente
puso, y confundir las dos cosas es exactamente lo que produce un reclamo. La
nota final provisional se marca con una tilde ~ mientras falten tareas.

Fuente de los datos, los CSV de privado/:
    alumnos.csv      grupo, apellidos_nombres, correo
    tareas.csv       tarea, titulo, etiqueta, nota, estado
    actividades.csv  id, tarea, semana, sesion, fecha, actividad,
                     max_puntos, escala_a, estado, comentario
    puntos.csv       id_actividad, grupo, apellidos_nombres, puntos, observacion
    sellos.csv       huella SHA-256 de cada actividad cerrada (lo lleva notas.py)

Antes de dibujar nada se verifican los sellos de notas.py. Si el puntaje de una
actividad cerrada cambio sin pasar por 'notas.py modificar', el tablero lo avisa
arriba, en rojo, en vez de mostrar numeros que ya no son de fiar.
"""

import csv
import html
import http.server
import pathlib
import socketserver
import sys
import webbrowser

import notas as candado

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PRIVADO = RAIZ / "privado"
SALIDA = PRIVADO / "tablero.html"
CURSO = "Antenas y Propagación"
PERIODO = "2026-2"


def leer(nombre):
    ruta = PRIVADO / nombre
    if not ruta.exists():
        return []
    with open(ruta, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def numero(txt):
    """Acepta coma o punto decimal; devuelve None si la celda esta vacia."""
    txt = (txt or "").strip().replace(",", ".")
    return float(txt) if txt else None


def formato(n):
    """3.0 -> '3', 2.5 -> '2,5'. Coma decimal, como en el resto del curso."""
    if n is None:
        return ""
    return (f"{n:g}").replace(".", ",")


def topes(act):
    """(tope_crudo, tope_efectivo, factor) de una actividad.

    Una actividad puede calificarse sobre un puntaje y valer otro dentro de su
    tarea: HFSS se corrige sobre 4 pero aporta 10 a la Tarea 1. 'max_puntos' es
    sobre cuanto se corrigio y 'escala_a' cuanto vale; el factor los une.

    El escalado se aplica SOLO al mostrar. En puntos.csv siguen los puntajes
    crudos tal como se calificaron, que son los que protege el sello de
    notas.py. Reescribirlos para "dejarlos ya escalados" romperia la huella y,
    peor, perderia el dato original si mañana cambia el peso de la actividad.
    """
    crudo = numero(act["max_puntos"])
    efectivo = numero(act.get("escala_a")) or crudo
    factor = (efectivo / crudo) if (crudo and efectivo) else 1.0
    return crudo, efectivo, factor


def cuando(act):
    """Semana, sesion y fecha de una actividad, saltando los campos vacios."""
    trozos = []
    if act.get("semana"):
        trozos.append(f'semana {act["semana"]}')
    if act.get("sesion"):
        trozos.append(f'sesión {act["sesion"]}')
    if act.get("fecha"):
        trozos.append(act["fecha"])
    return f' &middot; {" &middot; ".join(trozos)}' if trozos else ""


def construir():
    alumnos = leer("alumnos.csv")
    tareas = sorted(leer("tareas.csv"), key=lambda r: int(r["tarea"]))
    sellos = candado.sellos()

    # TODAS las actividades salen como columna, tengan o no puntaje maximo: el
    # docente quiere ver la estructura completa del curso desde el primer dia y
    # va rellenando.
    por_tarea = {}
    for act in leer("actividades.csv"):
        por_tarea.setdefault(act["tarea"], []).append(act)

    # Notas (los bloques de arriba) en el orden en que aparecen sus tareas.
    por_nota = {}
    for t in tareas:
        por_nota.setdefault(t["nota"], []).append(t)

    puntos = {}
    for fila in leer("puntos.csv"):
        p = numero(fila["puntos"])
        if p is not None:
            puntos[(fila["id_actividad"], fila["apellidos_nombres"])] = p

    # ------------------------------------------------------------------ cabecera
    # Tres pisos: notas, tareas, actividades. El ancho de una nota es la suma de
    # los anchos de sus tareas (actividades + su Sigma) mas, si tiene mas de una,
    # la columna del promedio de la nota.
    fila_notas, fila_tareas, fila_actos = [], [], []
    for nota, sus_tareas in por_nota.items():
        promedia = len(sus_tareas) > 1
        ancho = sum(len(por_tarea.get(t["tarea"], [])) + 1 for t in sus_tareas) + (1 if promedia else 0)

        ids_nota = [a["id"] for t in sus_tareas for a in por_tarea.get(t["tarea"], [])]
        sellada = ids_nota and all(i in sellos for i in ids_nota)
        cerrojo = ' <span class="candado" title="Nota cerrada y sellada">&#128274;</span>' if sellada else ""
        detalle = ", ".join(t["titulo"] for t in sus_tareas)
        fila_notas.append(f'<th colspan="{ancho}" class="grupo-nota" title="{html.escape(detalle)}">'
                          f'Nota {nota}{cerrojo}</th>')

        for t in sus_tareas:
            actos = por_tarea.get(t["tarea"], [])
            fila_tareas.append(f'<th colspan="{len(actos) + 1}" class="grupo-tarea" '
                               f'title="{html.escape(t["titulo"])}">{html.escape(t["etiqueta"])}</th>')

            tope_tarea = sum(topes(a)[1] or 0 for a in actos)
            completa = bool(actos) and all(numero(a["max_puntos"]) for a in actos)
            for a in actos:
                crudo, efectivo, factor = topes(a)
                marca = (f' <span class="candado" title="Sellada el {sellos[a["id"]]["fecha_cierre"]}">'
                         f'&#128274;</span>') if a["id"] in sellos else ""
                if not efectivo:
                    etiqueta, pista = '<i>por definir</i>', a["actividad"]
                elif factor != 1:
                    etiqueta = f'sobre {formato(efectivo)} <i>&times;{formato(factor)}</i>'
                    pista = (f'{a["actividad"]}: se califica sobre {formato(crudo)} '
                             f'y vale {formato(efectivo)}')
                else:
                    etiqueta, pista = f"sobre {formato(efectivo)}", a["actividad"]
                nombre_col = a["id"].split("-", 1)[1].replace("-", " ").upper()
                fila_actos.append(
                    f'<th scope="col" class="{"" if efectivo else "sin-tope"}" title="{html.escape(pista)}">'
                    f'<span class="act">{html.escape(nombre_col)}{marca}</span>'
                    f'<span class="tope">{etiqueta}</span></th>')

            if completa:
                cierre, pista = f"de {formato(tope_tarea)}", f'{t["titulo"]}: sobre {formato(tope_tarea)}'
            elif tope_tarea:
                cierre, pista = f"de {formato(tope_tarea)}+", "faltan topes por definir en esta tarea"
            else:
                cierre, pista = "&mdash;", "todavia no se define sobre cuantos puntos va"
            fila_actos.append(f'<th scope="col" class="subtotal" title="{pista}">'
                              f'&Sigma;<span class="tope">{cierre}</span></th>')

        if promedia:
            fila_tareas.append(f'<th rowspan="2" scope="col" class="prom" '
                               f'title="Nota {nota} = promedio de {html.escape(detalle)}">'
                               f'Nota {nota}<span class="tope">promedio</span></th>')

    formula = " + ".join(f"Nota {n}" for n in por_nota)
    cierre_final = (f'<th rowspan="3" scope="col" class="final" '
                    f'title="( {formula} ) / {len(por_nota)}">Nota<br>final</th>')

    # ------------------------------------------------------------------- cuerpo
    grupos = {}
    for al in alumnos:
        grupos.setdefault(al["grupo"], []).append(al)

    total_tareas = len(tareas)
    partes = []
    for grupo in sorted(grupos):
        filas = sorted(grupos[grupo], key=lambda a: a["apellidos_nombres"])
        cuerpo, finales = [], []

        for al in filas:
            nombre = al["apellidos_nombres"]
            celdas, rendidas = [], 0
            valor_nota = {}

            for nota, sus_tareas in por_nota.items():
                suma_tareas = 0.0
                for t in sus_tareas:
                    subtotal, alguno = 0.0, False
                    for act in por_tarea.get(t["tarea"], []):
                        p = puntos.get((act["id"], nombre))
                        if p is None:
                            celdas.append('<td class="vacia" title="Sin registrar">&middot;</td>')
                            continue
                        crudo, efectivo, factor = topes(act)
                        valor = p * factor
                        subtotal += valor
                        alguno = True
                        # Sin tope definido no se puede decir si el puntaje es
                        # "lleno": se deja sin resaltar en vez de adivinar.
                        clase = "cero" if p == 0 else ("lleno" if crudo and p >= crudo else "")
                        if factor != 1:
                            # Se ven los dos numeros: el corregido, con el que el
                            # docente contrasta sus apuntes, y entre parentesis
                            # lo que vale en la tarea.
                            pista = (f' title="{formato(p)} de {formato(crudo)} corregidos, '
                                     f'valen {formato(valor)} de {formato(efectivo)}"')
                            texto = f'{formato(p)} <span class="vale">({formato(valor)})</span>'
                        else:
                            pista, texto = "", formato(valor)
                        celdas.append(f'<td class="{clase}"{pista}>{texto}</td>')

                    # Lo no rendido vale 0 en el promedio, pero su celda queda
                    # vacia: escribir el 0 lo haria indistinguible de un cero
                    # puesto por el docente.
                    suma_tareas += subtotal
                    rendidas += 1 if alguno else 0
                    celdas.append(f'<td class="subtotal">{formato(subtotal) if alguno else "&middot;"}</td>')

                # Se divide entre TODAS las tareas de la nota, rendidas o no.
                valor_nota[nota] = suma_tareas / len(sus_tareas)
                if len(sus_tareas) > 1:
                    hechas = sum(1 for t in sus_tareas
                                 if any((a["id"], nombre) in puntos for a in por_tarea.get(t["tarea"], [])))
                    celdas.append(f'<td class="prom" title="Promedio de las {len(sus_tareas)} tareas '
                                  f'&middot; {hechas} rendidas, el resto cuenta 0">'
                                  f'{formato(round(valor_nota[nota], 2))}</td>')

            provisional = rendidas < total_tareas
            final = sum(valor_nota.values()) / len(valor_nota) if valor_nota else 0.0
            finales.append(final)
            tilde = ('<span class="prov" title="Provisional: faltan tareas por rendir">~</span>'
                     if provisional else "")
            celdas.append(f'<td class="final" title="( {formula} ) / {len(por_nota)} '
                          f'&middot; {rendidas} de {total_tareas} tareas rendidas">'
                          f'{tilde}{formato(round(final, 2))}</td>')

            faltan = total_tareas - rendidas
            aviso = (f' <span class="marca" title="Le faltan {faltan} tareas por rendir">&middot;</span>'
                     if faltan else "")
            cuerpo.append(f'<tr><th scope="row">{html.escape(nombre.title())}{aviso}</th>'
                          + "".join(celdas) + '</tr>')

        promedio = sum(finales) / len(finales) if finales else 0
        partes.append(f"""
    <section>
      <h2>{html.escape(grupo)} <span class="meta">{len(filas)} alumnos &middot; nota final promedio {formato(round(promedio, 2))} de 20, provisional: lo no rendido cuenta 0</span></h2>
      <div class="scroll">
        <table>
          <thead>
            <tr><th rowspan="3" scope="col" class="nom">Alumno</th>{"".join(fila_notas)}{cierre_final}</tr>
            <tr>{"".join(fila_tareas)}</tr>
            <tr>{"".join(fila_actos)}</tr>
          </thead>
          <tbody>{"".join(cuerpo)}</tbody>
        </table>
      </div>
    </section>""")

    # ------------------------------------------------------------------ detalle
    detalle = []
    for nota, sus_tareas in por_nota.items():
        bloques = []
        for t in sus_tareas:
            items = []
            for a in por_tarea.get(t["tarea"], []):
                crudo, efectivo, factor = topes(a)
                sello = sellos.get(a["id"])
                if sello:
                    estado = (f'<span class="sellada">&#128274; cerrada el {sello["fecha_cierre"]} '
                              f'&middot; {sello["n_registros"]} registros &middot; '
                              f'huella {sello["huella"][:12]}&hellip;</span>')
                elif efectivo:
                    n_reg = sum(1 for al in alumnos if (a["id"], al["apellidos_nombres"]) in puntos)
                    remate = ", lista para cerrar" if n_reg == len(alumnos) else ""
                    estado = (f'<span class="abierta">abierta &middot; {n_reg} de {len(alumnos)} '
                              f'registrados{remate}</span>')
                else:
                    estado = '<span class="abierta">falta definir sobre cuántos puntos va</span>'
                # El comentario es la explicacion que el docente da de la nota
                # (bonificaciones, criterios, incidencias). Va con la actividad y
                # no en el pie fijo: cada una tiene el suyo y no se pierde.
                com = (f'<p class="comentario">{html.escape(a.get("comentario", ""))}</p>'
                       if a.get("comentario", "").strip() else "")
                peso = ("puntaje por definir" if not efectivo
                        else (f"corregida sobre {formato(crudo)}, vale {formato(efectivo)}"
                              if factor != 1 else f"sobre {formato(efectivo)}"))
                clase = "" if efectivo else ' class="pend"'
                items.append(f'<li{clase}><b>{html.escape(a["id"])}</b> &mdash; '
                             f'{html.escape(a["actividad"])} '
                             f'<span class="meta">{peso}{cuando(a)}</span><br>{estado}{com}</li>')
            bloques.append(f'<h4>{html.escape(t["etiqueta"])} '
                           f'<span class="meta">{html.escape(t["titulo"])}</span></h4>'
                           f'<ul>{"".join(items)}</ul>')
        cuantas = f'promedio de {len(sus_tareas)} tareas' if len(sus_tareas) > 1 else "una sola tarea"
        detalle.append(f'<div class="nota-det"><h3>Nota {nota} <span class="meta">{cuantas}</span></h3>'
                       f'{"".join(bloques)}</div>')

    rotas = candado.verificar(silencioso=True)
    if rotas:
        lista = ", ".join(html.escape(r[0]) for r in rotas)
        alarma = (f'<div class="alarma"><b>Los puntajes de {lista} cambiaron sin pasar por el candado.</b> '
                  f'Alguien editó privado/puntos.csv a mano. Contrasta con privado/bitacora.csv '
                  f'antes de entregar estas notas: los números de abajo no son de fiar.</div>')
    else:
        alarma = ""

    return PLANTILLA.format(
        curso=CURSO, periodo=PERIODO, alarma=alarma,
        secciones="".join(partes), detalle="".join(detalle),
        formula=formula, divisor=len(por_nota),
    )


PLANTILLA = """<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Registro de puntos &mdash; {curso}</title>
<style>
  :root {{
    --fondo:#f6f7f9; --papel:#fff; --texto:#16181d; --tenue:#6b7280;
    --linea:#e3e6ea; --acento:#1d4ed8; --lleno:#047857; --cero:#b91c1c;
    --zona:#f0f2f6; --zona2:#e7eaf1;
  }}
  @media (prefers-color-scheme: dark) {{
    :root {{
      --fondo:#0f1115; --papel:#171a20; --texto:#e8eaed; --tenue:#9aa1ac;
      --linea:#272b33; --acento:#7ea2ff; --lleno:#34d399; --cero:#f87171;
      --zona:#1d212a; --zona2:#242936;
    }}
  }}
  * {{ box-sizing:border-box }}
  body {{ margin:0; padding:2rem 1.25rem 4rem; background:var(--fondo); color:var(--texto);
         font:15px/1.5 "Segoe UI", system-ui, sans-serif; }}
  main {{ max-width:1250px; margin:0 auto }}
  h1 {{ font-size:1.5rem; margin:0 0 .2rem }}
  h2 {{ font-size:1.05rem; margin:0 0 .7rem; display:flex; flex-wrap:wrap; gap:.6rem; align-items:baseline }}
  h3 {{ font-size:.98rem; margin:0 0 .5rem; display:flex; flex-wrap:wrap; gap:.5rem; align-items:baseline }}
  h4 {{ font-size:.88rem; margin:.7rem 0 .1rem; font-weight:600;
        display:flex; flex-wrap:wrap; gap:.45rem; align-items:baseline }}
  .meta {{ color:var(--tenue); font-weight:400; font-size:.85rem }}
  header {{ margin-bottom:2rem; padding-bottom:1rem; border-bottom:1px solid var(--linea) }}
  section {{ background:var(--papel); border:1px solid var(--linea); border-radius:12px;
             padding:1.1rem 1.2rem; margin-bottom:1.5rem }}
  .alarma {{ background:color-mix(in srgb, var(--cero) 14%, transparent);
             border:1px solid var(--cero); border-radius:10px; padding:.85rem 1rem;
             margin-bottom:1.5rem; font-size:.9rem; line-height:1.6 }}
  .formula {{ font-size:.88rem; color:var(--tenue); margin:.45rem 0 0 }}
  .formula b {{ color:var(--acento) }}
  .scroll {{ overflow-x:auto }}
  table {{ border-collapse:collapse; width:100%; font-variant-numeric:tabular-nums }}
  th, td {{ padding:.42rem .55rem; text-align:center; border-bottom:1px solid var(--linea) }}
  thead th {{ font-size:.72rem; color:var(--tenue); text-transform:uppercase;
              letter-spacing:.04em; white-space:nowrap; vertical-align:bottom }}
  thead tr:last-child th {{ border-bottom-width:2px }}
  thead th span {{ display:block }}
  .grupo-nota {{ color:var(--acento); font-weight:700; font-size:.8rem; background:var(--zona2);
                 border:1px solid var(--linea); border-bottom:none; border-radius:6px 6px 0 0 }}
  .grupo-tarea {{ font-weight:600; background:var(--zona); border-left:1px solid var(--linea) }}
  .tope {{ font-weight:400; opacity:.7; text-transform:none; letter-spacing:0 }}
  .candado {{ display:inline !important; font-size:.9em }}
  th.nom, tbody th {{ text-align:left; white-space:nowrap }}
  tbody th {{ font-weight:500; padding-right:1.2rem }}
  tbody tr:hover td, tbody tr:hover th {{ background:color-mix(in srgb, var(--acento) 7%, transparent) }}
  td.lleno {{ color:var(--lleno); font-weight:700 }}
  td.cero {{ color:var(--cero) }}
  td.vacia {{ color:var(--tenue); opacity:.35 }}
  .vale {{ color:var(--tenue); font-weight:400; font-size:.86em }}
  td.lleno .vale, td.cero .vale {{ color:inherit; opacity:.7 }}
  .sin-tope {{ opacity:.6 }}
  .subtotal {{ background:var(--zona); font-weight:600 }}
  .prom {{ background:var(--zona2); border-left:1px solid var(--linea) }}
  td.prom {{ font-weight:700 }}
  .final {{ border-left:2px solid var(--acento) }}
  td.final {{ font-weight:700; font-size:1.08em; color:var(--acento) }}
  .prov {{ opacity:.55; font-weight:400; margin-right:1px }}
  .marca {{ color:var(--tenue); cursor:help }}
  .nota-det {{ margin-bottom:1.3rem; padding-bottom:.4rem }}
  ul {{ margin:.25rem 0 0; padding-left:1.1rem }}
  li {{ margin:.4rem 0 }}
  li.pend {{ color:var(--tenue) }}
  .sellada {{ color:var(--lleno); font-size:.82rem }}
  .abierta {{ color:var(--tenue); font-size:.82rem }}
  .comentario {{ margin:.4rem 0 0; padding:.5rem .7rem; background:var(--zona);
                 border-left:3px solid var(--acento); border-radius:0 6px 6px 0;
                 font-size:.86rem; line-height:1.55 }}
  footer {{ margin-top:2rem; color:var(--tenue); font-size:.82rem; line-height:1.75 }}
  footer b {{ color:var(--texto) }}
  code {{ background:var(--zona); padding:.1rem .35rem; border-radius:4px; font-size:.9em }}
</style>
</head>
<body>
<main>
  <header>
    <h1>Registro de puntos</h1>
    <p class="meta">{curso} &middot; {periodo}</p>
    <p class="formula">Nota final = <b>( {formula} ) / {divisor}</b> &middot; cada nota sobre 20</p>
  </header>
  {alarma}
  {secciones}
  <section>
    <h2>Notas, tareas y actividades</h2>
    {detalle}
  </section>
  <footer>
    <b>&middot;</b> en una celda = <b>sin registrar</b>. Cuenta como 0 en el promedio, pero no se
    escribe el 0: un 0 escrito es una calificación puesta por el docente, y las dos cosas no
    se pueden confundir.<br>
    <b>~</b> delante de la nota final = provisional, faltan tareas por rendir; subirá conforme
    se registren.<br>
    <b>3 (7,5)</b> = 3 puntos corregidos, que valen 7,5 en la tarea (actividad escalada;
    la cabecera de la columna dice el factor). En <b>privado/puntos.csv</b> se guarda
    siempre el puntaje corregido, nunca el escalado.<br>
    <b>&#128274;</b> = cerrada y sellada. Su puntaje solo cambia con
    <code>python herramientas/notas.py modificar &lt;actividad&gt; "&lt;ALUMNO&gt;" &lt;puntos&gt; --motivo "&hellip;"</code>,
    y el cambio queda con fecha en <b>privado/bitacora.csv</b>.<br>
    Se regenera con <code>python herramientas/tablero.py</code>. Contiene datos personales:
    no se publica ni entra a git.
  </footer>
</main>
</body>
</html>
"""


def servir(puerto=8777):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(PRIVADO), **k)

        def log_message(self, *a):
            pass

    # Con ThreadingTCPServer y no TCPServer: el servidor de un solo hilo atiende
    # una peticion a la vez, y una conexion que se queda colgada deja el tablero
    # inaccesible hasta matar el proceso. Paso comprobado, no teorico.
    class Servidor(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    with Servidor(("127.0.0.1", puerto), Handler) as srv:
        url = f"http://127.0.0.1:{puerto}/tablero.html"
        print(f"Tablero en {url}   (Ctrl+C para detener)")
        webbrowser.open(url)
        srv.serve_forever()


if __name__ == "__main__":
    SALIDA.write_text(construir(), encoding="utf-8")
    print(f"Generado: {SALIDA}")
    if candado.verificar(silencioso=True):
        print("AVISO: hay notas cerradas alteradas. Corre 'python herramientas/notas.py verificar'.")
    if "--servir" in sys.argv:
        servir()
