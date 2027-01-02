# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-rulefile-check` é um plugin de autoverificação do DeepSeek Harness para autores e mantenedores de pacotes de regras PerryLink. Lê um arquivo JSON ou YAML e aplica 10 regras embutidas (`RF-001`–`RF-010`) verificando unicidade de `ruleId`, campos de fundamento, tamanho mínimo de `excerpt`, sintaxe URL de `source`, declaração de severidade, lista de motores suportados e cabeçalho.

![Cartão de resultado dsh-rulefile-check](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Aviso de escopo**: Todas as 10 regras fazem apenas checagem estrutural com teto `warn`. A conferência literal cabe ao `check:citations`, e o bloqueio rígido de teto de severidade ocorre no carregamento via `shared/ruleset.ts`.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. Execute a amostra incluída:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Saída esperada em `samples/quickstart/input/RF-001-unsafe.json`: `1 issue(s) — error 0, warn 1, info 0` e `skipped: 4`.

![Saída do início rápido dsh-rulefile-check](docs/assets/quickstart.png)

## Recursos principais

- **Disciplina de citações**: Verifica `ruleId` único (`RF-001`), campo de fundamento (`RF-002`), `excerpt` com mínimo de 8 caracteres (`RF-003`) e sintaxe URL HTTP/HTTPS sem espaços em `source` (`RF-004`).
- **Contrato e cabeçalho**: Confere campos de classificação (`RF-005`), lista de `check.kind` (`RF-006`, ignorada por padrão) e cabeçalhos `plugin` e `version` (`RF-007`).
- **Transparência de `skipped`**: Lista regras não configuradas ou não aplicáveis explicitamente.
- **Regras em YAML**: Todas as 10 regras ficam em `rules/rulefile-check.yaml`.

## Como funciona

![Diagrama de fluxo dsh-rulefile-check](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` lê o arquivo JSON ou YAML em memória, avalia `rules/rulefile-check.yaml` e retorna relatório Markdown e `reportJson` estruturado sem alterar o arquivo original.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `rulefile_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita disciplina de citações e conformidade do pacote de regras |

## Configuração

Funciona imediatamente com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Verificando apenas citações e cabeçalho
```

Veja detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem consultas HTTP nem edição de arquivos.
- **Apenas forma**: Use junto com `check:citations` para verificação literal.
- **Severidade limitada a `warn`**: O bloqueio rígido ocorre em `shared/ruleset.ts`.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Runtime | ESM puro multiplataforma |

## Extensões e uso avançado

- **Habilitar lista de `check.kind`**: Copie `rules/rulefile-check.yaml`, preencha `values` em `RF-006` e informe via `rulesFile`.
- **Checagem pré-commit**: Use `only: ["RF-001", "RF-002", "RF-003", "RF-004"]`.

## Perguntas frequentes

**`RF-004` acessa a internet para testar links?**
Não. Verifica apenas sintaxe URL HTTP/HTTPS offline.

**Por que a amostra exibe `skipped: 4`?**
`RF-006` começa vazia por padrão e a amostra não traz colunas para `RF-008`–`RF-010`.

## Ecossistema e interoperabilidade

Injeta apenas `tools` e registra `rulefile_check`, convivendo com outros plugins. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).
