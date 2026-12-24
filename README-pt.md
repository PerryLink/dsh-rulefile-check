# dsh-rulefile-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,879** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-rulefile-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-rulefile-check` é um plugin de autoverificação do DeepSeek Harness para autores de verificadores PerryLink e mantenedores de conjuntos de regras. Ele lê um arquivo de regras JSON ou YAML, aplica 10 regras de lint integradas (`RF-001` a `RF-010`) e verifica unicidade de IDs de regra, presença de campos de base, comprimento mínimo de `excerpt`, sintaxe de URL de `source`, classificação de base de severidade, tipos de motor suportados e metadados de cabeçalho do conjunto de regras.

![dsh-rulefile-check tool result card](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Aviso de escopo e limites**: Este plugin aplica a disciplina interna de citações, o contrato de motor e o contrato de conjuntos de regras da família PerryLink — não normas nacionais nem leis estatutárias. Todas as 10 regras executam apenas verificações estruturais/sintáticas com teto `warn` (sem regras `error`): não verificam se um `excerpt` é literalmente textual nem se corresponde logicamente à regra, e `RF-004` não faz requisições de rede para testar acessibilidade de `source`. `RF-005` verifica apenas se o campo de base de severidade está preenchido; a imposição rígida de tetos de severidade (`strongest permitted severity`) ocorre em tempo de carga via `shared/ruleset.ts`.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-rulefile-check
   ```

2. Ative-o no seu perfil (usa o conjunto de regras embutido por padrão):

   ```yaml
   - insert:
       - id: dsh-rulefile-check
         name: dsh-rulefile-check
   ```

3. Verifique a instalação e execute o exemplo incluído:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-rulefile-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Executar o exemplo (`samples/quickstart/input/RF-001-unsafe.json`) gera `rulefile_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 4`.

![dsh-rulefile-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-rulefile-check`.

## Recursos principais

- **Disciplina de citações**: Verifica valores `ruleId` únicos dentro do conjunto de regras (`RF-001`), presença de pelo menos um campo de base (`RF-002`), comprimento mínimo de 8 caracteres para `excerpt` (`RF-003`) e formato URL `^https?://[^\s]+$` para `source` (`RF-004`).
- **Verificações de contrato e cabeçalho**: Verifica campos de classificação em regras `derived-from-principle` / `institutional-configuration` (`RF-005`), valida `check.kind` contra os tipos de motor configurados (`RF-006`, vazio por padrão e listado em `skipped`) e exige `plugin` e `version` no cabeçalho (`RF-007`).
- **Relato explícito de omissões**: Listas de motor não configuradas ou regras desativadas aparecem em `skipped` com motivos explícitos em vez de passarem silenciosamente.
- **Conjunto de regras orientado a dados**: Todas as 10 regras residem em `rules/rulefile-check.yaml` e podem evoluir independentemente do código TypeScript.

## Como funciona

![dsh-rulefile-check flow diagram](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` analisa o conjunto de regras JSON ou YAML em memória, avalia `RF-001` a `RF-010` a partir de `rules/rulefile-check.yaml` e retorna um relatório Markdown mais `reportJson` estruturado sem modificar o arquivo inspecionado.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos slash, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `rulefile_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita um arquivo de regras quanto à disciplina de citações e conformidade contratual |

## Configuração

Funciona pronto para uso com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Checking citation discipline and header metadata only
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves de configuração, campos de entrada e as 10 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca busca URLs `source` pela rede nem altera conjuntos de regras inspecionados.
- **Apenas verificações de forma**: Não determina se um `excerpt` coincide literalmente com a fonte autoritativa; combine com o gate `check:citations` de cada repositório para verificação literal.
- **Severidade consultiva**: Todas as 10 regras têm teto `warn`; a imposição de tetos de severidade em tempo de carga é feita por `shared/ruleset.ts`.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Runtime | ESM puro multiplataforma, zero bindings nativos |

## Extensões e uso avançado

- **Habilitar lista de `check.kind`**: Copie `rules/rulefile-check.yaml`, preencha `RF-006` `values` com os tipos suportados pelo seu motor e passe o caminho via `rulesFile`.
- **Lint de citações pré-commit**: Execute com `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` para detectar rapidamente metadados de citação ausentes.

## Perguntas frequentes

**`RF-004` faz requisições HTTP para verificar links `source`?**
Não. `RF-004` executa uma verificação regex offline (`^https?://[^\s]+$`) para validar a sintaxe da URL sem acesso à rede.

**Por que `RF-005` não emite `error` quando uma regra ultrapassa seu teto de severidade?**
`RF-005` apenas verifica se o campo de classificação está presente. A imposição em tempo de carga (`strongest permitted severity`) é executada por `shared/ruleset.ts`.

**Por que o exemplo de início rápido mostra `skipped: 4`?**
`RF-006` vem com uma lista de `check.kind` vazia por padrão e é listada explicitamente em `skipped` até ser configurada; o material de exemplo não traz colunas `copyrightTier` / `exceptionLogicType` / `lastVerifiedAt` nem `reviewCycleDays`, então `RF-008` a `RF-010` também são listadas como não aplicáveis em `skipped`.

## Ecossistema e interoperabilidade

`dsh-rulefile-check` injeta apenas `tools`, registra uma única ferramenta (`rulefile_check`) e não adiciona chaves de serviço, slots de UI ou listeners de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família de plugins PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
