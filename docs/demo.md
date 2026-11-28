# Guion de demo (3 a 4 minutos)

Todo corre en modo demo, sin claves. Las alertas y conteos de abajo salen de ejecutar cada demo por la API el 2026-11-28; las salidas completas están en [ejemplos/](ejemplos/). Los PDF de los demos están en `expedientes-demo/`.

La interfaz que se muestra está integrada en `main` (PR #3). El mismo recorrido también se hace con la API (ver [ejemplos/README.md](ejemplos/README.md)).

## Mensaje de apertura (20 s)

"Preparar un dictamen legal exige leer todo el expediente y justificar cada dato. Verbatim llena el formato y, por cada dato, muestra documento, página y cita literal. Un código, no el modelo, comprueba que esa cita exista en el PDF. Sin inventar nada: cada dato con su fuente."

## 1. Empresa con problemas (90 s): `empresa-con-problemas`

Abrir la plantilla **Dictamen Legal de Persona Moral** y elegir el demo **Empresa con problemas** (Grupo Industrial Sierra Alta, S.A. de C.V.; documentos: acta constitutiva, reforma de estatutos y poder especial escaneado).

Qué mostrar:

1. Contadores: 25 datos verificados, 5 de verificación visual, 4 no encontrados.
2. Pasar el cursor sobre una fuente: aparece la cita literal con `documento · p. N`. Clic: abre el PDF en esa página.
3. Alertas que aparecen (6):
   - **Alta**: la denominación vigente según el expediente ("Sierra Alta Manufacturas, S.A. de C.V.") no coincide con la inscrita en SIGER simulado ("Grupo Industrial Sierra Alta, S.A. de C.V."): posible reforma no inscrita.
   - **Alta**: la INE del apoderado Iván Eduardo Salgado Preciado venció el 2024-06-30.
   - **Media**: la reforma 37,481 modifica denominación o administración; los poderes anteriores pueden requerir revisión.
   - **Media**: el apoderado no tiene facultades para títulos de crédito ni actos de dominio.
   - **Media**: juicio civil en trámite, expediente 1432/2023.
   - **Baja**: 5 datos de `poder-especial.pdf` no se pudieron verificar con texto (documento escaneado): revisar contra la imagen.
4. Decir: "Los 5 datos del poder escaneado no se marcan como correctos: el sistema dice que no pudo comprobarlos y pide revisión visual. El RFC no aparece en ningún documento y queda como no encontrado, no se inventa."

## 2. Corrección y Word (45 s)

1. Corregir un valor en la tabla (Enter guarda).
2. Elegir el estatus **Procedente con observaciones**, escribir el nombre del abogado y una observación (el nombre aparece en la firma del Word).
3. Descargar el Word y abrirlo: texto editable, cada dato con su fuente en notas al pie. Ejemplo generado: [ejemplos/dictamen-empresa-con-problemas.docx](ejemplos/dictamen-empresa-con-problemas.docx).

## 3. Contraste: empresa limpia (20 s): `empresa-limpia`

Comercializadora Valle Norte, S.A. de C.V.: 32 datos verificados, 1 no encontrado (el apoderado no está revocado, no hay texto que citar), **0 alertas**. Decir: "Cuando el expediente está bien, no hay ruido."

## 4. Empresa en lista (30 s): `empresa-en-lista`

Logística Desierto Dorado, S.A. de C.V.: 34 verificados, 1 no encontrado. Alertas (2):

- **Alta**: posible coincidencia en SAT 69-B (simulado): "Aurelio Zambrano Heredia" con "Aurelio Zamarano Heredia", similitud 93%. El texto aclara que el abogado decide si es la misma persona.
- **Media**: el domicilio corresponde a "terreno baldío" según mapas simulados, que no coincide con el giro de transporte y logística.

## 5. El motor es genérico (40 s): plantilla de domicilio

Cambiar a **Ficha de verificación de domicilio**. Decir: "Esta plantilla se agregó sin tocar `src/motor/`: solo esquema, instrucciones, fuentes, alertas y Word."

- `domicilio-correcto` (Mariana López Ficticia): 11 verificados, **0 alertas**.
- `domicilio-con-observaciones` (Talleres Mesa Roja Ficticios, S.A. de C.V.): 11 verificados y 2 alertas altas: el comprobante tiene más de 3 meses de antigüedad (emitido el 2026-06-18) y el código postal del comprobante (31183) no coincide con el declarado (31136).

Nota: la alerta de antigüedad depende de la fecha en que se ejecuta la consulta (regla: más de 3 meses). Con una fecha anterior al 2026-09-18 no aparecería.

## Cierre (15 s)

"Extracción real con claude-opus-5-5: en los 3 expedientes del dictamen se verificaron todas las citas que no son visuales (32/32, 27/32 más 5 visuales en el poder escaneado, 36/36), a unos US$0.16 a 0.18 por expediente (`scripts/probar-extraccion.ts`). Las fuentes externas son simuladas por reglas del track."

## Preguntas probables

- **¿Y si el modelo inventa una cita?** La verificación la hace el código contra el texto del PDF; si no aparece, el dato queda como `cita_no_coincide` y genera alerta.
- **¿Y los documentos escaneados?** Se marcan `verificacion_visual`; el revisor los comprueba contra la imagen.
- **¿Son reales las fuentes?** No: SIGER, listas, juicios, INE y mapas están simulados con datos ficticios.
