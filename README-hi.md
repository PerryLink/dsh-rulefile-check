# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन

## अवलोकन

`dsh-rulefile-check` PerryLink चेकर लेखकों और नियम-सेट रखरखावकर्ताओं के लिए DeepSeek Harness स्व-जांच प्लगइन है। यह JSON / YAML नियम फ़ाइल पढ़ता है और 10 बंडल नियमों (`RF-001`–`RF-010`) से `ruleId` अद्वितीयता, आधार फ़ील्ड, उद्धरण लंबाई, स्रोत URL सिंटैक्स, गंभीरता घोषणा, इंजन अनुमति सूची और हेडर मेटाडेटा सत्यापित करता है।

![dsh-rulefile-check टूल परिणाम कार्ड](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **दायरा सूचना**: सभी 10 नियम केवल संरचनात्मक जांच करते हैं और `warn` तक सीमित हैं। शब्दशः उद्धरण सत्यापन `check:citations` द्वारा और कठोर गंभीरता सीमा `shared/ruleset.ts` द्वारा लोड समय पर लागू की जाती है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. नमूना चलाकर सत्यापित करें:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

नमूना (`samples/quickstart/input/RF-001-unsafe.json`) आउटपुट: `1 issue(s) — error 0, warn 1, info 0` और `skipped: 4`।

![dsh-rulefile-check त्वरित शुरुआत आउटपुट](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **उद्धरण अनुशासन जांच**: अद्वितीय `ruleId` (`RF-001`), आधार फ़ील्ड (`RF-002`), न्यूनतम 8-अक्षर `excerpt` (`RF-003`), और `source` के लिए बिना रिक्त स्थान HTTP/HTTPS URL सिंटैक्स (`RF-004`) जांचता है।
- **अनुबंध और हेडर जांच**: `derived-from-principle` / `institutional-configuration` वर्गीकरण फ़ील्ड (`RF-005`), `check.kind` सूची (`RF-006`, डिफ़ॉल्ट `skipped`), और `plugin` / `version` हेडर (`RF-007`) सत्यापित करता है।
- **स्पष्ट स्किप रिपोर्टिंग**: असक्रिय या गैर-लागू नियमों को कारण सहित `skipped` में सूचीबद्ध करता है।
- **डेटा-संचालित नियम**: सभी 10 नियम `rules/rulefile-check.yaml` में रहते हैं।

## यह कैसे काम करता है

![dsh-rulefile-check प्रवाह आरेख](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` मेमोरी में JSON या YAML नियम फ़ाइल पढ़ता है, `rules/rulefile-check.yaml` चलाता है और मूल फ़ाइल बदले बिना Markdown रिपोर्ट व `reportJson` लौटाता है।

## कमांड, टूल और UI

1 केवल-पठन टूल पंजीकृत करता है:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `rulefile_check` | `file` / `material` (एक आवश्यक), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | नियम फ़ाइल के उद्धरण अनुशासन व अनुबंध की जांच |

## कॉन्फ़िगरेशन

डिफ़ॉल्ट रूप से तैयार है; `cordis.yml` में 5 कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) ओवरराइड की जा सकती हैं:

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: केवल उद्धरण अनुशासन और हेडर जांच
```

पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` — कोई नेटवर्क अनुरोध या फ़ाइल संपादन नहीं।
- **केवल स्वरूप जांच**: शब्दशः उद्धरण जांच के लिए `check:citations` का उपयोग करें।
- **सलाहकार गंभीरता**: सभी नियम `warn` तक सीमित हैं; कठोर अवरोधन `shared/ruleset.ts` करता है।

## संगतता

| आइटम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| पैकेज मैनेजर | `pnpm@11.28.5` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM |

## विस्तार और उन्नत उपयोग

- **इंजन अनुमति सूची सक्रिय करें**: `rules/rulefile-check.yaml` कॉपी करें, `RF-006` में `values` भरें और `rulesFile` से पास करें।
- **प्री-कमिट जांच**: `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` के साथ त्वरित जांच करें।

## सामान्य प्रश्न

**क्या `RF-004` नेटवर्क से लिंक जांचता है?**
नहीं। यह केवल ऑफ़लाइन HTTP/HTTPS URL सिंटैक्स जांचता है।

**नमूने में `skipped: 4` क्यों दिखता है?**
`RF-006` डिफ़ॉल्ट रूप से रिक्त है और नमूने में `RF-008`–`RF-010` के कॉलम नहीं हैं, इसलिए वे `skipped` में दर्ज होते हैं।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

केवल `tools` इंजेक्ट करता है और `rulefile_check` पंजीकृत करता है। पूरा कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।
