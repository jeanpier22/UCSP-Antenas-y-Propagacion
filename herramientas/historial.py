#!/usr/bin/env python3
"""
Historial de cambios del registro de notas.

    python herramientas/historial.py guardar "cerrada la tarea 2"
    python herramientas/historial.py ver
    python herramientas/historial.py ver s02-form
    python herramientas/historial.py comparar

Para que, si ya existe bitacora.csv: la bitacora anota los cambios que pasan
por notas.py, y solo esos. El git de privado/ guarda el estado COMPLETO de los
CSV en cada momento, venga el cambio de donde venga. Si un dia una nota aparece
distinta y nadie sabe por que, 'ver' dice cuando cambio y 'comparar' dice que
hay sin guardar ahora mismo.

Es un repositorio LOCAL dentro de privado/, sin remoto, con un hook pre-push
que bloquea cualquier intento de publicarlo: guarda nombres, correos y
calificaciones de 23 alumnos. El repositorio del curso (la carpeta de arriba)
ignora privado/ entera, y es el que algun dia puede subir a GitHub.
"""

import pathlib
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PRIVADO = RAIZ / "privado"


def git(*args, capturar=True):
    return subprocess.run(["git", "-C", str(PRIVADO), *args],
                          capture_output=capturar, text=True, encoding="utf-8", errors="replace")


def exigir_repo():
    if not (PRIVADO / ".git").exists():
        sys.exit("privado/ no es un repositorio git. Crealo con: git -C privado init -b main")


def guardar(mensaje):
    exigir_repo()
    if not git("status", "--porcelain").stdout.strip():
        print("No hay cambios que guardar: el registro esta igual que en el ultimo punto.")
        return

    print("Cambios que se van a guardar:")
    print(git("diff", "--stat", "HEAD").stdout.rstrip() or "  (archivos nuevos)")

    git("add", "-A")
    pie = ("\n\nCo-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>"
           "\nClaude-Session: https://claude.ai/code/session_01VLnfzeT43wEotKmj7jc8Yy")
    r = git("-c", "commit.gpgsign=false", "commit", "-m", mensaje + pie)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)
    print(f"\nGuardado: {git('log', '-1', '--oneline').stdout.strip()}")


def ver(filtro=None):
    exigir_repo()
    if filtro:
        # -S busca los commits donde aparece o desaparece ese texto en el
        # contenido, que es como se rastrea una actividad o un alumno concreto.
        r = git("log", "--oneline", "--date=short", "--format=%h  %ad  %s", "-S", filtro, "--", "puntos.csv")
        print(f"Puntos donde cambio algo de '{filtro}':")
    else:
        r = git("log", "--date=short", "--format=%h  %ad  %s", "--stat")
        print("Historial del registro de notas:")
    print(r.stdout.rstrip() or "  (todavia no hay nada guardado)")


def comparar():
    exigir_repo()
    sucio = git("status", "--porcelain").stdout.strip()
    if not sucio:
        print("El registro esta guardado: no hay cambios sueltos.")
        return
    print("Cambios SIN guardar en el registro:\n")
    print(git("diff", "HEAD", "--", "*.csv").stdout.rstrip())
    print("\nGuardalos con:  python herramientas/historial.py guardar \"<que cambio>\"")


if __name__ == "__main__":
    orden = sys.argv[1] if len(sys.argv) > 1 else "ver"
    if orden == "guardar":
        if len(sys.argv) < 3:
            sys.exit('Falta el mensaje: historial.py guardar "que cambio"')
        guardar(" ".join(sys.argv[2:]))
    elif orden == "ver":
        ver(sys.argv[2] if len(sys.argv) > 2 else None)
    elif orden == "comparar":
        comparar()
    else:
        sys.exit(__doc__)
