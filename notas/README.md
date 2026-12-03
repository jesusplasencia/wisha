# Notas de Wisha

Aquí van tus notas. Wisha las lee en local y las convierte en nodos, puentes, dudas y un guion de diálogo.

## Estructura
```
notas/
  <certificacion>/          p. ej. claude-101/
    01-<modulo>.md          un archivo por micro-módulo (se versiona en Git y viaja con la app)
    _inbox/                 notas sin ordenar (solo local, ignorado por Git)
    _personal*.md           lo personal (solo local, ignorado por Git, la app no lo lee)
```
Solo se cargan los archivos que empiezan con número (`01-`, `02-`…). Como el repo es público, **aquí solo va contenido académico**.

## Formato de un módulo
Frontmatter: `module`, `date` y `why` (tu motivación para estudiar el curso, una o dos frases; se muestra arriba del curso). Opcional: `color` y `color2` (hex, p. ej. `#84d19a`) fijan los colores del planeta y mandan sobre el que se guardó en el navegador.

Una línea por idea. Cada línea empieza con una etiqueta; el nombre después de `:` es el pivote al que pertenece.

| Etiqueta | Significado |
|---|---|
| `[K:Nombre]` | Key-idea / pivote Pareto (máx. 7 por módulo) |
| `[!:Nombre]` | Choque o sorpresa de ese pivote |
| `[~:Nombre]` | Puente humano (analogía o ejemplo imperfecto) |
| `[?:Nombre]` | Hueco o duda de examen |

Las líneas sin etiqueta no se pierden: se guardan como notas al margen.

## Guion (`## Script`)
Un diálogo en inglés entre tú (`ME`) y Wisha (`WISHA`). Una escena por pivote, con el mismo nombre que su `[K:Nombre]`; `### Intro` es la escena del curso completo.

```md
## Script
### Intro
ME: Explico por qué estudio este curso.
WISHA: Repregunta.

### 4Ds
ME: Explico el concepto con mis palabras.
WISHA: Pregunta "¿por qué?" o "¿y si falta una?".
ME: Respondo.
```
Reglas: cada escena empieza con `ME`, alterna con `WISHA` y tiene entre 3 y 6 turnos. Las líneas de WISHA repreguntan, no confirman.

Al final, la evocación en frío (60 s, sin mirar las notas) va bajo `## Cold recall`.
