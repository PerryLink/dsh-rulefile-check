# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-rulefile-check` est un plugin d'auto-vérification DeepSeek Harness destiné aux auteurs et mainteneurs de jeux de règles PerryLink. Il lit un fichier JSON ou YAML et applique 10 règles intégrées (`RF-001`–`RF-010`) vérifiant l'unicité de `ruleId`, les champs de fondement, la longueur minimale d'`excerpt`, la syntaxe URL de `source`, la classification de gravité, les types moteur autorisés et l'en-tête.

![Carte de résultat dsh-rulefile-check](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Avis de périmètre** : Les 10 règles effectuent uniquement des contrôles de forme plafonnés à `warn`. La vérification textuelle exacte relève de `check:citations` et le plafond strict de gravité est appliqué au chargement par `shared/ruleset.ts`.

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. Exécutez l'échantillon inclus :

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Sortie attendue sur `samples/quickstart/input/RF-001-unsafe.json` : `1 issue(s) — error 0, warn 1, info 0` et `skipped: 4`.

![Sortie démarrage rapide dsh-rulefile-check](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Discipline de citation** : Vérifie l'unicité de `ruleId` (`RF-001`), la présence du fondement (`RF-002`), un `excerpt` d'au moins 8 caractères (`RF-003`) et la syntaxe URL HTTP/HTTPS sans espace pour `source` (`RF-004`).
- **Contrat et en-tête** : Contrôle les champs de classification (`RF-005`), la liste autorisée `check.kind` (`RF-006`, ignorée par défaut) et les champs `plugin` / `version` (`RF-007`).
- **Transparence `skipped`** : Signale explicitement les règles non configurées ou non applicables.
- **Règles déclaratives** : Les 10 règles vivent dans `rules/rulefile-check.yaml`.

## Fonctionnement

![Diagramme de flux dsh-rulefile-check](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` analyse le fichier JSON ou YAML en mémoire, évalue `rules/rulefile-check.yaml` et retourne un rapport Markdown plus `reportJson` structuré sans modifier le fichier source.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule :

| Outil | Paramètres | Description |
|---|---|---|
| `rulefile_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Vérifie la discipline de citation et la conformité du jeu de règles |

## Configuration

Prêt à l'emploi avec 5 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Contrôle citations et en-tête uniquement
```

Référence complète dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucune requête réseau ni écriture de fichier.
- **Contrôle de forme uniquement** : Associer à `check:citations` pour la conformité textuelle exacte.
- **Gravité plafonnée à `warn`** : Le blocage strict s'exécute dans `shared/ruleset.ts`.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Runtime | ESM pur multiplateforme |

## Extensions et usage avancé

- **Activer la liste `check.kind`** : Copiez `rules/rulefile-check.yaml`, remplissez `values` sous `RF-006` et passez-le via `rulesFile`.
- **Contrôle pré-commit** : Utilisez `only: ["RF-001", "RF-002", "RF-003", "RF-004"]`.

## FAQ

**`RF-004` effectue-t-elle des requêtes réseau sur `source` ?**
Non. Elle valide uniquement la syntaxe URL HTTP/HTTPS hors ligne.

**Pourquoi l'échantillon indique-t-il `skipped: 4` ?**
`RF-006` est vide par défaut et l'échantillon ne comporte pas les colonnes de `RF-008`–`RF-010`.

## Écosystème et interopérabilité

Injecte uniquement `tools` et enregistre `rulefile_check`, coexistant avec tout autre plugin. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
pnpm run build
```

Licence [Apache License 2.0](LICENSE).
