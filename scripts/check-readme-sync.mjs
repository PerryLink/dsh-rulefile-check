import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_COMMANDS = ['dsh plugin --profile <name> add dsh-rulefile-check']
const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'
const CONFIG_HEADING_RE =
  /^##\s+(?:配置|Configuration|設定|구성|कॉन्फ़िगरेशन|Configuración|Configuração|Konfiguration|Конфигурация)\s*$/u
const HEADER_CELLS = new Set([
  'Key', 'Flag', 'Option', 'Name', 'Setting', 'Field',
  '键', '配置键', '配置项', '参数', '选项', '字段',
  'Clave', 'Chave', 'कुंजी',
])
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u

const failures = []
const read = (file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
}

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex((line) => CONFIG_HEADING_RE.test(line.trim()))
  if (start === -1) return []
  const end = lines.findIndex((line, index) => index > start && /^##\s+/u.test(line.trim()))
  const section = lines.slice(start + 1, end === -1 ? undefined : end)
  const tableKeys = []
  for (let i = 0; i < section.length; i++) {
    const line = section[i].trim()
    if (!line.startsWith('|')) continue
    if (SEPARATOR_ROW_RE.test(line)) continue
    const nextLine = (section[i + 1] ?? '').trim()
    if (SEPARATOR_ROW_RE.test(nextLine)) continue
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean)
    const key = cells[0]
    if (key === undefined || key === '' || HEADER_CELLS.has(key) || /^[\s:-]+$/u.test(key)) continue
    const tokens = [...key.matchAll(/`([^`]+)`/gu)].map((match) => match[1])
    if (tokens.length > 0) tableKeys.push(...tokens)
    else tableKeys.push(key)
  }
  if (tableKeys.length > 0) return [...new Set(tableKeys)]

  const proseKeys = []
  let inFence = false
  for (const rawLine of section) {
    const line = rawLine.trim()
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    for (const match of line.matchAll(/`([a-z][a-zA-Z0-9_]+)`/gu)) {
      proseKeys.push(match[1])
    }
  }
  return [...new Set(proseKeys)]
}

const contents = FILES.map(read)
const source = contents[0]
if (source === undefined || source === '') process.exit(1)
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index]
  if (text === undefined || text === '') continue
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${file}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }
  for (const cmd of INSTALL_COMMANDS) {
    if (!text.includes(cmd)) {
      failures.push(`${file}: missing install command "${cmd}"`)
    }
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) failures.push(`${file}: missing config key \`${key}\``)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(
  `readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, ${INSTALL_COMMANDS.length} install command(s), canonical 11-language switcher, and ${expectedKeys.length} config keys`,
)
