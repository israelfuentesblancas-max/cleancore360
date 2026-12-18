# CleanCore360.Web — Estabilización técnica y seguridad SEO V1.1

## Estado de publicación

**Bloqueada por seguridad.** Next.js 14.2.35 conserva avisos críticos en la auditoría de producción y la rama 14.x está fuera de soporte. La compilación, ESLint y las pruebas SEO locales pasan. La migración mayor queda pendiente de autorización. [Política de soporte](https://nextjs.org/support-policy) · [Avisos de Next.js](https://github.com/vercel/next.js/security/advisories)

## Dependencias antes y después

| Dependencia | Antes | Después |
| --- | --- | --- |
| `next`, `eslint-config-next`, `@next/eslint-plugin-next` | 14.2.3 | 14.2.35 |
| PostCSS directo | 8.5.12 | 8.5.35 |
| PostCSS usado por Next.js | 8.4.31 | 8.5.35 mediante override acotado a `next` |
| `glob` del plugin de Next.js | 10.3.10 | 10.5.0 mediante override acotado al plugin |
| React y React DOM | 18.3.1 | 18.3.1 |
| ESLint | 8.57.1 | 8.57.1 |
| TypeScript | 5.9.3 | 5.9.3 |
| Tailwind CSS | 3.4.19 | 3.4.19 |
| Node.js y npm locales | 24.22.1 y 11.19.1 | 24.22.1 y 11.19.1 |

Se ejecutaron `npm audit`, `npm audit --omit=dev`, `npm audit --json`, `npm outdated` y `npm ls --depth=0` al inicio. Se alinearon los paquetes de Next.js en 14.2.35, se aplicó `npm audit fix` en modo compatible y se actualizaron PostCSS y `glob` dentro de sus respectivas ramas mayores. `npm ci` reprodujo el lockfile y `npm ls postcss glob --all` confirmó las versiones efectivas. Node.js 24 satisface el requisito de Node.js ≥18.17 para Next.js 14.2.35 y es una rama disponible en Vercel. Se verificó la compatibilidad local con React y TypeScript. La versión configurada y la compilación real de Vercel quedan sin verificar. [Versiones de Node.js en Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Alcance | Críticas | Altas | Moderadas | Bajas | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Completo, inicial | 2 | 12 | 7 | 0 | 21 |
| Completo, final | 1 | 0 | 8 | 0 | 9 |
| Producción, inicial | 1 | 3 | 0 | 0 | 4 |
| Producción, final | 1 | 0 | 0 | 0 | 1 |

Las cifras cuentan paquetes y dependencias afectadas indirectamente según npm. El anexo enumera los avisos individuales, que tienen su propia gravedad. En producción se cerraron los hallazgos de `nanoid`, `postcss` y `source-map-js`. En desarrollo se eliminó el crítico de `cross-spawn` con la actualización a 7.1.2 y se corrigió el aviso alto de `glob` en el plugin con 10.5.0. Los avisos moderados de `glob` y `minimatch` siguen afectando a la cadena de herramientas de lint. Las dos auditorías finales salieron con código 1 por hallazgos pendientes.

### Exposición del proyecto

- La página usa App Router, respuestas de React Server Components y `next/image` con recursos locales. Los avisos de caché RSC y del optimizador merecen revisión antes del despliegue. El código se revisó de forma estática y las pruebas se limitaron a navegación y solicitudes normales.
- El código de la landing carece de Server Actions propias, middleware, rewrites, `remotePatterns`, scripts `beforeInteractive`, CSP con nonces y rutas de Pages Router. Eso limita la aplicabilidad de los avisos condicionados a esas funciones. El formulario publica a un proveedor externo desde el navegador. La ejecución remota específica de servidores Windows aplica al entorno de ese tipo indicado por el aviso. Los avisos de imágenes AVIF y SVG tienen condiciones adicionales de plataforma, bibliotecas y entrada. La imagen social y los archivos de catálogo probados son JPEG y PNG. [Aviso para servidores Windows](https://github.com/advisories/GHSA-p293-qw3h-jr36) · [AVIF](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) · [SVG](https://github.com/advisories/GHSA-2464-fhr4-w9xw)
- PostCSS, sus dependencias de análisis y generación de mapas y la cadena ESLint procesan fuentes locales del repositorio en compilación o lint. Las rutas que requieren CSS, glob, YAML o patrones no confiables tienen exposición limitada en ese flujo. `nanoid` y `source-map-js` se instalaron transitivamente por PostCSS. La landing carece de generación propia de identificadores para autenticación.

## ESLint e imagen social

- `.eslintrc.json` extiende `next/core-web-vitals`. `npm run lint` se ejecutó con código 0, con cero errores y cero advertencias. La configuración carece de reglas desactivadas y el código de la landing no necesitó correcciones de lint.
- `public/productos-social.jpg` pasó de 1024 × 1024 y 647 069 bytes a **1200 × 630 y 84 536 bytes**, una reducción del **86,9 %**. La composición conserva la fotografía completa a proporción original y usa los colores y el texto comercial del sitio. Se revisó visualmente la imagen terminada. `src/app/site.ts` y `src/app/layout.tsx` comparten URL, dimensiones, tipo JPEG y texto alternativo entre Open Graph y Twitter Cards.

## Pruebas de producción local

| Prueba | Resultado |
| --- | --- |
| `npm run build` | Correcto en Next.js 14.2.35. Portada, robots y sitemap prerenderizados. La portada reportó 101 kB de JavaScript de primera carga. |
| `npm run lint` | Correcto, sin interacción. |
| HTTP | `/`, `/robots.txt`, `/sitemap.xml` y `/productos-social.jpg` devolvieron `200`. El JPEG se sirvió como `image/jpeg`. Una ruta inexistente devolvió `404`. |
| SEO | Título, descripción, `es-MX`, canónica HTTPS con `www`, robots y referencia al sitemap verificados. `metadataBase` resuelve las imágenes al dominio oficial. El XML se analizó y solo incluye `https://www.cleancore360.com/`. Open Graph y Twitter Cards emitieron 1200 × 630. `Organization` y `WebSite` se analizaron desde el HTML inicial y conservan la relación `publisher`. |
| Interacciones | Chrome verificó anclas, un H1, etiquetas del formulario, validación nativa, apertura del catálogo con Enter y desde la tarjeta, carga de imagen, cierre con Escape y con el botón y retorno del foco. Se comprobó la adaptación a 320, 360, 768 y 1280 px. El formulario quedó sin envío. |
| Git | `git status --short`, `git diff --check` y `git diff` ejecutados. Cambios locales en `main`, con el índice sin preparar. Se conservan los cambios de V1.0. |

Se detuvo la instancia local usada en las pruebas. No hubo commit, push, publicación ni cambios en Vercel, Cloudflare, túneles o Search Console.

### Lighthouse móvil

| Indicador | Resultado |
| --- | ---: |
| Performance | 100 |
| Accessibility | 96 |
| Best Practices | 96 |
| SEO | 100 |
| LCP | 754–755 ms |
| CLS | 0,0011 |
| TBT | 0 ms |
| FCP | 754–755 ms |
| Speed Index | 754–755 ms |

Dos mediciones de laboratorio con Lighthouse 13.9.0, Chrome 159 sin interfaz, perfil móvil y limitación simulada en loopback. El reporte detectó contraste insuficiente en algunos textos existentes y un `404` en consola por el favicon ausente. Quedan pendientes el ajuste de contraste y un favicon oficial. Next.js también informó la ausencia de `sharp` opcional en local. TBT mide bloqueo en laboratorio. INP y los datos de usuarios reales no se midieron. [Definición de TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time)

## Migración mayor propuesta y reversión

1. Tras autorización, crear una rama desde la V1.1 y registrar el baseline de dependencias, builds y pruebas. Usar **Next.js 16.5.3** y `eslint-config-next` 16.5.3, o un parche posterior de 16.x verificado antes de instalar. 16.x es LTS activa y 16.5.3 es la versión estable consultada y la propuesta por npm para los avisos pendientes. 15.5.31 es una alternativa de LTS en mantenimiento con menor horizonte de soporte. [Versión 16.5.3](https://github.com/vercel/next.js/releases/tag/v16.5.3) · [Versión 15.5.31](https://github.com/vercel/next.js/releases/tag/v15.5.31)
2. Alinear React y React DOM con React 19 estable y sus tipos según la guía para App Router. Revisar dependencias con peers, incluida `lucide-react`; aplicar el cambio compatible que sea necesario. Usar ESLint 9 o 10 compatible con `eslint-config-next`, configuración plana y `eslint .` en lugar de `next lint`. Next.js 16 requiere Node.js ≥20.9 y TypeScript ≥5.1. Confirmar Node.js 24 en el entorno de compilación. [Guía de Next.js 15](https://nextjs.org/docs/app/guides/upgrading/version-15) · [Guía de Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
3. Archivos a revisar en esa rama. `package.json`, `package-lock.json`, `.eslintrc.json` y su reemplazo `eslint.config.mjs`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/robots.ts` y `src/app/sitemap.ts`. Validar cambios de Turbopack por defecto, acceso asíncrono a APIs de solicitud donde corresponda, caché, tamaño y calidad de imágenes, generación de metadatos e hidratación. Revisar si los overrides transitorios siguen siendo necesarios antes de retirarlos.
4. Ejecutar instalación limpia, lint, build, auditorías completas y de producción, pruebas HTTP y SEO, catálogos con teclado y pruebas de escritorio y móvil. Validar con un Preview autorizado antes de promocionar. Una auditoría sin avisos conocidos para el lockfile de la migración forma parte de esa verificación.
5. Para revertir solo la V1.1 local, recuperar los `package*.json` anteriores y reinstalar con `npm ci`; retirar `.eslintrc.json` y restaurar los campos sociales de V1.0 y el JPEG original mediante una copia de `public/productos.png`. Preservar las rutas y demás cambios SEO de V1.0. Para revertir una migración mayor futura, recuperar el manifiesto, lockfile, reglas de lint y archivos modificados de la revisión estable anterior. Si hubiera que revertir un despliegue autorizado, promocionar su último artefacto verificado y confirmar HTTP y metadatos. La V1.1 mantiene el bloqueante de seguridad y no sirve como destino de producción.

## Anexo de auditoría

El alcance de producción procede de `npm audit --omit=dev`. Las dependencias indirectamente afectadas heredan avisos de su cadena y carecen de un GHSA propio en esta auditoría.

| Paquete | Inicial → final | Relación y ámbito | Gravedad inicial → final | Aplicabilidad e impacto de actualizar |
| --- | --- | --- | --- | --- |
| `@next/eslint-plugin-next` | 14.2.3 → 14.2.35 | Transitiva · Desarrollo | Alta → Moderada | Análisis de archivos locales. Eliminar la cadena afectada requiere coordinar la configuración de lint. |
| `@typescript-eslint/parser` | 7.2.0 → 8.76.0 | Transitiva · Desarrollo | Alta → Corregida | Análisis TypeScript en lint. Verificar reglas y compatibilidad tras cambiar el parser transitivo. |
| `@typescript-eslint/typescript-estree` | 7.2.0 → 8.76.0 | Transitiva · Desarrollo | Alta → Corregida | Parseo de módulos en lint. Puede cambiar diagnósticos y compatibilidad con TypeScript. |
| `baseline-browser-mapping` | 2.10.24 → 2.11.45 | Transitiva · Desarrollo | Moderada → Corregida | Datos de navegadores usados en compilación. Puede cambiar los destinos CSS. |
| `brace-expansion` | 1.1.14, 2.1.0 → 1.1.22, 2.1.8, 5.1.6 | Transitiva · Desarrollo | Alta → Corregida | Expansión de patrones locales en lint. Puede cambiar coincidencias en archivos. |
| `browserslist` | 4.28.2 → 4.29.6 | Transitiva · Desarrollo | Alta → Corregida | Selección de navegadores en compilación. Puede cambiar el CSS generado. |
| `cross-spawn` | 7.0.6 → 7.1.2 | Transitiva · Desarrollo | Crítica → Corregida | Ejecución de subprocesos durante el uso de herramientas locales. Verificar instalación y lint en Windows. |
| `eslint` | 8.57.1 → 8.57.1 | Directa · Desarrollo | Moderada → Moderada | Cadena de caché y archivos del lint. La actualización mayor requiere adaptar scripts y configuración. |
| `eslint-config-next` | 14.2.3 → 14.2.35 | Directa · Desarrollo | Alta → Moderada | Configuración de lint. Su versión debe seguir alineada con Next.js. |
| `file-entry-cache` | 6.0.1 → 6.0.1 | Transitiva · Desarrollo | Moderada → Moderada | Caché de lint. Corregir a través de ESLint y verificar diagnósticos. |
| `flat-cache` | 3.2.0 → 3.2.0 | Transitiva · Desarrollo | Moderada → Moderada | Caché transitiva de lint. Corregir a través de ESLint y verificar su ejecución. |
| `glob` | 10.3.10, 7.2.3 → 10.5.0, 7.2.3 | Transitiva · Desarrollo | Alta → Moderada | Exploración local para lint. Los scripts carecen de uso de la CLI afectada. Una rama mayor puede cambiar las API de coincidencia. |
| `js-yaml` | 4.1.1 → 4.3.3 | Transitiva · Desarrollo | Alta → Corregida | Configuración local de lint. Verificar que reglas y configuraciones sigan cargando. |
| `minimatch` | 9.0.3, 9.0.9 → 9.0.9 | Transitiva · Desarrollo | Alta → Moderada | Patrones de lint y búsqueda local de archivos. Cambios de rama pueden alterar coincidencias. |
| `nanoid` | 3.3.11 → 3.3.20 | Transitiva · Producción | Alta → Corregida | Transitivo de PostCSS. Sin uso propio para identificadores. Verificado mediante build. |
| `next` | 14.2.3 → 14.2.35 | Directa · Producción | Crítica → Crítica | Framework, App Router e imágenes. Exposición según función afectada. La migración puede cambiar caché, imágenes, compilación y lint. |
| `postcss` | 8.4.31, 8.5.12 → 8.5.35 | Directa · Producción transitiva y desarrollo directo | Alta → Corregida | CSS local de compilación. Los avisos requieren entradas CSS o mapas con características específicas. Verificar estilos y build. |
| `postcss-selector-parser` | 6.1.2 → 6.1.6 | Transitiva · Desarrollo | Moderada → Corregida | Selectores de fuentes CSS locales. Verificar CSS generado. |
| `rimraf` | 3.0.2 → 3.0.2 | Transitiva · Desarrollo | Moderada → Moderada | Operaciones de archivos en utilidades de caché de lint. Actualizar con su consumidor para preservar la API. |
| `semver` | 6.3.1, 7.7.4 → 6.3.2, 7.8.6 | Transitiva · Desarrollo | Moderada → Corregida | Resolución de versiones en tooling. Verificar carga de reglas y plugins. |
| `source-map-js` | 1.2.1 → 1.3.0 | Transitiva · Producción | Alta → Corregida | Mapas transitivos de PostCSS. Procesa fuentes locales en compilación. Verificar el build. |

### Avisos individuales

La corrección indica la primera versión fuera del rango de npm listado para cada rama afectada. Cada aviso puede enumerar otras ramas parcheadas. Para la migración de producción, la versión propuesta es Next.js 16.5.3.

| Paquete | GHSA | Gravedad del aviso | Rango inicial según npm | Corrección en el rango listado | Estado final |
| --- | --- | --- | --- | --- | --- |
| `baseline-browser-mapping` | [GHSA-w5vr-8v7q-w6rv](https://github.com/advisories/GHSA-w5vr-8v7q-w6rv) | Moderada | `>=2.0.0 <2.11.0` | 2.11.0 | Corregido |
| `brace-expansion` | [GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp) | Alta | `>=2.0.0 <2.1.2`, `<1.1.16` | 2.1.2, 1.1.16 | Corregido |
| `brace-expansion` | [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg) | Alta | `<1.1.17`, `>=2.0.0 <2.1.3` | 1.1.17, 2.1.3 | Corregido |
| `brace-expansion` | [GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895) | Alta | `>=2.0.0 <2.1.4`, `<1.1.18` | 2.1.4, 1.1.18 | Corregido |
| `brace-expansion` | [GHSA-q2hr-2g5m-vwhr](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) | Moderada | `<1.1.21`, `>=2.0.0 <2.1.7` | 1.1.21, 2.1.7 | Corregido |
| `brace-expansion` | [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7) | Alta | `<1.1.20`, `>=2.0.0 <2.1.6` | 1.1.20, 2.1.6 | Corregido |
| `brace-expansion` | [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) | Alta | `<1.1.19`, `>=2.0.0 <2.1.5` | 1.1.19, 2.1.5 | Corregido |
| `browserslist` | [GHSA-c83g-rgw3-j3cx](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) | Alta | `<=4.28.6` | 4.28.7 | Corregido |
| `browserslist` | [GHSA-73wf-gq98-2v4g](https://github.com/advisories/GHSA-73wf-gq98-2v4g) | Alta | `<=4.28.6` | 4.28.7 | Corregido |
| `cross-spawn` | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | Crítica | `>=7.0.0 <7.1.0` | 7.1.0 | Corregido |
| `cross-spawn` | [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) | Alta | `>=7.0.4 <7.1.0` | 7.1.0 | Corregido |
| `cross-spawn` | [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | Alta | `>=7.0.0 <7.1.1` | 7.1.1 | Corregido |
| `glob` | [GHSA-5j98-mcp5-4vw2](https://github.com/advisories/GHSA-5j98-mcp5-4vw2) | Alta | `>=10.2.0 <10.5.0` | 10.5.0 | Corregido |
| `glob` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | Moderada | `>=9.0.0 <13.0.7` | 13.0.7 | Pendiente |
| `glob` | [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | Moderada | `<=14.0.5` | 14.0.6 | Pendiente |
| `js-yaml` | [GHSA-h67p-54hq-rp68](https://github.com/advisories/GHSA-h67p-54hq-rp68) | Moderada | `>=4.0.0 <=4.1.1` | 4.1.2 | Corregido |
| `js-yaml` | [GHSA-52cp-r559-cp3m](https://github.com/advisories/GHSA-52cp-r559-cp3m) | Alta | `>=4.0.0 <4.3.0` | 4.3.0 | Corregido |
| `js-yaml` | [GHSA-5p4m-2wfm-xmqj](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj) | Alta | `>=4.0.0 <4.3.1` | 4.3.1 | Corregido |
| `js-yaml` | [GHSA-2883-xcg3-v3hh](https://github.com/advisories/GHSA-2883-xcg3-v3hh) | Alta | `>=4.0.0 <4.3.2` | 4.3.2 | Corregido |
| `minimatch` | [GHSA-3ppc-4f35-3m26](https://github.com/advisories/GHSA-3ppc-4f35-3m26) | Alta | `>=9.0.0 <9.0.6` | 9.0.6 | Corregido |
| `minimatch` | [GHSA-7r86-cg39-jmmj](https://github.com/advisories/GHSA-7r86-cg39-jmmj) | Alta | `>=9.0.0 <9.0.7` | 9.0.7 | Corregido |
| `minimatch` | [GHSA-23c5-xmqv-rm74](https://github.com/advisories/GHSA-23c5-xmqv-rm74) | Alta | `>=9.0.0 <9.0.7` | 9.0.7 | Corregido |
| `minimatch` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | Moderada | `>=7.0.0 <11.0.1` | 11.0.1 | Pendiente |
| `minimatch` | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | Moderada | `>=7.4.0 <=11.0.7` | 11.0.8 | Pendiente |
| `nanoid` | [GHSA-28wg-ghj8-5hjv](https://github.com/advisories/GHSA-28wg-ghj8-5hjv) | Alta | `<3.3.16` | 3.3.16 | Corregido |
| `nanoid` | [GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8) | Alta | `<3.3.18` | 3.3.18 | Corregido |
| `nanoid` | [GHSA-xwg4-73v4-xw9w](https://github.com/advisories/GHSA-xwg4-73v4-xw9w) | Alta | `<3.3.12` | 3.3.12 | Corregido |
| `next` | [GHSA-gp8f-8m3g-qvj9](https://github.com/advisories/GHSA-gp8f-8m3g-qvj9) | Alta | `>=14.0.0 <14.2.10` | 14.2.10 | Corregido |
| `next` | [GHSA-g77x-44xx-532m](https://github.com/advisories/GHSA-g77x-44xx-532m) | Moderada | `>=10.0.0 <14.2.7` | 14.2.7 | Corregido |
| `next` | [GHSA-7m27-7ghc-44w9](https://github.com/advisories/GHSA-7m27-7ghc-44w9) | Moderada | `>=14.0.0 <14.2.21` | 14.2.21 | Corregido |
| `next` | [GHSA-3h52-269p-cp9r](https://github.com/advisories/GHSA-3h52-269p-cp9r) | Baja | `>=13.0 <14.2.30` | 14.2.30 | Corregido |
| `next` | [GHSA-g5qg-72qw-gw5v](https://github.com/advisories/GHSA-g5qg-72qw-gw5v) | Moderada | `>=0.9.9 <14.2.31` | 14.2.31 | Corregido |
| `next` | [GHSA-7gfc-8cq8-jh5f](https://github.com/advisories/GHSA-7gfc-8cq8-jh5f) | Alta | `>=9.5.5 <14.2.15` | 14.2.15 | Corregido |
| `next` | [GHSA-4342-x723-ch2f](https://github.com/advisories/GHSA-4342-x723-ch2f) | Moderada | `>=0.9.9 <14.2.32` | 14.2.32 | Corregido |
| `next` | [GHSA-xv57-4mr9-wg8v](https://github.com/advisories/GHSA-xv57-4mr9-wg8v) | Moderada | `>=0.9.9 <14.2.31` | 14.2.31 | Corregido |
| `next` | [GHSA-qpjv-v59x-3qc4](https://github.com/advisories/GHSA-qpjv-v59x-3qc4) | Baja | `>=0.9.9 <14.2.24` | 14.2.24 | Corregido |
| `next` | [GHSA-mwv6-3258-q52c](https://github.com/advisories/GHSA-mwv6-3258-q52c) | Alta | `>=13.3.0 <14.2.34` | 14.2.34 | Corregido |
| `next` | [GHSA-5j59-xgg2-r9c4](https://github.com/advisories/GHSA-5j59-xgg2-r9c4) | Alta | `>=13.3.1-canary.0 <14.2.35` | 14.2.35 | Corregido |
| `next` | [GHSA-9g9p-9gw9-jx7f](https://github.com/advisories/GHSA-9g9p-9gw9-jx7f) | Moderada | `>=10.0.0 <15.5.10` | 15.5.10 | Pendiente |
| `next` | [GHSA-h25m-26qc-wcjf](https://github.com/advisories/GHSA-h25m-26qc-wcjf) | Alta | `>=13.0.0 <15.0.8` | 15.0.8 | Pendiente |
| `next` | [GHSA-f82v-jwr5-mffw](https://github.com/advisories/GHSA-f82v-jwr5-mffw) | Crítica | `>=14.0.0 <14.2.25` | 14.2.25 | Corregido |
| `next` | [GHSA-ggv3-7p47-pfv8](https://github.com/advisories/GHSA-ggv3-7p47-pfv8) | Moderada | `>=9.5.0 <15.5.13` | 15.5.13 | Pendiente |
| `next` | [GHSA-3x4c-7xq6-9pq8](https://github.com/advisories/GHSA-3x4c-7xq6-9pq8) | Moderada | `>=10.0.0 <15.5.14` | 15.5.14 | Pendiente |
| `next` | [GHSA-q4gf-8mx6-v5v3](https://github.com/advisories/GHSA-q4gf-8mx6-v5v3) | Alta | `>=13.0.0 <15.5.15` | 15.5.15 | Pendiente |
| `next` | [GHSA-8h8q-6873-q5fj](https://github.com/advisories/GHSA-8h8q-6873-q5fj) | Alta | `>=13.0.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-3g8h-86w9-wvmq](https://github.com/advisories/GHSA-3g8h-86w9-wvmq) | Baja | `>=12.2.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-ffhc-5mcf-pf4q](https://github.com/advisories/GHSA-ffhc-5mcf-pf4q) | Moderada | `>=13.4.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-vfv6-92ff-j949](https://github.com/advisories/GHSA-vfv6-92ff-j949) | Baja | `>=13.4.6 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-gx5p-jg67-6x7h](https://github.com/advisories/GHSA-gx5p-jg67-6x7h) | Moderada | `>=13.0.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-h64f-5h5j-jqjh](https://github.com/advisories/GHSA-h64f-5h5j-jqjh) | Moderada | `>=10.0.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-c4j6-fc7j-m34r](https://github.com/advisories/GHSA-c4j6-fc7j-m34r) | Alta | `>=13.4.13 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-wfc6-r584-vfw7](https://github.com/advisories/GHSA-wfc6-r584-vfw7) | Moderada | `>=14.2.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-36qx-fr4f-26g5](https://github.com/advisories/GHSA-36qx-fr4f-26g5) | Alta | `>=12.2.0 <15.5.16` | 15.5.16 | Pendiente |
| `next` | [GHSA-m99w-x7hq-7vfj](https://github.com/advisories/GHSA-m99w-x7hq-7vfj) | Alta | `>=13.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-89xv-2m56-2m9x](https://github.com/advisories/GHSA-89xv-2m56-2m9x) | Alta | `>=14.1.1 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-68g3-v927-f742](https://github.com/advisories/GHSA-68g3-v927-f742) | Moderada | `>=13.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-4633-3j49-mh5q](https://github.com/advisories/GHSA-4633-3j49-mh5q) | Moderada | `>=13.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-4c39-4ccg-62r3](https://github.com/advisories/GHSA-4c39-4ccg-62r3) | Moderada | `>=13.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-p9j2-gv94-2wf4](https://github.com/advisories/GHSA-p9j2-gv94-2wf4) | Alta | `>=12.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-955p-x3mx-jcvp](https://github.com/advisories/GHSA-955p-x3mx-jcvp) | Moderada | `>=13.0.0 <15.5.21` | 15.5.21 | Pendiente |
| `next` | [GHSA-p293-qw3h-jr36](https://github.com/advisories/GHSA-p293-qw3h-jr36) | Crítica | `>=13.4.0 <15.5.24` | 15.5.24 | Pendiente |
| `next` | [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) | Crítica | `>=10.0.0 <15.5.24` | 15.5.24 | Pendiente |
| `next` | [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | Crítica | `>=10.0.0 <=15.5.27` | 15.5.28 | Pendiente |
| `next` | [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) | Alta | `>=13.0.0 <=15.5.27` | 15.5.28 | Pendiente |
| `next` | [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) | Moderada | `<=15.5.28` | 15.5.29 | Pendiente |
| `postcss` | [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) | Moderada | `<8.5.10` | 8.5.10 | Corregido |
| `postcss` | [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) | Alta | `<=8.5.11` | 8.5.12 | Corregido |
| `postcss` | [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) | Moderada | `<=8.5.22` | 8.5.23 | Corregido |
| `postcss` | [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) | Alta | `<=8.5.17` | 8.5.18 | Corregido |
| `postcss-selector-parser` | [GHSA-w9m9-85wc-3x92](https://github.com/advisories/GHSA-w9m9-85wc-3x92) | Baja | `>=6.1.0 <6.1.3` | 6.1.3 | Corregido |
| `postcss-selector-parser` | [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) | Moderada | `<6.1.5` | 6.1.5 | Corregido |
| `semver` | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | Moderada | `>=7.0.0 <7.8.6`, `>=6.0.0 <6.3.2` | 7.8.6, 6.3.2 | Corregido |
| `source-map-js` | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) | Alta | `>=1.0.0 <1.2.2` | 1.2.2 | Corregido |
