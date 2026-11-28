# Verbatim

**Palabra por palabra: cada dato con su fuente.**

Motor que convierte cualquier expediente de documentos en un formato lleno y listo para firmar, con la fuente de cada dato verificada.

Verbatim es un motor de Super Intelligence (SI) pensado para despachos, bancos, notarías y áreas de cumplimiento. Cada dato sale con el documento, la página y la cita textual exacta de donde se tomó, y el código comprueba que esa cita exista. Proyecto del hackatón SIH, track "SI for Paperwork", patrocinado por Equity Link.

## El problema

En despachos, bancos, notarías y áreas de cumplimiento, alguien tiene que leer documentos a mano para llenar un formato: actas, contratos, poderes, identificaciones. Es lento, se repite con cada cliente y es fácil pasar algo por alto. Las herramientas que lo automatizan no muestran de dónde sale cada dato, así que nadie confía en ellas para un documento que se firma. Equity Link, por ejemplo, arma a mano el Dictamen Legal de Persona Moral de cada empresa cliente.

## La solución

Verbatim funciona con plantillas. Cada una define qué datos buscar, qué fuentes consultar, qué alertas levantar y cómo se ve el documento final. El usuario sube el expediente y Verbatim lee cada documento, incluso los escaneados, y extrae cada dato con su documento, su página y la frase exacta de donde salió. El sistema comprueba por código que esa frase exista en el PDF; si no aparece, el dato queda como "No encontrado". Después cruza la información con fuentes externas y genera alertas. Un experto revisa, corrige y decide, y descarga un Word editable con las fuentes como notas al pie.

La primera plantilla es el Dictamen Legal de Persona Moral para Equity Link, y agregar un formato nuevo es agregar una plantilla, no reescribir el sistema. Ya existe una segunda plantilla, la verificación de domicilio.

Flujo de una consulta:

1. El usuario sube el expediente (PDF) y captura las entradas de la plantilla (por ejemplo razón social y RFC).
2. El modelo extrae los datos del formato. Por cada dato devuelve **valor, documento, página y cita literal**.
3. **El código, no el modelo, verifica cada cita**: comprueba que el texto citado exista en esa página de ese PDF. Si no existe, el dato queda marcado. Las páginas sin capa de texto (escaneadas) se marcan para verificación visual.
4. El motor cruza el resultado con fuentes externas **simuladas** y levanta **alertas deterministas** (reglas en código, sin modelo).
5. El revisor corrige campo por campo, decide el estatus (procedente, procedente con observaciones, no procedente) y descarga un **Word editable** con cada dato referenciado a su fuente en notas al pie.

## Qué se ve en la demo

Se elige un expediente de demostración y se obtiene, sin ninguna clave:

- Cada dato con su estado de verificación (`verificado`, `verificacion_visual`, `no_encontrado`, `cita_no_coincide`).
- Las alertas por prioridad, cada una con su fuente.
- Las fuentes externas simuladas consultadas.
- El Word descargable.

Las alertas reales de cada demo están en [docs/demo.md](docs/demo.md) y las salidas completas en [docs/ejemplos/](docs/ejemplos/).

## Cómo funciona (resumen)

```
PDF → texto por página → extracción (valor + documento + página + cita)
    → verificación de citas → fuentes externas simuladas → alertas
    → revisión humana → Word editable
```

El motor (`src/motor/`) no conoce ningún formato concreto. Cada formato es una **plantilla** (`src/plantillas/<id>/`) que aporta esquema de datos, instrucciones de extracción, fuentes, reglas de alertas y generador del Word. Detalle en [docs/arquitectura.md](docs/arquitectura.md).

## Inicio rápido

```bash
npm ci
npm run dev
```

Abrir http://localhost:3000.

**Modo demo (sin clave).** Si no hay ninguna clave de modelo configurada, la aplicación trabaja en modo demo: usa los expedientes ficticios de `expedientes-demo/` con su extracción de referencia (`esperado.json`) y ejecuta de verdad la verificación de citas contra los PDF, las fuentes simuladas, las alertas y la generación del Word. No hace llamadas a ningún servicio de pago.

**Modo real.** Define una clave en `.env.local` (ver `.env.example`):

```bash
ANTHROPIC_API_KEY=...   # modelo por defecto: claude-opus-5-5
# o bien
OPENAI_API_KEY=...      # modelo por defecto: gpt-6.2-sol
```

Variables opcionales:

- `PROVEEDOR_MODELO`: `anthropic` u `openai`. Si se omite, se elige por la llave presente (primero `ANTHROPIC_API_KEY`).
- `MODELO`: cambia el modelo del proveedor elegido.

Con una clave definida, subir PDF propios usa extracción real. Con `demo=<slug>` se usa siempre el expediente de demostración.

```bash
npm run build   # compilación de producción
npm run lint
npx tsx scripts/probar-extraccion.ts [slug...]   # extracción real contra los demos del dictamen (requiere clave)
```

### Resultados de la extracción real

Medido con `scripts/probar-extraccion.ts` sobre los 3 expedientes de demostración del dictamen, con `claude-opus-5-5`:

| Expediente | Citas verificadas |
|---|---|
| empresa-limpia | 32/32 |
| empresa-con-problemas | 27/32 y 5 pendientes de verificación visual (poder escaneado, solo imagen) |
| empresa-en-lista | 36/36 |

Costo aproximado: entre US$0.16 y US$0.18 por expediente. Las citas que no son visuales se verificaron todas.

## Plantillas

| Id | Formato | Entradas | Demos |
|---|---|---|---|
| `dictamen-persona-moral` | Dictamen Legal de Persona Moral | `razonSocial`, `rfc` | `empresa-limpia`, `empresa-con-problemas`, `empresa-en-lista` |
| `verificacion-domicilio` | Ficha de verificación de domicilio | `nombre`, `domicilioDeclarado` | `domicilio-correcto`, `domicilio-con-observaciones` |

`verificacion-domicilio` se agregó sin modificar nada en `src/motor/`, lo que muestra que el motor es genérico. Pasos para agregar otra: [docs/arquitectura.md](docs/arquitectura.md#cómo-agregar-una-plantilla).

## Mapa del repositorio

- `src/motor/`: motor genérico. `tipos.ts` (contrato `Plantilla`, `Dato`, estados de verificación), `documentos.ts` (texto por página), `verificacion.ts` (verificación de citas y alertas de respaldo), `extraccion.ts` (prompt, esquema y llamada al modelo), `proveedores/` (Anthropic y OpenAI), `proceso.ts` (orquestación), `docx.ts` (utilidades de Word con notas al pie).
- `src/plantillas/`: registro (`index.ts`) y cada plantilla (`dictamen-persona-moral/`, `verificacion-domicilio/`).
- `src/app/api/`: `consulta`, `dictamen`, `documento`, `plantillas`.
- `src/app/`, `src/components/`, `src/lib/`: interfaz.
- `expedientes-demo/`: 5 expedientes ficticios en PDF, cada uno con `esperado.json` (respuestas de referencia y fixture del modo demo).
- `data/`: respuestas simuladas de las fuentes externas (`fuentes-ficticias.json`, `fuentes-domicilio-ficticias.json`).
- `scripts/`: generadores de los PDF ficticios (`generar-expedientes.py`, `generar-domicilio.py`) y `probar-extraccion.ts`.
- `docs/`: [arquitectura](docs/arquitectura.md), [guion de demo](docs/demo.md) y [ejemplos de salida](docs/ejemplos/).

## Documentación

- [docs/arquitectura.md](docs/arquitectura.md): flujo, contrato de plantilla, verificación, modos, proveedores, API y cómo agregar una plantilla.
- [docs/demo.md](docs/demo.md): guion de 3 a 4 minutos con las alertas reales de cada caso.
- [docs/ejemplos/](docs/ejemplos/): salidas reales del modo demo (JSON y un Word).

## Datos ficticios

Todos los datos, personas, empresas, RFC, notarías y documentos son **ficticios**; cada página de los PDF de demostración lo indica. Conforme a las reglas del track, las fuentes externas (registro público, listas, juicios, INE, mapas) están **simuladas**: no se consulta ningún servicio real.

## Estado actual

- Motor genérico, dos plantillas, rutas de API, verificación de citas, alertas y Word: en `main`.
- Extracción real con Anthropic (por defecto) u OpenAI: en `main`.
- Interfaz de consulta y revisión guiada por plantillas: en revisión en el PR #3 (rama `feat/interfaz`). Hasta que se integre, la interfaz de `main` es la inicial.
- Limitaciones conocidas de la interfaz en revisión: el nombre del abogado solo vive en la interfaz (no llega al Word) y las correcciones se pierden al recargar la página.
- Las fuentes externas son simuladas por diseño.
