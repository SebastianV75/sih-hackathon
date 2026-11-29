# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Abogados corporativos y analistas de cumplimiento en México (despachos, bancos, notarías, áreas de cumplimiento). Reciben el expediente de una empresa cliente (actas, poderes, reformas, comprobantes) y tienen que llenar un formato que alguien va a firmar. Hoy lo hacen leyendo cada PDF a mano.

Audiencia secundaria inmediata: jueces de un hackathon (track "SI for Paperwork", Equity Link) que ven la demo proyectada en pantalla grande.

## Product Purpose

Verbatim convierte un expediente de documentos en un formato lleno y listo para firmar. Cada dato sale con su documento, su página y la cita textual de donde se tomó. El éxito es que el revisor confíe en el formato lo suficiente para firmarlo después de revisar, corregir y decidir, en minutos en vez de horas.

## Positioning

La fuente de cada dato se verifica por código: el sistema comprueba que la cita exista en esa página de ese PDF. Si no aparece, el dato queda marcado como no encontrado. Otras herramientas extraen datos; Verbatim demuestra de dónde salió cada uno.

## Operating Context

- Flujo: elegir plantilla → capturar entradas (razón social, RFC, etc.) → subir PDF o abrir un expediente de demostración → ver progreso → revisar tabla por secciones → corregir en línea, abrir la fuente en su página → leer alertas y fuentes externas simuladas → elegir estatus (procedente, procedente con observaciones, no procedente), observaciones y abogado → descargar Word editable con fuentes en notas al pie.
- Estados de verificación por dato: verificado, verificación visual (página escaneada), no encontrado, cita no coincide.
- Plantillas actuales: Dictamen Legal de Persona Moral y Ficha de verificación de domicilio. El motor es genérico; cada formato es una plantilla.
- Uso real en escritorio; la demo se proyecta. También debe funcionar a 390 px.

## Capabilities and Constraints

- Next.js 16, TypeScript, Tailwind v4.
- Fuentes externas (SIGER, INE, listas) son simuladas y así se etiquetan.
- Terminología: el producto se describe como motor de Super Intelligence (SI); no se usan otros términos para la tecnología.
- Idioma de la interfaz: español de México.

## Brand Commitments

- Nombre: Verbatim. Lema: "Palabra por palabra: cada dato con su fuente."
- Sensación pedida por el usuario: tech preciso, software serio y moderno. Referencia de nivel de acabado: Stripe.
- Interfaz actual («Marcatexto»): solo modo claro, Geist, barra lateral oscura y la cita resaltada como con marcatexto (amarillo: verificada; azul: cotejar en una página escaneada). Debe verse precisa y moderna, no genérica, con la verificación visible de un vistazo.

## Evidence on Hand

- Cinco expedientes de demostración ficticios en `expedientes-demo/` con salidas en `docs/ejemplos/`. Son datos ficticios y se etiquetan así.
- No hay clientes, métricas ni testimonios reales; no se deben inventar.

## Product Principles

1. La prueba va primero: cada dato se muestra con su fuente y su estado de verificación, nunca solo el valor.
2. El humano decide: la interfaz prepara la decisión del abogado, no la toma.
3. Lo dudoso se ve: lo no encontrado o no coincidente se distingue al instante de lo verificado.
4. Un motor, muchas plantillas: nada en la interfaz debe asumir un solo formato.
