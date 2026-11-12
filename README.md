# Calculadora de array lineal

Herramienta de la **Práctica 4** de *Antenas y Propagación* (UCSP, 2026-2). Escribe la frecuencia, la distancia entre elementos y el número de elementos, y la calculadora muestra paso a paso, con las ecuaciones y tus datos reemplazados, dónde caen los máximos, los ceros y los lóbulos secundarios, el ancho del haz y un corte polar del plano xy. El modo *Por elemento* permite poner la magnitud y la fase de cada elemento.

Es teoría con elementos ideales: no incluye el acoplamiento mutuo.

## Desarrollo local

```bash
cd web
npm ci
npm run dev
```

## Publicación

`.github/workflows/deploy.yml` compila y publica en GitHub Pages con cada push a `main`.