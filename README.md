# Campeones argentinos de boxeo

Sitio de **El Termo Boxeo** con los argentinos que pelearon por un título mundial de boxeo (WBA, WBC, IBF, WBO), con sus reinados, defensas, retadores, interinos, campeones argentinos (FAB) y sudamericanos, líneas de tiempo por categoría y los combates entre argentinos mundialistas.

Sitio: https://eltermoboxeo-ar.github.io

## Redes
- YouTube: https://www.youtube.com/@EltermoBoxeo
- X: https://x.com/Emanuel34C
- Instagram: https://www.instagram.com/eltermoboxeo

## Datos y créditos
- Los reinados mundiales (WBA, WBC, IBF, WBO) y sus defensas se calculan a partir de [Open Boxing](https://openboxing.org) ([repositorio](https://github.com/edhwright/open-boxing)), cuyo código tiene licencia MIT. Las peleas argentinas por título, los interinos, los campeones FAB y sudamericanos y los combates entre argentinos salen de planillas propias.
- Open Boxing no registra títulos interinos (INT): esos reinados se deducen de las peleas.
- Los reinados FAB y sudamericanos tienen solo años, sin fechas exactas.

## Cómo está armado
Sitio estático, sin dependencias: una página HTML por boxeador y por categoría (`/boxeador/nombre/`, `/categoria/mosca/`), más `assets/` con el estilo, el código y los datos. Funciona tal cual en GitHub Pages.
