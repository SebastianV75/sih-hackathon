# Verbatim

**Palabra por palabra: cada dato con su fuente.**

[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Modo demo sin cuenta](https://img.shields.io/badge/modo%20demo-sin%20cuenta-2ea44f)

Verbatim llena cualquier formato a partir de un expediente de documentos (PDF, incluso escaneados) y deja cada dato con su fuente: documento, página y la cita textual exacta. El código comprueba que esa cita exista en el PDF. Si no existe, el dato no se da por bueno.

**[Probar la demo en vivo](https://verbatim-app-ten.vercel.app)**: cinco expedientes de ejemplo, sin registro. Genera el Word y la vista de revisión.

## El problema

En despachos, bancos, notarías y áreas de cumplimiento, una persona lee actas, poderes, contratos e identificaciones para llenar un formato: un dictamen, una ficha de cliente, una verificación. Es lento, se repite con cada cliente y es fácil pasar algo por alto.

Las herramientas que automatizan esto entregan el dato sin mostrar de dónde sale. Nadie firma un documento que no puede auditar, así que el trabajo se rehace a mano.

## La solución

Verbatim extrae los datos del expediente y los entrega con su respaldo, listos para que un experto revise, corrija y firme.

1. **Subir.** Se carga el expediente en PDF y se capturan las entradas de la plantilla (por ejemplo, razón social y RFC).
2. **Extraer y verificar.** El modelo devuelve, por cada dato, valor, documento, página y cita literal. El código, no el modelo, comprueba que esa cita esté en esa página. Si no está, el dato queda marcado. Las páginas escaneadas sin texto se marcan para verificación visual.
3. **Revisar y exportar.** El motor cruza los datos con fuentes externas y levanta alertas con reglas deterministas. El revisor corrige campo por campo, decide el estatus y descarga un Word editable con cada dato referenciado en notas al pie.

```
PDF → texto por página → extracción (valor + documento + página + cita)
    → verificación de citas → fuentes externas → alertas
    → revisión humana → Word editable
```

## Cómo se ve

La portada muestra un dato de ejemplo con su cita sobre la página real del PDF:

![Portada de Verbatim: la página del acta con la cita resaltada y, encima, el dato con su fuente](docs/capturas/portada.png)

La revisión lista cada dato con su cita resaltada y un color de bandera por documento. Al elegir una fuente, el panel derecho muestra la página real del PDF, acercada a la cita. El amarillo marca una cita verificada y el azul, una página escaneada que hay que cotejar a simple vista. Arriba, una celda por dato resume el estado de todo el formato; abajo, la barra de decisión reúne estatus, observaciones, abogado y la descarga del Word.

![Revisión de un expediente: tabla de datos con citas, panel con la página del PDF y barra de decisión](docs/capturas/revision.png)

En pantallas pequeñas la tabla ocupa todo el ancho y el documento se abre en una hoja a pantalla completa, con los mismos controles de zoom.

![Vista móvil: revisión y hoja del documento con la cita resaltada](docs/capturas/movil.png)

Las capturas son del expediente de demostración «Empresa con problemas» (datos ficticios).

## Qué lo hace distinto

- **Fuente verificada por dato.** Cada valor lleva documento, página y cita textual, y la cita se comprueba por código contra el PDF. Los estados son `verificado`, `verificacion_visual`, `no_encontrado` y `cita_no_coincide`. Verbatim significa palabra por palabra: no se confía solo en lo que dice el modelo.
- **Alertas.** Reglas en código, sin modelo, que señalan datos faltantes, inconsistencias entre documentos, coincidencias en listas y vigencias, con prioridad y fuente.
- **Revisión humana.** El experto corrige cada campo y decide si el caso es procedente, procedente con observaciones o no procedente. El sistema propone; la persona firma.
- **Plantillas reutilizables.** El motor no conoce ningún formato concreto. Cada formato es una plantilla con su esquema de datos, instrucciones de extracción, fuentes, reglas de alertas y generador del Word.
- **Salida en Word.** Documento editable con las fuentes como notas al pie.
- **Se puede probar sin gastar nada.** El modo demo ejecuta de verdad la verificación, las alertas y el Word sobre expedientes ficticios, sin llamar a ningún modelo.

## Plantillas incluidas

| Id | Formato | Entradas | Expedientes de ejemplo |
|---|---|---|---|
| `dictamen-persona-moral` | Dictamen Legal de Persona Moral | `razonSocial`, `rfc` | `empresa-limpia`, `empresa-con-problemas`, `empresa-en-lista` |
| `verificacion-domicilio` | Ficha de verificación de domicilio | `nombre`, `domicilioDeclarado` | `domicilio-correcto`, `domicilio-con-observaciones` |

El dictamen es el caso del track "SI for Paperwork" de Equity Link: con razón social, RFC y el expediente, genera el dictamen en Word con fuente y fecha por dato, alertas y espacio para la revisión del abogado. La plantilla de domicilio se agregó sin modificar nada en `src/motor/`.

## Casos de uso

El mismo motor sirve para cualquier trámite que consista en leer documentos y llenar un formato con respaldo:

- Dictámenes y due diligence legal.
- Alta de clientes y verificación KYC en bancos y fintech.
- Revisiones de notarías y áreas de cumplimiento.
- Verificación de domicilio, identidad o facultades de un apoderado.
- Cualquier ficha, checklist o reporte que hoy se llena a mano desde un expediente.

## Inicio rápido

Requiere Node.js 20 o superior.

```bash
git clone https://github.com/SebastianV75/verbatim.git
cd verbatim
npm ci
cp .env.example .env.local   # completa las dos claves de Clerk
npm run dev
```

La aplicación necesita las claves de Clerk para arrancar, también en modo demo (ver [Autenticación con Clerk](#autenticación-con-clerk)). Abrir http://localhost:3000.

**Modo demo (sin clave de modelo ni cuenta).** Si no hay ninguna clave de modelo, la aplicación usa los expedientes ficticios de `expedientes-demo/` con su extracción de referencia (`esperado.json`). Verificación de citas, fuentes simuladas, alertas y Word se ejecutan de verdad. No hace llamadas a servicios de pago.

**Modo real.** Pide sesión y despacho. Define además una clave de modelo en `.env.local`:

```bash
ANTHROPIC_API_KEY=...   # proveedor por defecto, modelo claude-opus-5-5
# o bien
OPENAI_API_KEY=...      # otro proveedor compatible, modelo por defecto gpt-6.2-sol
```

Opcionales: `PROVEEDOR_MODELO` (`anthropic` u `openai`; si se omite, se elige por la clave presente) y `MODELO` (cambia el modelo del proveedor). Con una clave definida, los PDF que subas usan extracción real.

Otros comandos:

```bash
npm run build                                    # compilación de producción
npm run lint
npx tsx scripts/probar-extraccion.ts [slug...]   # extracción real contra los demos del dictamen (requiere clave)
```

### Resultados medidos con extracción real

Con `scripts/probar-extraccion.ts` sobre los tres expedientes del dictamen, con `claude-opus-5-5`:

| Expediente | Citas verificadas |
|---|---|
| `empresa-limpia` | 32/32 |
| `empresa-con-problemas` | 27/32, y 5 pendientes de verificación visual (poder escaneado, solo imagen) |
| `empresa-en-lista` | 36/36 |

Costo aproximado: entre US$0.16 y US$0.18 por expediente.

## Autenticación con Clerk

La demo queda abierta sin cuenta. Trabajar con un expediente propio pide sesión.

### Para qué se usa

| Uso | Detalle |
|---|---|
| Sesión | Botón «Entrar», menú de usuario y páginas `/entrar` y `/registro` con los componentes de Clerk, con los colores de la aplicación y textos en español. |
| Despachos | Cada despacho es una organización de Clerk. Toda consulta real se hace dentro de la organización activa, elegida en el selector del encabezado. |
| Roles | `org:admin` es el socio que emite; `org:member` es el analista. Ambos consultan y revisan; solo el socio descarga el Word de un resultado real. |
| Cuota | Las consultas reales de cada despacho se cuentan por día (hora del centro de México) en `privateMetadata` de la organización. Al llegar a `LIMITE_CONSULTAS_DIARIAS` (20 por defecto) se responde 429. |
| Trazabilidad | El Word de un resultado real termina con «Elaborado por», correo, despacho y fecha, leídos de Clerk en el servidor. |

### Qué protege cada capa

- `src/proxy.ts`: rechaza sin sesión los `POST` a `/api/consulta` y `/api/dictamen` que no lleven `?demo=1`. No lee el cuerpo, así que esa marca no concede nada.
- Las rutas deciden por el campo `demo` del cuerpo. Con `demo`, la consulta usa el expediente ficticio y nunca llama al modelo. Sin `demo`, exigen sesión, despacho y, para exportar, el rol de socio.
- Al exportar una demo, el servidor descarta el resultado del navegador, lo recalcula desde el expediente ficticio y marca el Word como «DEMOSTRACIÓN». Las correcciones y observaciones del revisor sí se aplican: son texto libre, y la marca es lo que distingue ese documento de uno emitido.

### Límites conocidos

- El contador no es atómico: peticiones simultáneas pueden pasarse del límite.
- Un intento real cuenta aunque después falle (por ejemplo, un PDF dañado).
- El resultado de una consulta vive en el navegador. El rol limita quién emite, pero el servidor no firma ni compara ese contenido.

### Configuración

Variables: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` y, opcional, `LIMITE_CONSULTAS_DIARIAS`. Sin las dos primeras la aplicación compila, pero cada petición falla. Para claves de desarrollo, crea una aplicación en el [panel de Clerk](https://dashboard.clerk.com) y cópialas.

En el panel: activar correo y Google como métodos de acceso, y activar Organizations con los roles predeterminados `org:admin` y `org:member`.

## Agregar una plantilla

Un formato nuevo es una carpeta en `src/plantillas/<id>/`, sin tocar el motor:

1. `esquema.ts`: esquema Zod de los datos; cada hoja es un `Dato` (valor, documento, página, cita).
2. `instrucciones.ts`: guía, campo por campo, para la extracción.
3. `fuentes.ts` y `alertas.ts`: consulta de fuentes externas y reglas de alertas.
4. `docx.ts`: generador del Word.
5. `index.ts`: implementa el contrato `Plantilla` y se registra en `src/plantillas/index.ts`.

Agrega también un expediente de ejemplo con su `esperado.json` en `expedientes-demo/`. El contrato completo y el paso a paso están en [docs/arquitectura.md](docs/arquitectura.md#cómo-agregar-una-plantilla).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, [unpdf](https://github.com/unjs/unpdf) para el texto por página, [docx](https://docx.js.org) para el Word, Zod para validar la extracción. Modelo vía Claude (Anthropic) u otro proveedor compatible. Desplegado en Vercel.

## Arquitectura en breve

- `src/motor/`: motor genérico (contrato `Plantilla`, texto por página, extracción, verificación de citas, proveedores de modelo, orquestación y utilidades de Word).
- `src/plantillas/`: registro y una carpeta por formato.
- `src/app/`, `src/components/`: interfaz y rutas de API (`consulta`, `dictamen`, `documento`, `plantillas`).
- `expedientes-demo/` y `data/`: expedientes ficticios en PDF y respuestas simuladas de fuentes externas.
- `scripts/`: generadores de los PDF de ejemplo y la prueba de extracción real.

Más detalle: [docs/arquitectura.md](docs/arquitectura.md) y salidas de ejemplo reales en [docs/ejemplos/](docs/ejemplos/).

## Datos ficticios

Todos los datos, personas, empresas, RFC, notarías y documentos de los expedientes de ejemplo son ficticios, y cada página de los PDF lo indica. Las fuentes externas (registro público, listas, juicios, INE, mapas) están simuladas: no se consulta ningún servicio real.

## Contribuir

Los aportes son bienvenidos: abre un issue para proponer una plantilla o un cambio, o un pull request desde una rama nueva. Antes de enviarlo, corre `npm run lint` y `npm run build`.

## Licencia

[MIT](LICENSE).
