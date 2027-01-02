# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC) · Node `^24.22.3 || >=26.13.1` · Offline-Plugin nur zum Lesen

## Überblick

`dsh-rulefile-check` ist ein Selbstprüfungs-Plugin für DeepSeek Harness für Autoren und Betreuer von PerryLink-Regelwerken. Es liest JSON- oder YAML-Regeldateien und wendet 10 eingebaute Regeln (`RF-001`–`RF-010`) auf `ruleId`-Eindeutigkeit, Quellenfelder, Mindestlänge von `excerpt`, `source`-URL-Syntax, Schweregrad-Deklaration, zulässige Engine-Typen und Kopfzeilen-Metadaten an.

![dsh-rulefile-check Tool-Karte](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Hinweis zu Grenzen**: Alle 10 Regeln führen reine Formprüfungen mit Obergrenze `warn` aus. Wortgetreue Zitatprüfungen übernimmt `check:citations`; harte Schweregrad-Obergrenzen erzwingt `shared/ruleset.ts` beim Laden.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. Mitgeliefertes Beispiel ausführen:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Erwartete Ausgabe für `samples/quickstart/input/RF-001-unsafe.json`: `1 issue(s) — error 0, warn 1, info 0` sowie `skipped: 4`.

![dsh-rulefile-check Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Zitatdisziplin**: Prüft eindeutige `ruleId` (`RF-001`), Vorhandensein von Grundlagenfeldern (`RF-002`), mindestens 8 Zeichen in `excerpt` (`RF-003`) und leerzeichenfreie HTTP/HTTPS-URL-Syntax in `source` (`RF-004`).
- **Vertrag & Header**: Prüft Klassifizierungsfelder (`RF-005`), `check.kind`-Allowlist (`RF-006`, standardmäßig `skipped`) sowie `plugin` und `version` (`RF-007`).
- **Explizites `skipped`-Protokoll**: Listet unkonfigurierte oder nicht anwendbare Regeln transparent auf.
- **Datengetriebene Regeln**: Alle 10 Regeln liegen in `rules/rulefile-check.yaml`.

## Funktionsweise

![dsh-rulefile-check Ablaufdiagramm](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` parst die Ziel-JSON/YAML-Datei im Speicher, wertet `rules/rulefile-check.yaml` aus und liefert einen Markdown-Bericht plus strukturiertes `reportJson`, ohne die Datei zu verändern.

## Befehle, Tools und Oberfläche

Registriert 1 schreibgeschütztes Tool:

| Tool | Parameter | Beschreibung |
|---|---|---|
| `rulefile_check` | `file` / `material` (eins Pflicht), `rulesFile` (optional), `only` (optional) | Prüft Regeldatei auf Zitatdisziplin und Vertragskonformität |

## Konfiguration

Sofort nutzbar mit 5 optionalen Schlüsseln in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Nur Zitatdisziplin und Header prüfen
```

Vollständige Referenz in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []` — keine Netzwerkabfragen und keine Dateiänderungen.
- **Nur Formprüfung**: Für wortgetreue Zitate `check:citations` ergänzend verwenden.
- **Hinweis-Schweregrad**: Alle Regeln enden bei `warn`; harte Durchsetzung erfolgt in `shared/ruleset.ts`.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformübergreifendes reines ESM |

## Erweiterungen und fortgeschrittene Nutzung

- **Engine-Allowlist aktivieren**: `rules/rulefile-check.yaml` kopieren, `values` unter `RF-006` ausfüllen und per `rulesFile` übergeben.
- **Pre-Commit-Prüfung**: Mit `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` gezielt Zitatfelder prüfen.

## FAQ

**Ruft `RF-004` URLs über das Netzwerk ab?**
Nein. Es prüft ausschließlich offline die HTTP/HTTPS-URL-Syntax.

**Warum zeigt das Beispiel `skipped: 4`?**
`RF-006` ist standardmäßig leer, und die Beispieldatei enthält keine Spalten für `RF-008`–`RF-010`.

## Ökosystem und Interoperabilität

Injiziert nur `tools` und registriert `rulefile_check`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).
