#!/usr/bin/env python3
"""
Tablero local de notas: dibuja en HTML lo que calcula calculo.py.

    python herramientas/tablero.py            genera privado/tablero.html
    python herramientas/tablero.py --servir   ademas lo sirve en localhost

Aqui NO se calcula nada: toda la aritmetica (escalado, promedios por nota, nota
final, lo no rendido como cero) vive en calculo.py, que es tambien lo que
exporta la pagina de Calificaciones de la web. Una sola cuenta, dos vistas.

Por que un HTML generado y no una pagina de la web del curso: privado/ lleva
nombres de alumnos y notas individuales. Ese material no entra a web/ ni a git
(privado/.gitignore ignora la carpeta entera). El tablero se abre desde el disco
o desde localhost, y nunca se publica.

Antes de dibujar se verifican los sellos de notas.py. Si el puntaje de una
actividad cerrada cambio sin pasar por 'notas.py modificar', el tablero lo avisa
arriba, en rojo, en vez de mostrar numeros que ya no son de fiar.
"""

import html
import http.server
import pathlib
import socketserver
import sys
import webbrowser

from calculo import PRIVADO, formato, modelo

SALIDA = PRIVADO / "tablero.html"


def cuando(act):
    """Semana, sesion y fecha de una actividad, saltando los campos vacios."""
    trozos = []
    if act["semana"]:
        trozos.append(f'semana {act["semana"]}')
    if act["sesion"]:
        trozos.append(f'sesión {act["sesion"]}')
    if act["fecha"]:
        trozos.append(act["fecha"])
    return f' &middot; {" &middot; ".join(trozos)}' if trozos else ""


def construir():
    m = modelo()
    notas, formula = m["notas"], m["formula"]

    # ------------------------------------------------------------------ cabecera
    # Tres pisos: notas, tareas, actividades. El ancho de una nota es la suma de
    # los anchos de sus tareas (actividades + su Sigma) mas, si tiene mas de una,
    # la columna del promedio de la nota.
    fila_notas, fila_tareas, fila_actos = [], [], []
    for n in notas:
        ancho = sum(len(t["actividades"]) + 1 for t in n["tareas"]) + (1 if n["promedia"] else 0)
        cerrojo = ' <span class="candado" title="Nota cerrada y sellada">&#128274;</span>' if n["sellada"] else ""
        fila_notas.append(f'<th colspan="{ancho}" class="grupo-nota" title="{html.escape(n["titulos"])}">'
                          f'Nota {n["numero"]}{cerrojo}</th>')

        for t in n["tareas"]:
            fila_tareas.append(f'<th colspan="{len(t["actividades"]) + 1}" class="grupo-tarea" '
                               f'title="{html.escape(t["titulo"])}">{html.escape(t["etiqueta"])}</th>')

            for a in t["actividades"]:
                marca = (f' <span class="candado" title="Sellada el {a["sello"]["fecha"]}">'
                         f'&#128274;</span>') if a["sellada"] else ""
                if not a["efectivo"]:
                    etiqueta, pista = '<i>por definir</i>', a["actividad"]
                elif a["factor"] != 1:
                    etiqueta = f'sobre {formato(a["efectivo"])} <i>&times;{formato(a["factor"])}</i>'
                    pista = (f'{a["actividad"]}: se califica sobre {formato(a["crudo"])} '
                             f'y vale {formato(a["efectivo"])}')
                else:
                    etiqueta, pista = f'sobre {formato(a["efectivo"])}', a["actividad"]
                fila_actos.append(
                    f'<th scope="col" class="{"" if a["efectivo"] else "sin-tope"}" title="{html.escape(pista)}">'
                    f'<span class="act">{html.escape(a["columna"])}{marca}</span>'
                    f'<span class="tope">{etiqueta}</span></th>')

            if t["completa"]:
                cierre, pista = f'de {formato(t["tope"])}', f'{t["titulo"]}: sobre {formato(t["tope"])}'
            elif t["tope"]:
                cierre, pista = f'de {formato(t["tope"])}+', "faltan topes por definir en esta tarea"
            else:
                cierre, pista = "&mdash;", "todavia no se define sobre cuantos puntos va"
            fila_actos.append(f'<th scope="col" class="subtotal" title="{pista}">'
                              f'&Sigma;<span class="tope">{cierre}</span></th>')

        if n["promedia"]:
            fila_tareas.append(f'<th rowspan="2" scope="col" class="prom" '
                               f'title="Nota {n["numero"]} = promedio de {html.escape(n["titulos"])}">'
                               f'Nota {n["numero"]}<span class="tope">promedio</span></th>')

    cierre_final = (f'<th rowspan="3" scope="col" class="final" '
                    f'title="( {formula} ) / {m["divisor"]}">Nota<br>final</th>')

    # ------------------------------------------------------------------- cuerpo
    partes = []
    for grupo, alumnos in m["grupos"].items():
        cuerpo = []
        for al in alumnos:
            celdas = []
            for n in notas:
                for t in n["tareas"]:
                    for a in t["actividades"]:
                        p = al["crudos"].get(a["id"])
                        if p is None:
                            celdas.append('<td class="vacia" title="Sin registrar">&middot;</td>')
                            continue
                        valor = al["valores"][a["id"]]
                        # Sin tope definido no se puede decir si el puntaje es
                        # "lleno": se deja sin resaltar en vez de adivinar.
                        clase = "cero" if p == 0 else ("lleno" if a["crudo"] and p >= a["crudo"] else "")
                        if a["factor"] != 1:
                            # Se ven los dos numeros: el corregido, con el que el
                            # docente contrasta sus apuntes, y entre parentesis
                            # lo que vale en la tarea.
                            pista = (f' title="{formato(p)} de {formato(a["crudo"])} corregidos, '
                                     f'valen {formato(valor)} de {formato(a["efectivo"])}"')
                            texto = f'{formato(p)} <span class="vale">({formato(valor)})</span>'
                        else:
                            pista, texto = "", formato(valor)
                        celdas.append(f'<td class="{clase}"{pista}>{texto}</td>')

                    v = al["tareas"][t["tarea"]]
                    celdas.append(f'<td class="subtotal">'
                                  f'{formato(v["suma"]) if v["rendida"] else "&middot;"}</td>')

                if n["promedia"]:
                    hechas = sum(1 for t in n["tareas"] if al["tareas"][t["tarea"]]["rendida"])
                    celdas.append(f'<td class="prom" title="Promedio de las {len(n["tareas"])} tareas '
                                  f'&middot; {hechas} rendidas, el resto cuenta 0">'
                                  f'{formato(round(al["notas"][n["numero"]], 2))}</td>')

            tilde = ('<span class="prov" title="Provisional: faltan tareas por rendir">~</span>'
                     if al["provisional"] else "")
            celdas.append(f'<td class="final" title="( {formula} ) / {m["divisor"]} '
                          f'&middot; {al["rendidas"]} de {al["total_tareas"]} tareas rendidas">'
                          f'{tilde}{formato(round(al["final"], 2))}</td>')

            faltan = al["total_tareas"] - al["rendidas"]
            aviso = (f' <span class="marca" title="Le faltan {faltan} tareas por rendir">&middot;</span>'
                     if faltan else "")
            cuerpo.append(f'<tr><th scope="row">{html.escape(al["nombre"].title())}{aviso}</th>'
                          + "".join(celdas) + '</tr>')

        promedio = sum(a["final"] for a in alumnos) / len(alumnos) if alumnos else 0
        partes.append(f"""
    <section>
      <h2>{html.escape(grupo)} <span class="meta">{len(alumnos)} alumnos &middot; nota final promedio {formato(round(promedio, 2))} de 20, provisional: lo no rendido cuenta 0</span></h2>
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
    total_alumnos = sum(len(a) for a in m["grupos"].values())
    detalle = []
    for n in notas:
        bloques = []
        for t in n["tareas"]:
            items = []
            for a in t["actividades"]:
                if a["sellada"]:
                    estado = (f'<span class="sellada">&#128274; cerrada el {a["sello"]["fecha"]} '
                              f'&middot; {a["sello"]["registros"]} registros &middot; '
                              f'huella {a["sello"]["huella"][:12]}&hellip;</span>')
                elif a["efectivo"]:
                    remate = ", lista para cerrar" if a["registrados"] == total_alumnos else ""
                    estado = (f'<span class="abierta">abierta &middot; {a["registrados"]} de '
                              f'{total_alumnos} registrados{remate}</span>')
                else:
                    estado = '<span class="abierta">falta definir sobre cuántos puntos va</span>'
                # El comentario es la explicacion que el docente da de la nota
                # (bonificaciones, criterios, incidencias). Va con la actividad y
                # no en el pie fijo: cada una tiene el suyo y no se pierde.
                com = f'<p class="comentario">{html.escape(a["comentario"])}</p>' if a["comentario"] else ""
                peso = ("puntaje por definir" if not a["efectivo"]
                        else (f'corregida sobre {formato(a["crudo"])}, vale {formato(a["efectivo"])}'
                              if a["factor"] != 1 else f'sobre {formato(a["efectivo"])}'))
                clase = "" if a["efectivo"] else ' class="pend"'
                items.append(f'<li{clase}><b>{html.escape(a["id"])}</b> &mdash; '
                             f'{html.escape(a["actividad"])} '
                             f'<span class="meta">{peso}{cuando(a)}</span><br>{estado}{com}</li>')
            bloques.append(f'<h4>{html.escape(t["etiqueta"])} '
                           f'<span class="meta">{html.escape(t["titulo"])}</span></h4>'
                           f'<ul>{"".join(items)}</ul>')
        cuantas = f'promedio de {len(n["tareas"])} tareas' if n["promedia"] else "una sola tarea"
        detalle.append(f'<div class="nota-det"><h3>Nota {n["numero"]} <span class="meta">{cuantas}</span></h3>'
                       f'{"".join(bloques)}</div>')

    if m["alterados"]:
        lista = ", ".join(html.escape(x) for x in m["alterados"])
        alarma = (f'<div class="alarma"><b>Los puntajes de {lista} cambiaron sin pasar por el candado.</b> '
                  f'Alguien editó privado/puntos.csv a mano. Contrasta con privado/bitacora.csv '
                  f'antes de entregar estas notas: los números de abajo no son de fiar.</div>')
    else:
        alarma = ""

    return PLANTILLA.format(
        curso=m["curso"], periodo=m["periodo"], alarma=alarma,
        secciones="".join(partes), detalle="".join(detalle),
        formula=formula, divisor=m["divisor"],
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
    import notas as candado

    SALIDA.write_text(construir(), encoding="utf-8")
    print(f"Generado: {SALIDA}")
    if candado.verificar(silencioso=True):
        print("AVISO: hay notas cerradas alteradas. Corre 'python herramientas/notas.py verificar'.")
    if "--servir" in sys.argv:
        servir()
