#!/usr/bin/env python3
"""
La aritmetica de las notas del curso. Fuente unica de verdad.

Por que este archivo existe aparte: las notas se muestran en dos sitios, el
tablero local (tablero.py) y la pagina de Calificaciones de la web
(exportar_notas.py). Si cada uno hiciera su propia cuenta, un dia divergirian
y el alumno veria una nota distinta de la que ve el docente. Aqui se calcula
una sola vez; los dos consumidores solo dibujan lo que salga de 'modelo()'.

ESTRUCTURA EN TRES NIVELES

    Nota 1 ......... promedio de Tarea 1, Tarea 2 y Tarea 3
      Tarea 1 ...... suma de sus actividades (HFSS + formulario = 20)
        actividad .. lo que se corrige y se registra en puntos.csv
    Nota 2 ......... Dipolo
    Nota 3 ......... Loop

    Nota final = ( Nota 1 + Nota 2 + Nota 3 ) / 3

Las tres tareas pequenas juntas pesan lo mismo que un solo laboratorio; por eso
se promedian entre ellas antes de entrar a la nota final.

LO QUE NO SE HA RENDIDO CUENTA COMO CERO. Los promedios dividen entre TODAS las
tareas, no solo entre las rendidas: la nota es la que saldria si el curso
cerrara hoy. Pero 'rendida' queda en False para que quien dibuje pueda mostrar
la celda vacia en vez de un 0: un 0 escrito es una calificacion puesta por el
docente, y confundir las dos cosas es lo que produce un reclamo.

ESCALADO. Una actividad puede corregirse sobre un puntaje y valer otro dentro
de su tarea: HFSS se corrige sobre 4 y aporta 10. En puntos.csv se guarda
SIEMPRE el puntaje crudo, tal como se corrigio, que es el que protege el sello
de notas.py; el escalado se aplica aqui, al calcular.
"""

import csv
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PRIVADO = RAIZ / "privado"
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
    """(tope_crudo, tope_efectivo, factor) de una actividad."""
    crudo = numero(act["max_puntos"])
    efectivo = numero(act.get("escala_a")) or crudo
    factor = (efectivo / crudo) if (crudo and efectivo) else 1.0
    return crudo, efectivo, factor


def modelo():
    """Devuelve el curso entero ya calculado, listo para dibujar o serializar."""
    import notas as candado

    alumnos = leer("alumnos.csv")
    filas_tarea = sorted(leer("tareas.csv"), key=lambda r: int(r["tarea"]))
    sellos = candado.sellos()

    # TODAS las actividades entran, tengan o no puntaje maximo: el docente ve la
    # estructura completa del curso desde el primer dia y la va rellenando.
    por_tarea = {}
    for act in leer("actividades.csv"):
        por_tarea.setdefault(act["tarea"], []).append(act)

    puntos = {}
    for fila in leer("puntos.csv"):
        p = numero(fila["puntos"])
        if p is not None:
            puntos[(fila["id_actividad"], fila["apellidos_nombres"])] = p

    # --- estructura: notas -> tareas -> actividades -------------------------
    notas = []
    for t in filas_tarea:
        if not notas or notas[-1]["numero"] != t["nota"]:
            notas.append({"numero": t["nota"], "tareas": []})
        actos = []
        for a in por_tarea.get(t["tarea"], []):
            crudo, efectivo, factor = topes(a)
            sello = sellos.get(a["id"])
            actos.append({
                "id": a["id"],
                "columna": a["id"].split("-", 1)[1].replace("-", " ").upper(),
                "actividad": a["actividad"],
                "crudo": crudo, "efectivo": efectivo, "factor": factor,
                "semana": a.get("semana") or None,
                "sesion": a.get("sesion") or None,
                "fecha": a.get("fecha") or None,
                "comentario": (a.get("comentario") or "").strip() or None,
                "sellada": bool(sello),
                "sello": ({"fecha": sello["fecha_cierre"], "registros": int(sello["n_registros"]),
                           "huella": sello["huella"]} if sello else None),
                "registrados": sum(1 for al in alumnos
                                   if (a["id"], al["apellidos_nombres"]) in puntos),
            })
        notas[-1]["tareas"].append({
            "tarea": t["tarea"], "etiqueta": t["etiqueta"], "titulo": t["titulo"],
            "actividades": actos,
            "tope": sum(a["efectivo"] or 0 for a in actos),
            "completa": bool(actos) and all(a["efectivo"] for a in actos),
            "sellada": bool(actos) and all(a["sellada"] for a in actos),
        })

    for n in notas:
        n["promedia"] = len(n["tareas"]) > 1
        n["sellada"] = bool(n["tareas"]) and all(t["sellada"] for t in n["tareas"])
        n["titulos"] = ", ".join(t["titulo"] for t in n["tareas"])

    total_tareas = len(filas_tarea)

    # --- cada alumno --------------------------------------------------------
    calculados = []
    for al in alumnos:
        nombre = al["apellidos_nombres"]
        crudos, valores, v_tareas, v_notas = {}, {}, {}, {}
        rendidas = 0

        for n in notas:
            suma_nota = 0.0
            for t in n["tareas"]:
                subtotal, alguno = 0.0, False
                for a in t["actividades"]:
                    p = puntos.get((a["id"], nombre))
                    if p is None:
                        continue
                    crudos[a["id"]] = p
                    valores[a["id"]] = p * a["factor"]
                    subtotal += valores[a["id"]]
                    alguno = True
                # Lo no rendido suma 0 y baja el promedio, pero 'rendida' queda
                # en False para que la celda salga vacia y no como un 0 puesto.
                v_tareas[t["tarea"]] = {"suma": subtotal, "rendida": alguno}
                suma_nota += subtotal
                rendidas += 1 if alguno else 0
            # Se divide entre TODAS las tareas de la nota, rendidas o no.
            v_notas[n["numero"]] = suma_nota / len(n["tareas"])

        final = sum(v_notas.values()) / len(v_notas) if v_notas else 0.0
        calculados.append({
            "nombre": nombre, "grupo": al["grupo"], "correo": al.get("correo") or None,
            "crudos": crudos, "valores": valores,
            "tareas": v_tareas, "notas": v_notas,
            "final": final, "rendidas": rendidas, "total_tareas": total_tareas,
            "provisional": rendidas < total_tareas,
        })

    grupos = {}
    for c in sorted(calculados, key=lambda c: (c["grupo"], c["nombre"])):
        grupos.setdefault(c["grupo"], []).append(c)

    return {
        "curso": CURSO, "periodo": PERIODO,
        "formula": " + ".join(f"Nota {n['numero']}" for n in notas),
        "divisor": len(notas),
        "notas": notas,
        "grupos": grupos,
        "total_tareas": total_tareas,
        "alterados": [r[0] for r in candado.verificar(silencioso=True)],
    }
