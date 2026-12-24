# dsh-rulefile-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,879** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-rulefile-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Resumen

`dsh-rulefile-check` es un plugin de autocomprobación de DeepSeek Harness para autores de verificadores PerryLink y mantenedores de conjuntos de reglas. Lee un archivo de reglas en JSON o YAML, aplica 10 reglas de lint integradas (`RF-001` a `RF-010`) y verifica la unicidad de IDs de regla, la presencia de campos de base, la longitud mínima de `excerpt`, la sintaxis de URL de `source`, la clasificación de base de severidad, los tipos de motor admitidos y los metadatos del encabezado del conjunto de reglas.

![dsh-rulefile-check tool result card](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Aviso de alcance y límites**: Este plugin hace cumplir la disciplina interna de citas, el contrato del motor y el contrato de conjuntos de reglas de la familia de plugins PerryLink, no normas nacionales ni leyes estatutarias. Las 10 reglas realizan únicamente comprobaciones estructurales/sintácticas y limitan su severidad a `warn` (sin reglas `error`): no pueden verificar si un `excerpt` es literalmente textual ni si coincide lógicamente con la regla, y `RF-004` no realiza solicitudes de red para comprobar la accesibilidad de `source`. `RF-005` solo comprueba que exista un campo de base de severidad; la aplicación estricta de techos de severidad (`strongest permitted severity`) se ejecuta en tiempo de carga mediante `shared/ruleset.ts`.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-rulefile-check
   ```

2. Habilítalo en tu perfil (usa el conjunto de reglas integrado por defecto):

   ```yaml
   - insert:
       - id: dsh-rulefile-check
         name: dsh-rulefile-check
   ```

3. Verifica la instalación y ejecuta el ejemplo incluido:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-rulefile-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Al ejecutar el ejemplo (`samples/quickstart/input/RF-001-unsafe.json`) se obtiene `rulefile_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 4`.

![dsh-rulefile-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-rulefile-check`.

## Capacidades principales

- **Disciplina de citas**: Verifica valores `ruleId` únicos dentro del conjunto de reglas (`RF-001`), presencia de al menos un campo de base (`RF-002`), longitud mínima de 8 caracteres para `excerpt` (`RF-003`) y formato URL `^https?://[^\s]+$` para `source` (`RF-004`).
- **Comprobaciones de contrato y encabezado**: Verifica campos de clasificación en reglas `derived-from-principle` / `institutional-configuration` (`RF-005`), comprueba `check.kind` frente a los tipos de motor configurados (`RF-006`, vacío por defecto y reportado en `skipped`) y exige `plugin` y `version` en el encabezado (`RF-007`).
- **Reporte explícito de omisiones**: Listas blancas de motor sin configurar o reglas deshabilitadas aparecen en `skipped` con motivos explícitos en lugar de pasar silenciosamente.
- **Conjunto de reglas basado en datos**: Las 10 reglas viven en `rules/rulefile-check.yaml` y pueden evolucionar independientemente del código TypeScript.

## Cómo funciona

![dsh-rulefile-check flow diagram](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` analiza el conjunto de reglas JSON o YAML en memoria, evalúa `RF-001` a `RF-010` desde `rules/rulefile-check.yaml` y devuelve un informe Markdown más `reportJson` estructurado sin modificar el archivo inspeccionado.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos slash, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `rulefile_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita un archivo de reglas en busca de disciplina de citas y conformidad contractual |

## Configuración

Funciona listo para usar con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Checking citation discipline and header metadata only
```

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves de configuración, campos de entrada y las 10 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y de solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca consulta URLs `source` por red ni modifica conjuntos de reglas inspeccionados.
- **Solo comprobaciones de forma**: No puede determinar si un `excerpt` coincide literalmente con la fuente autoritativa; combínalo con el gate `check:citations` de cada repositorio para verificación literal.
- **Severidad informativa**: Las 10 reglas tienen tope `warn`; la aplicación de techos de severidad en tiempo de carga la ejecuta `shared/ruleset.ts`.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos |

## Extensiones y uso avanzado

- **Habilitar lista blanca `check.kind`**: Copia `rules/rulefile-check.yaml`, rellena `RF-006` `values` con los tipos de comprobación admitidos por tu motor y pasa la ruta vía `rulesFile`.
- **Lint de citas previo al commit**: Ejecuta con `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` para detectar rápidamente metadatos de citas faltantes.

## Preguntas frecuentes

**¿`RF-004` realiza solicitudes HTTP para verificar los enlaces `source`?**
No. `RF-004` ejecuta una expresión regular sin conexión (`^https?://[^\s]+$`) para verificar la sintaxis de la URL sin acceso a la red.

**¿Por qué `RF-005` no emite un `error` cuando una regla supera su techo de severidad?**
`RF-005` solo verifica que exista el campo de clasificación. La aplicación en tiempo de carga (`strongest permitted severity`) la realiza `shared/ruleset.ts`.

**¿Por qué el ejemplo de inicio rápido muestra `skipped: 4`?**
`RF-006` incluye una lista blanca de `check.kind` vacía por defecto y se reporta explícitamente en `skipped` hasta configurarse; el material de ejemplo no tiene columnas `copyrightTier` / `exceptionLogicType` / `lastVerifiedAt` ni `reviewCycleDays`, por lo que `RF-008` a `RF-010` también se reportan como no aplicables en `skipped`.

## Ecosistema e interoperabilidad

`dsh-rulefile-check` inyecta únicamente `tools`, registra una sola herramienta (`rulefile_check`) y no añade claves de servicio, ranuras UI ni listeners de eventos. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de la familia de plugins PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Con licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
