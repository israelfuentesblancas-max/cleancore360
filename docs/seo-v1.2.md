# CleanCore360.Web — SEO V1.2

**APROBADO TÉCNICAMENTE PARA PUBLICACIÓN.** La candidatura usa una rama mantenida, tiene cero vulnerabilidades conocidas en ambas auditorías de npm y pasó las pruebas estáticas, funcionales y SEO locales. La publicación y la validación en Vercel quedan sujetas a autorización.

## Respaldo y punto de partida

Se revisó Git en `main` con base `86690c9` y el índice vacío. Los cambios de V1.0 y V1.1, incluidos los archivos todavía sin rastrear, se respaldaron antes de editar. El ZIP contiene exclusivamente los 11 archivos de trabajo identificados por Git. Se verificó la coincidencia SHA-256 de cada entrada con su original. `node_modules`, `.next`, entornos y secretos quedaron fuera.

- Respaldo local externo `%LOCALAPPDATA%\CleanCore360.Web-backups\seo-v1.1-20261218-124952\working-tree.zip`.
- SHA-256 del ZIP `E7B8929A36761967802AA92005FE4A38993FE2B0CF7CE86A08E8307D9DDF2000`.
- `manifest.json`, junto al ZIP, registra la base, rama y hashes individuales.

## Versiones y compatibilidad

| Componente | V1.1 | V1.2 |
| --- | --- | --- |
| Next.js y `eslint-config-next` | 14.2.35 | 16.5.3 |
| React y React DOM | 18.3.1 | 19.3.1 |
| Tipos de React y React DOM | 18.3.28 / 18.3.7 | 19.3.4 / 19.3.0 |
| ESLint | 8.57.1 | 10.17.0 |
| `lucide-react` | 0.378.0 | 0.473.0, compatible con React 19 |
| PostCSS directo y de Next.js | 8.5.35 / 8.5.35 | 8.5.35 / 8.5.23 |
| Tailwind CSS / TypeScript | 3.4.19 / 5.9.3 | 3.4.19 / 5.9.3 |
| Node.js / npm locales | 24.22.1 / 11.19.1 | 24.22.1 / 11.19.1 |

El registro npm confirmó 16.5.3 como versión estable `latest`. La línea 16.x es LTS activa, declara React 19 como compatible y requiere Node.js ≥20.9 y TypeScript ≥5.1. El entorno local cumple también el requisito de Node de ESLint 10. Vercel admite Node 24. La versión configurada y el resultado de un build en Vercel se verificarán tras la autorización de publicación. [Next.js 16.5.3](https://github.com/vercel/next.js/releases/tag/v16.5.3) · [Soporte de Next.js](https://nextjs.org/support-policy) · [Guía de Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16) · [Node.js en Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

- Turbopack compiló con los scripts estándar. Next.js actualizó TypeScript a `react-jsx`, añadió `ES2017` y registró los tipos generados en desarrollo. Se conservaron App Router, `next/font` con Inter y las rutas estáticas. La portada carece de llamadas a APIs síncronas de solicitud que requieran migración. [Guía de Next.js 15](https://nextjs.org/docs/app/guides/upgrading/version-15) · [Guía de React 19](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- `eslint .` usa configuración plana con las reglas de Next.js, Core Web Vitals y TypeScript. La redirección del formulario se sincroniza con el origen del navegador mediante la referencia al campo oculto, con una URL oficial como valor inicial. Esto evita el estado derivado sin cambiar el envío comercial. [Configuración oficial de ESLint de Next.js](https://nextjs.org/docs/app/api-reference/config/eslint)
- Next.js declara compatibilidad con ESLint 10 en su guía de migración. npm emite avisos de pares de desarrollo porque `eslint-plugin-import`, `eslint-plugin-jsx-a11y` y `eslint-plugin-react` aún declaran soporte hasta ESLint 9. Se mantiene ESLint 10 porque 9.x ya está fuera de soporte. La instalación limpia y el lint se verificaron sin ignorar reglas. [Compatibilidad de ESLint en Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16#troubleshooting) · [Soporte de ESLint](https://eslint.org/version-support/)
- `next/image` usa `preload` para la imagen principal y conserva dimensiones, `sizes` y carga diferida del catálogo. Next.js instaló `sharp` 0.35.6 como dependencia opcional en esta plataforma. Se retiraron los overrides de PostCSS y `glob` de V1.1 y se verificó el nuevo árbol mediante auditoría. [API de Image](https://nextjs.org/docs/app/api-reference/components/image)

## Accesibilidad, favicon y archivos

- Los botones, textos y campos con contraste insuficiente usan tonos existentes de la paleta de marca y grises. Los enlaces y botones tienen un indicador de foco de dos tonos. Los campos resaltan borde y anillo al enfocarse y las anclas mantienen espacio bajo la navegación fija. Se conservaron el diálogo nativo, el regreso del foco al control que lo abrió y las etiquetas del formulario. [WCAG 2.2, contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2, foco visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
- `src/app/favicon.ico` reutiliza la «C» blanca en un cuadrado azul redondeado de la cabecera. Contiene tamaños 16, 32 y 48 px. La convención de archivos del App Router genera el enlace de icono y sirve `/favicon.ico`. [Convención oficial de favicon](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons)
- Archivos nuevos de V1.2: `eslint.config.mjs`, `src/app/favicon.ico` y este informe. Archivos modificados en V1.2: `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/page.tsx` y `src/app/globals.css`. Se retiró `.eslintrc.json` de V1.1 al cambiar a configuración plana. Los demás archivos SEO pendientes en Git vienen de V1.0 y V1.1.

## Seguridad antes y después

| Auditoría | V1.1 críticas / altas / moderadas / bajas | V1.2 críticas / altas / moderadas / bajas |
| --- | --- | --- |
| Completa | 1 / 0 / 8 / 0 | 0 / 0 / 0 / 0 |
| Producción | 1 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |

Las cifras cuentan paquetes afectados según npm. El nuevo lockfile cerró el hallazgo de producción de `next` y las cadenas de desarrollo de `glob` y `minimatch` que arrastraban avisos en ESLint y sus dependencias. Se verificaron `npm audit`, `npm audit --omit=dev`, `npm audit --json` y el árbol de dependencias directas. Los dos resultados JSON tienen `vulnerabilities` vacío. Se consultaron los avisos oficiales de Next.js para contrastar los hallazgos que afectaban 14.x. `npm outdated` reportó versiones posteriores disponibles para dependencias ajenas a esta migración. Estas comprobaciones reflejan la información disponible al probar el lockfile el 18 de diciembre de 2026. [Avisos de seguridad de Next.js](https://github.com/vercel/next.js/security/advisories)

## Pruebas de la candidatura

| Prueba | Resultado |
| --- | --- |
| `npm ci` | Instalación reproducible desde el lockfile final, código 0. npm mostró los avisos de pares de desarrollo de ESLint indicados arriba. |
| `npm run build` | Código 0 con Turbopack. Portada, robots y sitemap prerenderizados. |
| `npm run lint` | Código 0, sin errores ni advertencias de reglas. |
| `npx tsc --noEmit` | Código 0. |
| HTTP con `next start` en loopback | `200` para `/`, `/robots.txt`, `/sitemap.xml`, `/productos-social.jpg` y `/favicon.ico`. Una ruta inexistente devolvió `404`. El favicon se sirvió como icono con sus tres tamaños. |
| SEO | Idioma `es-MX`, título, descripción, `index, follow`, canónica HTTPS con `www`, resolución de imágenes por `metadataBase`, Open Graph y Twitter Cards de 1200 × 630 y enlace de favicon comprobados. El XML se analizó y solo enumera la raíz oficial. El JSON-LD inicial se analizó y enlaza `WebSite` con `Organization` mediante `publisher`. |
| Chrome | Sin errores de consola, errores de hidratación ni excepciones JavaScript en el flujo probado. Se comprobaron las anclas, la apertura del catálogo con teclado y desde la tarjeta, el cierre, el retorno del foco, los indicadores de foco, las etiquetas y la validación nativa del formulario. Se verificaron 320, 360, 768, 1280 y 1920 px. No se realizó ningún envío. |
| Git | Se revisaron `git status --short`, `git diff --check` y `git diff`. Índice vacío, sin errores de espacios, sin commit ni push. |

El servidor local de producción usado para estas comprobaciones fue detenido.

## Lighthouse móvil comparado

| Indicador | V1.1, referencia | V1.2, corrida 1 | V1.2, corrida 2 |
| --- | ---: | ---: | ---: |
| Performance | 100 | 100 | 100 |
| Accessibility | 96 | 100 | 100 |
| Best Practices | 96 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| LCP | 755 ms | 756 ms | 754 ms |
| CLS | 0,0011 | 0 | 0 |
| TBT | 0 ms | 36 ms | 8 ms |
| FCP | 755 ms | 756 ms | 754 ms |
| Speed Index | 755 ms | 756 ms | 754 ms |

Se usaron Lighthouse 13.9.0 y Chrome 159 en loopback, con el mismo perfil móvil simulado de V1.1, RTT de 150 ms, 1.638,4 kbps y multiplicador de ralentización de CPU 4×. En ambas corridas quedaron cerrados los hallazgos del contraste y el favicon. Se cumplieron las metas de Performance, Accessibility, Best Practices, SEO, LCP y CLS.

El TBT aumentó frente a V1.1. Los informes de diagnóstico muestran que el JavaScript transferido pasó de 103.766 a 153.080 bytes con el mismo número de archivos. Un chunk de Next.js concentró la mayor parte del tiempo de evaluación atribuido a scripts en ambas corridas de V1.2, con 133 y 111 ms respectivamente, frente a 50 ms para el mayor chunk atribuido en la referencia. La primera corrida también registró una tarea larga sin atribución. El incremento del JavaScript y la variación de tareas se registran para seguimiento. La comparación agrupa el cambio de framework, React y empaquetador. TBT es una métrica de laboratorio. INP y datos de campo quedan sin medir. [Definición de TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time)

## Publicación y reversión

1. Tras autorización expresa, revisar el diff y repetir `npm ci`, compilación, lint, TypeScript y auditoría de producción en el entorno de entrega. Verificar la versión Node en el proyecto de Vercel. Preparar el commit, el push y un Preview por el flujo existente.
2. Confirmar en el Preview los códigos HTTP, metadatos, accesibilidad y el catálogo sin enviar formularios. Tras autorización de producción, publicar y comprobar `www`, el redirect 308 del dominio raíz, la canónica, el XML y la accesibilidad de la imagen social y el favicon. Los pasos posteriores de Search Console figuran en [SEO V1.0](seo-v1.0.md).
3. Para recuperar el trabajo local V1.1, guardar primero los cambios posteriores que deban conservarse. Comparar `Get-FileHash` del ZIP con el manifiesto, extraer a un directorio temporal y comparar cada SHA-256 antes de copiar los once archivos de vuelta a sus rutas. Restaurar `src/app/globals.css` y `tsconfig.json` desde la base registrada si solo contienen cambios de esta migración. Retirar específicamente `eslint.config.mjs`, `src/app/favicon.ico` y el informe V1.2 del árbol que se quiera revertir. Ejecutar `npm ci` con el lockfile restaurado. V1.1 es un respaldo de desarrollo y conserva el bloqueo de seguridad para producción.
4. Ante una regresión después de un despliegue autorizado, restaurar el último artefacto de producción aprobado y verificar sus rutas. Preservar el candidato local para investigar y preparar otro despliegue. No se efectuó ningún cambio en Vercel, Cloudflare, Search Console, DNS o servicios externos durante esta actividad.
