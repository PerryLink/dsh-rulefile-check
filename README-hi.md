# dsh-rulefile-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,879** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-rulefile-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-rulefile-check` PerryLink चेकर लेखकों और नियमसेट अनुरक्षकों के लिए एक DeepSeek Harness स्व-जाँच प्लगइन है। यह JSON या YAML नियमसेट फ़ाइल पढ़ता है, 10 बंडल लिंट नियम (`RF-001` से `RF-010`) लागू करता है और नियम ID अद्वितीयता, आधार फ़ील्ड उपस्थिति, न्यूनतम `excerpt` लंबाई, `source` URL सिंटैक्स, गंभीरता-आधार वर्गीकरण, समर्थित इंजन प्रकार और नियमसेट हेडर मेटाडेटा सत्यापित करता है।

![dsh-rulefile-check tool result card](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **दायरा और सीमा सूचना**: यह प्लगइन PerryLink प्लगइन परिवार के आंतरिक उद्धरण अनुशासन, इंजन अनुबंध और नियमसेट अनुबंध को लागू करता है—राष्ट्रीय मानकों या वैधानिक कानूनों को नहीं। सभी 10 नियम केवल संरचनात्मक/सिंटैक्स जाँच करते हैं और गंभीरता को `warn` तक सीमित रखते हैं (कोई `error` नियम नहीं): वे यह सत्यापित नहीं कर सकते कि `excerpt` वास्तव में शब्दशः है या नियम से तार्किक रूप से मेल खाता है, और `RF-004` `source` पहुँच की जाँच के लिए नेटवर्क अनुरोध नहीं करता। `RF-005` केवल यह जाँचता है कि गंभीरता-आधार फ़ील्ड भरा है; गंभीरता सीमा (`strongest permitted severity`) का कठोर प्रवर्तन लोड समय पर `shared/ruleset.ts` द्वारा किया जाता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-rulefile-check
   ```

2. इसे अपने प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट रूप से बंडल नियमसेट का उपयोग करता है):

   ```yaml
   - insert:
       - id: dsh-rulefile-check
         name: dsh-rulefile-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल नमूना चलाएँ:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-rulefile-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   नमूना (`samples/quickstart/input/RF-001-unsafe.json`) चलाने पर `rulefile_check: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 4` आउटपुट मिलता है।

![dsh-rulefile-check quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए: `dsh plugin --profile <name> remove dsh-rulefile-check`।

## मुख्य क्षमताएँ

- **उद्धरण अनुशासन जाँच**: नियमसेट में अद्वितीय `ruleId` (`RF-001`), कम से कम एक आधार फ़ील्ड की उपस्थिति (`RF-002`), न्यूनतम 8 वर्णों की `excerpt` लंबाई (`RF-003`), और `source` के लिए `^https?://[^\s]+$` URL प्रारूप (`RF-004`) सत्यापित करता है।
- **अनुबंध और हेडर जाँच**: `derived-from-principle` / `institutional-configuration` नियमों पर वर्गीकरण फ़ील्ड (`RF-005`), कॉन्फ़िगर किए गए इंजन प्रकारों के विरुद्ध `check.kind` (`RF-006`, डिफ़ॉल्ट रूप से खाली और `skipped` में रिपोर्ट), और हेडर में `plugin` तथा `version` की उपस्थिति (`RF-007`) जाँचता है।
- **स्पष्ट स्किप रिपोर्टिंग**: अनकॉन्फ़िगर इंजन अनुमति सूचियाँ या अक्षम नियम चुपचाप पास होने के बजाय स्पष्ट कारणों के साथ `skipped` में सूचीबद्ध होते हैं।
- **डेटा-संचालित नियमसेट**: सभी 10 नियम `rules/rulefile-check.yaml` में रहते हैं और TypeScript कोड से स्वतंत्र रूप से विकसित हो सकते हैं।

## कार्यप्रणाली

![dsh-rulefile-check flow diagram](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` मेमोरी में लक्षित JSON या YAML नियमसेट पार्स करता है, `rules/rulefile-check.yaml` से `RF-001` से `RF-010` का मूल्यांकन करता है, और निरीक्षित फ़ाइल को संशोधित किए बिना Markdown रिपोर्ट तथा संरचित `reportJson` लौटाता है।

## कमांड, टूल्स और UI

यह प्लगइन 1 केवल-पठन टूल पंजीकृत करता है और कोई स्लैश कमांड, CLI सबकमांड या वेब रूट नहीं जोड़ता:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `rulefile_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | उद्धरण अनुशासन और अनुबंध अनुरूपता के लिए नियमसेट फ़ाइल का ऑडिट करता है |

## कॉन्फ़िगरेशन

`cordis.yml` में 5 वैकल्पिक कुंजियों (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) के साथ तुरंत काम करता है:

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Checking citation discipline and header metadata only
```

संपूर्ण कॉन्फ़िगरेशन कुंजियों, इनपुट फ़ील्ड और सभी 10 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` घोषित करता है; कभी नेटवर्क पर `source` URL नहीं लाता और निरीक्षित नियमसेट को नहीं बदलता।
- **केवल स्वरूप जाँच**: यह निर्धारित नहीं कर सकता कि `excerpt` आधिकारिक स्रोत पाठ से शब्दशः मेल खाता है; शब्दशः सत्यापन के लिए प्रत्येक रिपॉजिटरी के `check:citations` गेट के साथ उपयोग करें।
- **सलाहकार गंभीरता**: सभी 10 नियम `warn` पर सीमित हैं; लोड-टाइम गंभीरता सीमा प्रवर्तन `shared/ruleset.ts` द्वारा नियंत्रित होता है।

## संगतता

| मद | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| पैकेज प्रबंधक | `pnpm@11.7.0` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM, शून्य नेटिव बाइंडिंग |

## विस्तार और उन्नत उपयोग

- **इंजन `check.kind` अनुमति सूची सक्षम करें**: `rules/rulefile-check.yaml` कॉपी करें, `RF-006` `values` को अपने इंजन के समर्थित प्रकारों से भरें और `rulesFile` के माध्यम से पथ पास करें।
- **प्री-कमिट उद्धरण लिंट**: गायब उद्धरण मेटाडेटा को जल्दी पकड़ने के लिए `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` के साथ चलाएँ।

## सामान्य प्रश्न

**क्या `RF-004` `source` लिंक सत्यापित करने के लिए HTTP अनुरोध करता है?**
नहीं। `RF-004` बिना नेटवर्क पहुँच के URL सिंटैक्स सत्यापित करने के लिए ऑफ़लाइन रेगेक्स (`^https?://[^\s]+$`) चलाता है।

**जब कोई नियम अपनी गंभीरता सीमा से अधिक हो तो `RF-005` `error` क्यों नहीं देता?**
`RF-005` केवल यह सत्यापित करता है कि वर्गीकरण फ़ील्ड मौजूद है। लोड-टाइम प्रवर्तन (`strongest permitted severity`) `shared/ruleset.ts` द्वारा किया जाता है।

**क्विकस्टार्ट नमूना `skipped: 4` क्यों दिखाता है?**
`RF-006` डिफ़ॉल्ट रूप से खाली इंजन `check.kind` अनुमति सूची के साथ आता है और कॉन्फ़िगर होने तक स्पष्ट रूप से `skipped` में रिपोर्ट करता है; नमूना सामग्री में `copyrightTier` / `exceptionLogicType` / `lastVerifiedAt` या `reviewCycleDays` स्तंभ नहीं हैं, इसलिए `RF-008` से `RF-010` भी `skipped` में लागू न होने के रूप में रिपोर्ट करते हैं।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-rulefile-check` केवल `tools` इंजेक्ट करता है, एक एकल टूल (`rulefile_check`) पंजीकृत करता है और कोई सेवा कुंजी, UI स्लॉट या इवेंट लिसनर नहीं जोड़ता। संपूर्ण PerryLink प्लगइन परिवार कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
