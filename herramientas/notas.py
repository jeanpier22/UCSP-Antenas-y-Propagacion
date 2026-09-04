#!/usr/bin/env python3
"""
Candado de las notas del curso.

Por que existe este archivo: un puntaje mal copiado es un reclamo del alumno.
Los CSV de privado/ son texto plano y cualquiera (persona o script) puede
cambiarlos sin dejar rastro. Este modulo cierra una actividad con una huella
SHA-256 de sus puntajes, y a partir de ahi CUALQUIER cambio se detecta.

    python herramientas/notas.py verificar
        Recalcula la huella de cada actividad cerrada y la compara con el sello.
        Sale con codigo 1 si alguna no cuadra. Lo llama tablero.py en cada
        generacion, asi que una alteracion salta a la vista sola.

    python herramientas/notas.py cerrar <id_actividad>
        Sella la actividad. Se hace cuando el puntaje esta completo y revisado.

    python herramientas/notas.py modificar <id_actividad> "<APELLIDOS NOMBRES>" <puntos> --motivo "<razon>"
        UNICA via para cambiar un puntaje ya sellado. Exige el motivo, lo anota
        en bitacora.csv con fecha y valor anterior, y vuelve a sellar.
        Sin --motivo no hace nada.

Archivos que gobierna, todos en privado/:
    sellos.csv    id_actividad, fecha_cierre, n_registros, huella
    bitacora.csv  fecha_hora, id_actividad, alumno, valor_anterior, valor_nuevo, motivo

La bitacora es append-only por convencion: es la prueba de por que una nota
cambio. Si un alumno reclama, ahi esta la respuesta con fecha.
"""

import argparse
import csv
import datetime
import hashlib
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PRIVADO = RAIZ / "privado"
ACTIVIDADES = PRIVADO / "actividades.csv"
PUNTOS = PRIVADO / "puntos.csv"
SELLOS = PRIVADO / "sellos.csv"
BITACORA = PRIVADO / "bitacora.csv"

CAMPOS_SELLO = ["id_actividad", "fecha_cierre", "n_registros", "huella"]
CAMPOS_BITACORA = ["fecha_hora", "id_actividad", "alumno", "valor_anterior", "valor_nuevo", "motivo"]


def leer(ruta, campos=None):
    if not ruta.exists():
        return []
    with open(ruta, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def escribir(ruta, campos, filas):
    with open(ruta, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(filas)


def normalizar(txt):
    """4 y 4.0 y '4,0' son el mismo puntaje: la huella no debe depender del formato."""
    return f"{float(str(txt).strip().replace(',', '.')):.4f}"


def huella(id_actividad):
    """SHA-256 de los puntajes de una actividad, en orden alfabetico de alumno.

    Se sella el par (alumno, puntaje) y nada mas. Reordenar el CSV, cambiar el
    grupo de una fila o reformatear un 4 como 4,0 no altera la huella; cambiar,
    quitar o agregar un puntaje si.
    """
    filas = sorted(
        (r["apellidos_nombres"].strip(), normalizar(r["puntos"]))
        for r in leer(PUNTOS)
        if r["id_actividad"] == id_actividad and str(r["puntos"]).strip()
    )
    payload = "\n".join(f"{a}={p}" for a, p in filas)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest(), len(filas)


def sellos():
    return {r["id_actividad"]: r for r in leer(SELLOS)}


def verificar(silencioso=False):
    """Devuelve la lista de actividades cuya huella no coincide con su sello."""
    rotas = []
    registrados = sellos()
    if not registrados:
        if not silencioso:
            print("No hay actividades cerradas todavia.")
        return rotas

    for id_act, sello in registrados.items():
        actual, n = huella(id_act)
        ok = actual == sello["huella"]
        if not ok:
            rotas.append((id_act, sello, actual, n))
        if not silencioso:
            marca = "OK  " if ok else "ALTERADA"
            print(f"  [{marca}] {id_act}  ({n} registros, sellada el {sello['fecha_cierre']})")

    if rotas and not silencioso:
        print("\n  ATENCION: los puntajes de una actividad cerrada cambiaron sin pasar")
        print("  por 'notas.py modificar'. Revisa privado/puntos.csv contra la bitacora")
        print("  antes de entregar cualquier nota.")
        for id_act, sello, actual, n in rotas:
            print(f"    {id_act}: sello {sello['n_registros']} registros / huella {sello['huella'][:16]}...")
            print(f"    {' ' * len(id_act)}  ahora {n} registros / huella {actual[:16]}...")
    return rotas


def cerrar(id_actividad):
    actividades = {r["id"]: r for r in leer(ACTIVIDADES)}
    if id_actividad not in actividades:
        sys.exit(f"No existe la actividad '{id_actividad}' en actividades.csv")

    h, n = huella(id_actividad)
    if n == 0:
        sys.exit(f"'{id_actividad}' no tiene ningun puntaje registrado: no hay nada que cerrar.")

    registrados = sellos()
    if id_actividad in registrados:
        if registrados[id_actividad]["huella"] == h:
            print(f"'{id_actividad}' ya estaba cerrada y su huella cuadra. Sin cambios.")
            return
        sys.exit(
            f"'{id_actividad}' ya esta cerrada y su contenido cambio.\n"
            f"No se vuelve a sellar a ciegas: usa 'notas.py modificar ... --motivo'."
        )

    registrados[id_actividad] = {
        "id_actividad": id_actividad,
        "fecha_cierre": datetime.date.today().isoformat(),
        "n_registros": str(n),
        "huella": h,
    }
    escribir(SELLOS, CAMPOS_SELLO, [registrados[k] for k in sorted(registrados)])

    actividades[id_actividad]["estado"] = "cerrada"
    escribir(ACTIVIDADES, list(next(iter(actividades.values())).keys()),
             [actividades[k] for k in actividades])

    print(f"Cerrada '{id_actividad}': {n} registros, huella {h[:16]}...")
    print("A partir de ahora solo se cambia con 'notas.py modificar --motivo'.")


def modificar(id_actividad, alumno, nuevo, motivo):
    if not motivo or not motivo.strip():
        sys.exit("Falta --motivo. Una nota cerrada no se cambia sin dejar dicho por que.")

    filas = leer(PUNTOS)
    campos = list(filas[0].keys())
    objetivo = alumno.strip().upper()

    coincidencias = [
        r for r in filas
        if r["id_actividad"] == id_actividad and r["apellidos_nombres"].strip().upper() == objetivo
    ]
    if not coincidencias:
        parecidos = sorted({
            r["apellidos_nombres"] for r in filas
            if r["id_actividad"] == id_actividad and objetivo.split()[0] in r["apellidos_nombres"].upper()
        })
        pista = ("\nQuiza quisiste decir:\n  " + "\n  ".join(parecidos)) if parecidos else ""
        sys.exit(f"No hay registro de '{alumno}' en '{id_actividad}'.{pista}")
    if len(coincidencias) > 1:
        sys.exit(f"'{alumno}' aparece {len(coincidencias)} veces en '{id_actividad}'. Corrige el duplicado primero.")

    fila = coincidencias[0]
    anterior = fila["puntos"]
    if normalizar(anterior) == normalizar(nuevo):
        print(f"{fila['apellidos_nombres']} ya tiene {anterior} en '{id_actividad}'. Sin cambios.")
        return

    fila["puntos"] = str(nuevo)
    escribir(PUNTOS, campos, filas)

    registro = {
        "fecha_hora": datetime.datetime.now().isoformat(timespec="seconds"),
        "id_actividad": id_actividad,
        "alumno": fila["apellidos_nombres"],
        "valor_anterior": anterior,
        "valor_nuevo": str(nuevo),
        "motivo": motivo.strip(),
    }
    escribir(BITACORA, CAMPOS_BITACORA, leer(BITACORA) + [registro])

    registrados = sellos()
    if id_actividad in registrados:
        h, n = huella(id_actividad)
        registrados[id_actividad].update(huella=h, n_registros=str(n))
        escribir(SELLOS, CAMPOS_SELLO, [registrados[k] for k in sorted(registrados)])
        print(f"Resellada '{id_actividad}' con la huella nueva.")

    print(f"{fila['apellidos_nombres']}: {anterior} -> {nuevo}   ({motivo.strip()})")
    print("Anotado en privado/bitacora.csv.")


def bonificar(id_actividad, delta, motivo, tope=None):
    """Suma (o resta) el mismo puntaje a todos los alumnos de una actividad.

    Nace de un caso real: una pregunta del formulario estaba mal formulada y el
    docente compenso con +2 a todo el mundo, sin pasar del maximo. Hacerlo a
    mano sobre 20 filas es justo donde se cuela el error que luego el alumno
    reclama; aqui es una sola orden, con tope y con rastro en la bitacora.

    El tope sale de 'max_puntos' en actividades.csv si no se pasa a mano. Los
    alumnos sin puntaje registrado NO reciben la bonificacion: no se le puede
    sumar 2 a quien no entrego.
    """
    if not motivo or not motivo.strip():
        sys.exit("Falta --motivo. Una bonificacion sin razon escrita no se puede defender.")

    actividades = {r["id"]: r for r in leer(ACTIVIDADES)}
    if id_actividad not in actividades:
        sys.exit(f"No existe la actividad '{id_actividad}' en actividades.csv")

    if tope is None:
        crudo = actividades[id_actividad].get("max_puntos", "").strip()
        if not crudo:
            sys.exit(f"'{id_actividad}' no tiene max_puntos definido: pasa --tope a mano.")
        tope = float(crudo.replace(",", "."))

    delta = float(str(delta).replace(",", "."))
    filas = leer(PUNTOS)
    campos = list(filas[0].keys())
    cambios, topados = [], 0

    for fila in filas:
        if fila["id_actividad"] != id_actividad or not str(fila["puntos"]).strip():
            continue
        antes = float(str(fila["puntos"]).replace(",", "."))
        despues = min(antes + delta, tope)
        if despues == antes:
            topados += 1
            continue
        fila["puntos"] = f"{despues:g}"
        cambios.append((fila["apellidos_nombres"], antes, despues))

    if not cambios:
        print("Ningun puntaje cambia (todos estaban en el tope). Sin escribir nada.")
        return

    escribir(PUNTOS, campos, filas)

    ahora = datetime.datetime.now().isoformat(timespec="seconds")
    escribir(BITACORA, CAMPOS_BITACORA, leer(BITACORA) + [
        {"fecha_hora": ahora, "id_actividad": id_actividad, "alumno": nombre,
         "valor_anterior": f"{antes:g}", "valor_nuevo": f"{despues:g}",
         "motivo": f"{motivo.strip()} (bonificacion {delta:+g} con tope {tope:g})"}
        for nombre, antes, despues in cambios
    ])

    registrados = sellos()
    if id_actividad in registrados:
        h, n = huella(id_actividad)
        registrados[id_actividad].update(huella=h, n_registros=str(n))
        escribir(SELLOS, CAMPOS_SELLO, [registrados[k] for k in sorted(registrados)])
        print(f"Resellada '{id_actividad}' con la huella nueva.")

    print(f"Bonificacion {delta:+g} sobre '{id_actividad}', tope {tope:g}:")
    for nombre, antes, despues in cambios:
        print(f"  {nombre:36} {antes:g} -> {despues:g}")
    print(f"\n  {len(cambios)} modificados, {topados} ya estaban en el tope.")
    print("  Todo anotado en privado/bitacora.csv.")


def main():
    p = argparse.ArgumentParser(description="Candado y bitacora de las notas.")
    sub = p.add_subparsers(dest="orden", required=True)

    sub.add_parser("verificar", help="comprueba que ninguna nota cerrada haya cambiado")

    c = sub.add_parser("cerrar", help="sella una actividad ya revisada")
    c.add_argument("id_actividad")

    m = sub.add_parser("modificar", help="cambia un puntaje sellado, con motivo obligatorio")
    m.add_argument("id_actividad")
    m.add_argument("alumno")
    m.add_argument("puntos")
    m.add_argument("--motivo", required=True, help="por que se cambia; queda en la bitacora")

    b = sub.add_parser("bonificar", help="suma el mismo puntaje a todos, con tope y motivo")
    b.add_argument("id_actividad")
    b.add_argument("delta", help="puntos a sumar, p. ej. 2 o -1")
    b.add_argument("--tope", type=float, default=None, help="maximo; por defecto el max_puntos de la actividad")
    b.add_argument("--motivo", required=True, help="por que se bonifica; queda en la bitacora")

    args = p.parse_args()
    if args.orden == "verificar":
        print("Verificando notas cerradas:")
        sys.exit(1 if verificar() else 0)
    elif args.orden == "cerrar":
        cerrar(args.id_actividad)
    elif args.orden == "modificar":
        modificar(args.id_actividad, args.alumno, args.puntos, args.motivo)
    elif args.orden == "bonificar":
        bonificar(args.id_actividad, args.delta, args.motivo, args.tope)


if __name__ == "__main__":
    main()
