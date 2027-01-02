# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-rulefile-check`는 PerryLink 점검 플러그인 작성자와 규칙 관리자를 위한 DeepSeek Harness 규칙 파일 자체 점검 플러그인입니다. JSON / YAML 규칙 파일을 읽어 내장 10개 규칙(`RF-001`–`RF-010`)으로 `ruleId` 유일성, 근거 필드, 발췌문 최소 길이, 출처 URL 형식, 등급 선언, 엔진 허용 목록 및 헤더 메타데이터를 검증합니다.

![dsh-rulefile-check 도구 결과 카드](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **범위 안내**: 10개 규칙은 모두 형식 검사 전용이며 최대 등급은 `warn`입니다. 원문 일치 여부는 `check:citations`로, 심각도 상한 강제 차단은 `shared/ruleset.ts` 로드 시점에 수행됩니다.

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. 내장 샘플로 설치를 검증합니다:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

샘플(`samples/quickstart/input/RF-001-unsafe.json`) 예상 출력은 `1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 4`입니다.

![dsh-rulefile-check 빠른 시작 출력](docs/assets/quickstart.png)

## 핵심 기능

- **인용 규율 점검**: `ruleId` 유일성(`RF-001`), 근거 필드 존재(`RF-002`), `excerpt` 최소 8자(`RF-003`), `source`의 공백 없는 HTTP/HTTPS URL 구문(`RF-004`)을 확인합니다.
- **계약 및 헤더 점검**: `derived-from-principle` / `institutional-configuration` 분류 필드(`RF-005`), `check.kind` 허용 목록(`RF-006`, 기본 `skipped`), 헤더 `plugin` / `version`(`RF-007`)을 점검합니다.
- **명시적 건너뜀 보고**: 미설정 또는 비적용 규칙을 `skipped`에 이유와 함께 표시합니다.
- **데이터 기반 규칙**: 10개 규칙은 `rules/rulefile-check.yaml`에 분리되어 있습니다.

## 작동 방식

![dsh-rulefile-check 흐름도](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check`는 메모리에서 JSON/YAML 규칙 파일을 파싱해 `rules/rulefile-check.yaml`을 평가하고, 원본 파일을 수정하지 않은 채 Markdown 보고서와 `reportJson`을 반환합니다.

## 명령, 도구 및 UI

읽기 전용 도구 1개를 등록합니다:

| 도구 | 매개변수 | 설명 |
|---|---|---|
| `rulefile_check` | `file` / `material`(택 1), `rulesFile`(선택), `only`(선택) | 규칙 파일의 인용 규율 및 계약 준수 점검 |

## 구성

기본값으로 바로 사용할 수 있으며 `cordis.yml`에서 5개 구성 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 재정의할 수 있습니다:

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: 인용 규율과 헤더만 점검
```

전체 옵션과 10개 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []` — URL 네트워크 요청이나 파일 수정을 하지 않습니다.
- **형식 검사 전용**: 원문 일치 확인은 `check:citations`와 병행하세요.
- **경고 상한**: 모든 규칙은 `warn` 상한이며 강제 차단은 `shared/ruleset.ts`에서 수행됩니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 런타임 | 크로스 플랫폼 순수 ESM |

## 확장 및 고급 사용

- **엔진 허용 목록 활성화**: `rules/rulefile-check.yaml`을 복사해 `RF-006` `values`를 채우고 `rulesFile`로 지정하세요.
- **커밋 전 빠른 점검**: `only: ["RF-001", "RF-002", "RF-003", "RF-004"]`로 인용 메타데이터만 신속히 확인할 수 있습니다.

## FAQ

**`RF-004`가 실제로 네트워크 요청을 보내나요?**
아니요. 오프라인 정규식으로 HTTP/HTTPS URL 형식만 검사합니다.

**왜 샘플에서 `skipped: 4`가 나오나요?**
`RF-006`은 기본 허용 목록이 비어 있어 `skipped` 처리되며, 샘플에 해당 열이 없는 `RF-008`–`RF-010`도 `skipped`로 보고됩니다.

## 생태계 및 상호운용성

`tools`만 주입해 `rulefile_check`를 등록하므로 다른 점검 플러그인과 안전하게 공존합니다. 전체 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE)으로 배포됩니다.
