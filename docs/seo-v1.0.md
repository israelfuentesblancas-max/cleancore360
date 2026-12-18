# CleanCore360.Web — SEO técnico V1.0

## Diagnóstico inicial

Git estaba limpio en `main`, con seguimiento de `origin/main`. Se revisaron la estructura del App Router, los archivos de la landing y sus estilos, los recursos de `public` y el manifiesto de dependencias. `layout.tsx`, `page.tsx` y `globals.css` decodificaron correctamente como UTF-8. La raíz `/` era la única página comercial. Historia, servicios, cobertura y contacto son secciones de esa página. La implementación inicial carecía de rutas para robots y sitemap, URL canónica, metadatos sociales y datos estructurados.

La landing ofrece químicos, jarcería, papelería higiénica, insumos, equipamiento, logística y gestión estratégica para empresas e instituciones. Se detectaron saltos en niveles de encabezados, textos alternativos redundantes o imprecisos, etiquetas del formulario sin asociación y una tarjeta de catálogo operable solo mediante puntero. Las pruebas de adaptación también identificaron desbordamiento a 320 px y un botón de contacto que excedía el ancho disponible a 768 px.

## Implementación

| Archivo | Cambio |
| --- | --- |
| `src/app/site.ts` | Nombre, origen oficial, idioma, título, descripción e imagen social compartidos. |
| `src/app/robots.ts` | `MetadataRoute.Robots` permite el rastreo público y referencia el sitemap oficial. |
| `src/app/sitemap.ts` | `MetadataRoute.Sitemap` genera el listado ampliable de rutas canónicas indexables. |
| `src/app/layout.tsx` | API de Metadata con `metadataBase`, canónica, `index, follow`, `es-MX`, Open Graph `website` y `es_MX`, Twitter `summary_large_image` y JSON-LD. |
| `src/app/page.tsx` | H1 orientado a limpieza profesional, jerarquía H2–H3, regiones semánticas, enlaces de inicio, alternativas de imagen y etiquetas del formulario. Catálogo con diálogo nativo y controles de teclado. Se ajustaron los espacios de navegación y el pie en anchos reducidos. |
| `public/productos-social.jpg` | Copia idéntica del contenido JPEG de `productos.png`. La extensión correcta permite servir `image/jpeg` y mantener disponible la URL histórica de la imagen. |
| `docs/seo-v1.0.md` | Diagnóstico, pruebas, riesgos y pasos posteriores a la autorización. |

La canónica y única entrada del sitemap es `https://www.cleancore360.com/`. El sitemap omite fechas de modificación y contiene únicamente páginas públicas. En `robots.txt`, `Allow: /` conserva el rastreo de recursos de renderización y `Sitemap` apunta a `https://www.cleancore360.com/sitemap.xml`. El archivo regula rastreo del host que lo sirve.

El JSON-LD enlaza `WebSite` con `Organization` mediante `publisher` e identificadores absolutos. Usa nombre, URL, descripción e idioma respaldados por el proyecto y escapa `<` al serializar. Quedan fuera el logotipo, datos de contacto estructurados y perfiles sociales por falta de recursos verificables. [Organization en Schema.org](https://schema.org/Organization) · [WebSite en Schema.org](https://schema.org/WebSite)

La portada mantiene el HTML comercial prerenderizado. La imagen principal conserva prioridad, el mapa usa carga diferida y las imágenes responsivas declaran `sizes`. Las imágenes del catálogo declaran dimensiones intrínsecas para reservar espacio.

## Verificación local

| Prueba | Resultado |
| --- | --- |
| `npm run build` | Correcto. `/`, `/robots.txt` y `/sitemap.xml` se prerenderizaron. La portada reportó 101 kB de JavaScript de primera carga. |
| `npm run lint` | Código 1. Next.js solicitó configurar ESLint de forma interactiva y el análisis quedó pendiente. |
| HTTP con `next start` en loopback | `200` para `/`, `/robots.txt`, `/sitemap.xml` y `/productos-social.jpg`. Una ruta inexistente devolvió `404`. Se confirmó `image/jpeg` y se detuvo la instancia de pruebas. |
| Robots y sitemap | Rastreo público permitido y referencia oficial correcta. El XML se analizó y contiene exactamente una URL, la raíz canónica, sin fecha de modificación. |
| Metadatos | Chrome confirmó título, descripción, nombre de aplicación, idioma, canónica HTTPS con `www`, directivas de robots y campos Open Graph y Twitter, incluida la imagen social. |
| JSON-LD | El bloque del HTML prerenderizado se analizó como JSON. Se comprobaron el contexto, ambos tipos, las URL oficiales y la referencia `publisher`. |
| Página y catálogo | Se verificaron el H1, destinos internos, etiquetas y validación nativa del formulario. En Chrome se comprobó apertura del catálogo con Enter y desde la tarjeta, carga de imagen, cierre con Escape y con el botón y retorno del foco. Se verificaron anchos de 320, 360, 768 y 1280 px y se inspeccionó la portada a 360 px. El formulario externo quedó sin envío. |
| `git status --short`, `git diff --check` y `git diff` | Estado y diferencias revisados, sin errores de espacios en el diff. Los cambios quedaron locales en `main`, sin preparar en el índice. |

## Rendimiento, seguridad y pendientes

- `npm audit` reportó 21 paquetes afectados, 2 críticos, 12 altos y 7 moderados. `npm audit --omit=dev` reportó 4, con `next` en crítico y `nanoid`, `postcss` y `source-map-js` en alto. La aplicabilidad de los avisos varía con las funciones y el entorno de alojamiento. La remediación requiere una actividad de dependencias por separado. [Avisos de seguridad de Next.js](https://github.com/vercel/next.js/security/advisories)
- Chrome activó el aviso de Next.js sobre la ausencia de `sharp` en el optimizador local. La compilación también advirtió que la base de datos `caniuse-lite` está desactualizada.
- Los originales de químicos y jarcería pesan alrededor de 7,2 y 7,4 MiB, y el de insumos alrededor de 1,8 MiB. El catálogo conserva las láminas originales. Una transcripción accesible del detalle de esas láminas requiere contenido comercial aprobado.
- La vista social usa la foto de productos de 1024 × 1024. Quedan pendientes una imagen de marca de 1200 × 630 y pruebas de recorte en WhatsApp, Facebook y LinkedIn sobre la URL publicada.
- El navegador solicita `/favicon.ico` y recibe 404 porque el proyecto carece de favicon. Queda pendiente un recurso oficial.
- Se revisaron posibles factores de LCP, CLS e INP. Quedan pendientes una auditoría de laboratorio y la medición con datos de campo. Los tamaños del build y las pruebas de interacción locales describen el artefacto, sin medir Core Web Vitals.

## Publicación tras autorización

1. Revisar las diferencias, el alcance y los riesgos de dependencias. Autorizar el commit, el push y la publicación.
2. Publicar por el flujo existente de Git y Vercel para la rama configurada de producción.
3. Tras el despliegue, comprobar `200` en la raíz, `/robots.txt`, `/sitemap.xml` y `/productos-social.jpg` en `https://www.cleancore360.com`. Confirmar que el dominio raíz conserva el `308` hacia `www`, que el HTML sirve la canónica esperada y que las tarjetas sociales pueden recuperar la imagen.

## Google Search Console tras la publicación

1. Abrir la propiedad de dominio verificada de `cleancore360.com`. En **Sitemaps**, introducir `https://www.cleancore360.com/sitemap.xml`, seleccionar **Enviar** y revisar el estado de lectura. [Informe de sitemaps](https://support.google.com/webmasters/answer/7451001?hl=es)
2. En **Inspección de URLs**, introducir `https://www.cleancore360.com/` y ejecutar **Probar URL publicada**. Si la prueba confirma que Google puede acceder a la página, seleccionar **Solicitar indexación**. Consultar posteriormente el estado y la canónica seleccionada por Google. [Herramienta de inspección de URLs](https://support.google.com/webmasters/answer/9012289?hl=es)
