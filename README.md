# Socius

Motor de Super Intelligence (SI) que **llena formatos a partir de documentos, con la fuente de cada dato**. Proyecto del hackatón SIH, track "SI for Paperwork", patrocinado por Equity Link.

> Estado: en desarrollo durante el hackatón.

## El problema

En Equity Link, preparar un **dictamen legal de persona moral** implica leer el expediente completo de una empresa (acta constitutiva, reformas de estatutos, poderes), copiar datos a un formato, contrastarlos con fuentes externas (registro público, listas de riesgo, juicios, identificaciones, domicilio) y dejar constancia de dónde salió cada dato. Es lento, repetitivo y propenso a errores, y el abogado debe poder justificar cada afirmación.

## Qué hace Socius

1. Recibe un expediente (PDFs), la razón social y el RFC.
2. Extrae los datos del formato y, **por cada dato, registra documento, página y cita literal**.
3. **Verifica cada cita** contra el texto del PDF y la página indicada. Las páginas escaneadas (sin capa de texto) se marcan para verificación visual.
4. Cruza el resultado con fuentes externas (simuladas) y genera **alertas**: datos faltantes, reformas no inscritas, facultades insuficientes, identificaciones vencidas, coincidencias en listas, domicilio que no corresponde al giro.
5. El abogado revisa, corrige por campo, define el estatus y **descarga un Word editable** con cada dato referenciado a su fuente en notas al pie.

Socius es un **motor genérico**: el formato a llenar es una *plantilla* (esquema de datos, instrucciones de extracción, fuentes, reglas de alertas y documento de salida). El dictamen legal de persona moral es la primera plantilla.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind, Zod (esquemas y validación), unpdf (texto por página), docx (Word editable).

## Cómo correrlo

```bash
npm install
npm run dev
```

Abrir http://localhost:3000. **El modo demo funciona sin ninguna clave**: usa los 3 expedientes ficticios de `expedientes-demo/` con su extracción de referencia, y ejecuta de verdad la verificación de citas contra los PDFs, las fuentes simuladas, las alertas y la generación del Word.

Para el modo real (extracción con un modelo) define la clave en `.env.local` (ver `.env.example`).

```bash
npm run build   # compilación de producción
npm run lint
```

## Estructura del repositorio

- `src/app/`: interfaz y rutas de API (`/api/consulta`, `/api/dictamen`, `/api/documento`, `/api/plantillas`).
- `src/motor/`: el motor genérico: tipos y contrato `Plantilla`, texto por página de los PDF, verificación de citas, extracción (stub, pendiente), orquestación del proceso y utilidades para el Word (notas al pie con fuente).
- `src/plantillas/`: registro de plantillas y cada plantilla. `dictamen-persona-moral/` es la primera (esquema, instrucciones de extracción, fuentes, alertas y Word).
- `src/lib/esquema.ts`: re-exportaciones por compatibilidad con la interfaz inicial.
- `src/components/`: componentes de la interfaz.
- `expedientes-demo/`: 3 expedientes ficticios en PDF, cada uno con `esperado.json` (clave de respuestas y fixture del modo demo).
- `data/fuentes-ficticias.json`: respuestas simuladas de las fuentes externas.
- `scripts/generar-expedientes.py`: genera los PDF y los `esperado.json` de demostración.

## Datos ficticios

Todos los datos, personas, empresas, RFC, notarías y documentos son **ficticios**. Cada página de los PDF de demostración lo indica. Conforme a las reglas del track, las fuentes externas (registro público, listas, juicios, INE, mapas) están **simuladas**; no se consulta ningún servicio real.

## Agregar una plantilla

Crear `src/plantillas/<id>/` con su esquema (cada hoja es un `Dato` con valor, documento, página y cita), `instrucciones`, reglas de alertas, fuentes opcionales y generador de Word, exportar un objeto `Plantilla` y registrarlo en `src/plantillas/index.ts`. El motor se encarga de extraer, verificar citas, cruzar fuentes y alertar.
