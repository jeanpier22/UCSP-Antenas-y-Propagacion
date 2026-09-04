#!/usr/bin/env python3
"""
Exporta las notas a la pagina de Calificaciones de la web.

    python herramientas/exportar_notas.py          escribe web/public/notas.json
    python herramientas/exportar_notas.py --borrar  lo elimina

COMO SE EVITA PUBLICAR LAS NOTAS

El sitio se despliega en GitHub Pages, que es estatico y publico: cualquier
cosa que entre a web/ es legible por cualquiera y queda en el historial de git.
Y sin embargo el docente quiere ver el tablero completo dentro de su propia
plataforma. Se resuelve asi:

  - Este archivo escribe web/public/notas.json, que SI lleva nombres y notas.
  - El .gitignore del curso lo excluye, de modo que nunca entra al repositorio
    ni, por tanto, al sitio publicado.
  - La pagina de Calificaciones lo pide con fetch al cargarse. Si esta (npm run
    dev en la maquina del docente), dibuja el tablero completo. Si no esta (el
    sitio publicado), dibuja solo el esquema de evaluacion y dice que las notas
    individuales se consultan con el jefe de practica.

O sea: la MISMA pagina, con datos o sin ellos segun donde corra. No hay una
version secreta que se pueda publicar por error, porque lo que no se publica es
el archivo de datos, no la pagina.

La aritmetica no se repite en JavaScript: calculo.py entrega las notas ya
calculadas y la pagina solo las dibuja. Si la formula cambia, cambia en un solo
sitio y las dos vistas quedan iguales.
"""

import json
import pathlib
import sys

from calculo import RAIZ, modelo

DESTINO = RAIZ / "web" / "public" / "notas.json"


def exportar():
    m = modelo()

    if m["alterados"]:
        # Exportar notas cuyo sello no cuadra seria publicar numeros que ya no
        # se pueden defender ante un reclamo.
        sys.exit(f"BLOQUEADO: los sellos de {', '.join(m['alterados'])} no cuadran.\n"
                 f"Corre 'python herramientas/notas.py verificar' antes de exportar.")

    DESTINO.parent.mkdir(parents=True, exist_ok=True)
    DESTINO.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")

    alumnos = sum(len(g) for g in m["grupos"].values())
    print(f"Escrito: {DESTINO}")
    print(f"  {alumnos} alumnos en {len(m['grupos'])} grupos, {len(m['notas'])} notas, "
          f"{m['total_tareas']} tareas")
    print(f"  {DESTINO.stat().st_size / 1024:.1f} kB")
    print("\nEste archivo NO entra a git (esta en .gitignore) y por tanto no llega")
    print("al sitio publicado. Con 'npm run dev' la pagina de Calificaciones lo")
    print("encuentra y muestra el tablero completo.")


def borrar():
    if DESTINO.exists():
        DESTINO.unlink()
        print(f"Borrado: {DESTINO}")
        print("La pagina de Calificaciones vuelve a mostrar solo el esquema.")
    else:
        print("No habia nada que borrar.")


if __name__ == "__main__":
    borrar() if "--borrar" in sys.argv else exportar()
