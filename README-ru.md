# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Автономный локальный плагин только для чтения

## Обзор

`dsh-rulefile-check` — плагин самопроверки DeepSeek Harness для авторов и сопровождающих наборов правил PerryLink. Читает JSON/YAML-файл правил и применяет 10 встроенных правил (`RF-001`–`RF-010`), проверяя уникальность `ruleId`, поля оснований, минимальную длину `excerpt`, синтаксис URL в `source`, классификацию уровня, список поддерживаемых типов движка и заголовки файла.

![Карточка результата dsh-rulefile-check](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Границы применимости**: Все 10 правил выполняют только формальную проверку с потолком `warn`. Дословную сверку цитат выполняет `check:citations`, а жёсткий потолок серьёзности контролируется при загрузке в `shared/ruleset.ts`.

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. Запустите встроенный пример:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Ожидаемый результат для `samples/quickstart/input/RF-001-unsafe.json`: `1 issue(s) — error 0, warn 1, info 0` и `skipped: 4`.

![Результат быстрого старта dsh-rulefile-check](docs/assets/quickstart.png)

## Основные возможности

- **Дисциплина цитирования**: Проверяет уникальность `ruleId` (`RF-001`), наличие поля основания (`RF-002`), длину `excerpt` не менее 8 символов (`RF-003`) и синтаксис HTTP/HTTPS URL без пробелов в `source` (`RF-004`).
- **Контракт и заголовок**: Проверяет поля классификации (`RF-005`), список `check.kind` (`RF-006`, по умолчанию `skipped`) и заголовки `plugin` / `version` (`RF-007`).
- **Явный отчёт `skipped`**: Отключённые или неприменимые правила явно указываются с причиной.
- **Правила отдельно от кода**: Все 10 правил хранятся в `rules/rulefile-check.yaml`.

## Как это работает

![Схема работы dsh-rulefile-check](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` разбирает JSON/YAML в памяти, применяет `rules/rulefile-check.yaml` и возвращает Markdown-отчёт и структурированный `reportJson` без изменения исходного файла.

## Команды, инструменты и интерфейс

Регистрирует 1 инструмент только для чтения:

| Инструмент | Параметры | Описание |
|---|---|---|
| `rulefile_check` | `file` / `material` (одно обязательно), `rulesFile` (опционально), `only` (опционально) | Аудит дисциплины цитирования и контракта файла правил |

## Конфигурация

Работает из коробки; в `cordis.yml` доступны 5 опциональных ключей (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Проверка только цитирования и заголовка
```

Полная справка в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Офлайн и только чтение**: `network: false`, `writes: []`, `external: []` — без сетевых запросов и записи в проверяемые файлы.
- **Только формальная проверка**: Для дословной сверки используйте `check:citations`.
- **Потолок `warn`**: Жёсткая блокировка выполняется загрузчиком `shared/ruleset.ts`.

## Совместимость

| Параметр | Требование |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Менеджер пакетов | `pnpm@11.28.5` |
| Среда | Кроссплатформенный чистый ESM |

## Расширения и продвинутое использование

- **Список `check.kind`**: Скопируйте `rules/rulefile-check.yaml`, заполните `values` в `RF-006` и укажите через `rulesFile`.
- **Быстрая проверка перед коммитом**: Передайте `only: ["RF-001", "RF-002", "RF-003", "RF-004"]`.

## Часто задаваемые вопросы

**Выполняет ли `RF-004` сетевые запросы по ссылкам `source`?**
Нет. Выполняется только офлайн-проверка синтаксиса HTTP/HTTPS URL.

**Почему пример показывает `skipped: 4`?**
`RF-006` по умолчанию пуст, а в примере отсутствуют столбцы для `RF-008`–`RF-010`.

## Экосистема и совместимость

Подключает только `tools` и регистрирует `rulefile_check`. Полный каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install
pnpm run check
pnpm run build
```

Лицензия [Apache License 2.0](LICENSE).
