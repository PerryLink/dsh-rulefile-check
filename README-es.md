# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura

## Descripción general

`dsh-rulefile-check` es un complemento de autoverificación para DeepSeek Harness dirigido a autores y mantenedores de conjuntos de reglas PerryLink. Lee un archivo de reglas JSON o YAML y aplica 10 reglas integradas (`RF-001`–`RF-010`) para comprobar unicidad de `ruleId`, campos de fundamento, longitud mínima de extracto, sintaxis URL de `source`, declaración de severidad, tipos de motor admitidos y metadatos de cabecera.

![Tarjeta de resultado dsh-rulefile-check](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Aviso de alcance**: Las 10 reglas realizan solo comprobaciones de forma con techo `warn`. La verificación textual exacta corresponde a `check:citations`, y el límite estricto de severidad se aplica al cargar en `shared/ruleset.ts`.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. Ejecuta la muestra incluida:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Salida esperada en `samples/quickstart/input/RF-001-unsafe.json`: `1 issue(s) — error 0, warn 1, info 0` y `skipped: 4`.

![Salida de inicio rápido dsh-rulefile-check](docs/assets/quickstart.png)

## Capacidades principales

- **Disciplina de citas**: Verifica `ruleId` único (`RF-001`), presencia de fundamento (`RF-002`), `excerpt` mínimo de 8 caracteres (`RF-003`) y sintaxis URL HTTP/HTTPS sin espacios en `source` (`RF-004`).
- **Contrato y cabecera**: Revisa campos de clasificación (`RF-005`), lista permitida de `check.kind` (`RF-006`, omitida por defecto) y cabeceras `plugin` y `version` (`RF-007`).
- **Omisiones explícitas**: Registra en `skipped` cualquier regla desactivada o no aplicable.
- **Reglas separadas del código**: Las 10 reglas residen en `rules/rulefile-check.yaml`.

## Cómo funciona

![Diagrama de flujo dsh-rulefile-check](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` analiza en memoria el archivo JSON o YAML, evalúa `rules/rulefile-check.yaml` y devuelve un informe Markdown más `reportJson` estructurado sin modificar el archivo original.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `rulefile_check` | `file` / `material` (uno requerido), `rulesFile` (opcional), `only` (opcional) | Audita disciplina de citas y conformidad de contrato |

## Configuración

Funciona por defecto con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Solo revisión de citas y cabecera
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves y reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; no consulta URLs por red ni modifica archivos.
- **Solo forma**: Combina con `check:citations` para verificar citas literales.
- **Severidad informativa**: Todas las reglas tienen tope `warn`; el bloqueo duro ocurre en `shared/ruleset.ts`.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado a PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma |

## Extensiones y uso avanzado

- **Activar lista de `check.kind`**: Copia `rules/rulefile-check.yaml`, rellena `values` en `RF-006` y pásalo con `rulesFile`.
- **Revisión previa al commit**: Usa `only: ["RF-001", "RF-002", "RF-003", "RF-004"]`.

## Preguntas frecuentes

**¿`RF-004` realiza peticiones HTTP para validar enlaces?**
No. Solo comprueba sintaxis URL HTTP/HTTPS sin conexión.

**¿Por qué la muestra reporta `skipped: 4`?**
`RF-006` viene con lista vacía por defecto y la muestra no incluye columnas para `RF-008`–`RF-010`.

## Ecosistema e interoperabilidad

Inyecta solo `tools` y registra `rulefile_check`, coexistiendo con cualquier otro complemento. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
pnpm run build
```

Licencia [Apache License 2.0](LICENSE).
