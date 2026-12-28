import { NameError } from './types'

const STEM_ZH: Record<string, string> = {
  甲: 'meth',
  乙: 'eth',
  丙: 'prop',
  丁: 'but',
  戊: 'pent',
  己: 'hex',
  庚: 'hept',
  辛: 'oct',
}

const STEM_CHAR = '[甲乙丙丁戊己庚辛]'
const LOC = '\\d+(?:,\\d+)*'

const MULTIPLIER: Record<string, string> = {
  二: 'di',
  三: 'tri',
  四: 'tetra',
}

const SUBSTITUENT: Record<string, string> = {
  甲基: 'methyl',
  乙基: 'ethyl',
  丙基: 'propyl',
  丁基: 'butyl',
  戊基: 'pentyl',
  己基: 'hexyl',
  庚基: 'heptyl',
  氟: 'fluoro',
  氯: 'chloro',
  溴: 'bromo',
  碘: 'iodo',
}

const ALKYL_ESTER: Record<string, string> = {
  甲: 'methyl',
  乙: 'ethyl',
  丙: 'propyl',
  丁: 'butyl',
  戊: 'pentyl',
  己: 'hexyl',
  庚: 'heptyl',
  辛: 'octyl',
}

/** Textbook trivial names mapped onto the English names the parser already accepts. */
const CHINESE_TRIVIAL: Record<string, string> = {
  蟻醛: 'methanal',
  甲醛: 'methanal',
  醋酮: 'propanone',
  丙酮: 'propanone',
  醋酸: 'ethanoic acid',
  乙酸: 'ethanoic acid',
  甲酸: 'methanoic acid',
  氯仿: 'trichloromethane',
  異丙醇: 'propan-2-ol',
  乙二醇: 'ethane-1,2-diol',
}

const FULLWIDTH_DIGIT: Record<string, string> = {
  '０': '0',
  '１': '1',
  '２': '2',
  '３': '3',
  '４': '4',
  '５': '5',
  '６': '6',
  '７': '7',
  '８': '8',
  '９': '9',
}

export function hasChinese(name: string): boolean {
  return /[\u3400-\u9fff]/.test(name)
}

export function normalizeChineseName(raw: string): string {
  return raw
    .trim()
    .replace(/[０-９]/g, (d) => FULLWIDTH_DIGIT[d] ?? d)
    .replace(/[‐‑–—−－﹣]/g, '-')
    .replace(/[，、]/g, ',')
    .replace(/\s+/g, '')
}

function stemOf(zh: string): string {
  const stem = STEM_ZH[zh]
  if (!stem) {
    throw new NameError(`Unknown Chinese stem “${zh}”`, `未能識別碳鏈名稱「${zh}」。`)
  }
  return stem
}

function vowelStem(stem: string): string {
  return `${stem}a`
}

const ZH_MULTIPLIER_COUNT: Record<string, number> = {
  二: 2,
  三: 3,
  四: 4,
}

function locantTotal(locants: string): number {
  return locants.split(',').length
}

function assertChineseLocantCount(locants: string, expected: number, suffix: string, example: string): void {
  const actual = locantTotal(locants)
  if (actual !== expected) {
    throw new NameError(
      `“${suffix}” needs ${expected} locant${expected === 1 ? '' : 's'}, but the name gives ${actual}. For example, ${example}.`,
      `「${suffix}」需要 ${expected} 個編號，但名稱寫了 ${actual} 個。例如 ${example}。`,
    )
  }
}

function translatePrefix(token: string): string {
  const m = token.match(/^(?:(\d+(?:,\d+)*)-)?(?:(二|三|四))?(甲基|乙基|丙基|丁基|戊基|己基|庚基|氟|氯|溴|碘)$/)
  if (!m) {
    throw new NameError(`Cannot translate Chinese prefix “${token}”`, `未能識別取代基「${token}」。`)
  }
  const locants = m[1]
  const multChar = m[2]
  const group = m[3]
  if (locants) {
    const expected = multChar ? ZH_MULTIPLIER_COUNT[multChar] : 1
    const suffix = `${multChar ?? ''}${group}`
    const example =
      expected === 1
        ? `2-${group}戊烷`
        : expected === 4
          ? `2,2,3,3-${suffix}戊烷`
          : `${Array.from({ length: expected }, (_, i) => String(i + 2)).join(',')}-${suffix}戊烷`
    assertChineseLocantCount(locants, expected, suffix, example)
  }
  const mult = multChar ? MULTIPLIER[multChar] : ''
  const sub = SUBSTITUENT[group]
  const body = `${mult}${sub}`
  return locants ? `${locants}-${body}` : body
}

function splitPrefixes(name: string): { prefixes: string[]; parent: string } {
  const prefixes: string[] = []
  let rest = name
  const prefixRe =
    /^(?:(\d+(?:,\d+)*)-)?(?:(二|三|四))?(甲基|乙基|丙基|丁基|戊基|己基|庚基|氟|氯|溴|碘)(-)?/
  while (true) {
    const m = rest.match(prefixRe)
    if (!m) break
    const next = rest.slice(m[0].length)
    if (!next || (!m[4] && !/^[甲乙丙丁戊己庚辛]/.test(next))) break
    prefixes.push(translatePrefix(m[4] ? m[0].slice(0, -1) : m[0]))
    rest = next
  }
  if (!rest) {
    throw new NameError('Missing Chinese parent name', '找不到母體名稱。')
  }
  return { prefixes, parent: rest }
}

function assertChineseParentLocants(parent: string): void {
  const rules: Array<{ re: RegExp; expected: number; suffix: string; example: string }> = [
    { re: new RegExp(`-(${LOC})-三烯`), expected: 3, suffix: '三烯', example: '己-1,3,5-三烯' },
    { re: new RegExp(`-(${LOC})-二烯`), expected: 2, suffix: '二烯', example: '丁-1,3-二烯' },
    { re: new RegExp(`-(${LOC})-烯`), expected: 1, suffix: '烯', example: '丁-1-烯' },
    { re: new RegExp(`-(${LOC})-三醇`), expected: 3, suffix: '三醇', example: '丙-1,2,3-三醇' },
    { re: new RegExp(`-(${LOC})-二醇`), expected: 2, suffix: '二醇', example: '乙-1,2-二醇' },
    { re: new RegExp(`-(${LOC})-醇`), expected: 1, suffix: '醇', example: '丙-2-醇' },
    { re: new RegExp(`-(${LOC})-二酮`), expected: 2, suffix: '二酮', example: '戊-2,4-二酮' },
    { re: new RegExp(`-(${LOC})-酮`), expected: 1, suffix: '酮', example: '戊-2-酮' },
    { re: new RegExp(`-(${LOC})-三胺`), expected: 3, suffix: '三胺', example: '丙-1,2,3-三胺' },
    { re: new RegExp(`-(${LOC})-二胺`), expected: 2, suffix: '二胺', example: '丙-1,3-二胺' },
    { re: new RegExp(`-(${LOC})-胺`), expected: 1, suffix: '胺', example: '丙-1-胺' },
  ]
  for (const rule of rules) {
    const m = parent.match(rule.re)
    if (m) assertChineseLocantCount(m[1], rule.expected, rule.suffix, rule.example)
  }
}

function translateParent(parent: string, asAcid: boolean): string {
  let m: RegExpMatchArray | null

  assertChineseParentLocants(parent)

  if (parent === '乙烯') return 'ethene'
  if (parent === '丙烯') return 'propene'
  if (parent === '甲醇') return 'methanol'
  if (parent === '乙醇') return 'ethanol'
  if (parent === '甲胺') return 'methanamine'
  if (parent === '乙胺') return 'ethanamine'
  if (parent === '甲醛') return 'methanal'
  if (parent === '乙醛') return 'ethanal'
  if (parent === '丙酮') return 'propanone'
  if (parent === '丁酮') return 'butanone'

  m = parent.match(new RegExp(`^(${STEM_CHAR})烷$`))
  if (m) return `${stemOf(m[1])}ane`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-ene`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二烯$`))
  if (m) return `${vowelStem(stemOf(m[1]))}-${m[2]}-diene`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-三烯$`))
  if (m) return `${vowelStem(stemOf(m[1]))}-${m[2]}-triene`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-醇$`))
  if (m) return `${stemOf(m[1])}an-${m[2]}-ol`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二醇$`))
  if (m) return `${stemOf(m[1])}ane-${m[2]}-diol`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-三醇$`))
  if (m) return `${stemOf(m[1])}ane-${m[2]}-triol`

  m = parent.match(new RegExp(`^(${STEM_CHAR})醛$`))
  if (m) return `${stemOf(m[1])}anal`

  m = parent.match(new RegExp(`^(${STEM_CHAR})二醛$`))
  if (m) return `${stemOf(m[1])}anedial`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-酮$`))
  if (m) return `${stemOf(m[1])}an-${m[2]}-one`

  m = parent.match(new RegExp(`^(${STEM_CHAR})二酮$`))
  if (m) return `${stemOf(m[1])}anedione`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二酮$`))
  if (m) return `${stemOf(m[1])}ane-${m[2]}-dione`

  m = parent.match(new RegExp(`^(${STEM_CHAR})酸$`))
  if (m) {
    if (!asAcid) {
      throw new NameError('Chinese acid name used as ester fragment', '羧酸名稱不應寫成酯。')
    }
    return `${stemOf(m[1])}anoic acid`
  }

  m = parent.match(new RegExp(`^(${STEM_CHAR})二酸$`))
  if (m) {
    if (!asAcid) {
      throw new NameError('Chinese dioic name used as ester fragment', '二酸名稱不應寫成酯。')
    }
    return `${stemOf(m[1])}anedioic acid`
  }

  m = parent.match(new RegExp(`^(${STEM_CHAR})酰胺$`))
  if (m) return `${stemOf(m[1])}anamide`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-胺$`))
  if (m) return `${stemOf(m[1])}an-${m[2]}-amine`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二胺$`))
  if (m) return `${stemOf(m[1])}ane-${m[2]}-diamine`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-三胺$`))
  if (m) return `${stemOf(m[1])}ane-${m[2]}-triamine`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯-(${LOC})-醇$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-en-${m[3]}-ol`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二烯-(${LOC})-醇$`))
  if (m) return `${vowelStem(stemOf(m[1]))}-${m[2]}-dien-${m[3]}-ol`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯酸$`))
  if (m) {
    if (!asAcid) throw new NameError('Ene-acid used as ester', '烯酸名稱不應寫成酯。')
    return `${stemOf(m[1])}-${m[2]}-enoic acid`
  }

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯二酸$`))
  if (m) {
    if (!asAcid) {
      throw new NameError('Enedioic name used as ester', '烯二酸名稱不應寫成酯。')
    }
    return `${stemOf(m[1])}-${m[2]}-enedioic acid`
  }

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-二烯二酸$`))
  if (m) {
    if (!asAcid) {
      throw new NameError('Dienedioic name used as ester', '二烯二酸名稱不應寫成酯。')
    }
    return `${vowelStem(stemOf(m[1]))}-${m[2]}-dienedioic acid`
  }

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯醛$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-enal`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯-(${LOC})-酮$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-en-${m[3]}-one`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯酰胺$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-enamide`

  m = parent.match(new RegExp(`^(${STEM_CHAR})-(${LOC})-烯-(${LOC})-胺$`))
  if (m) return `${stemOf(m[1])}-${m[2]}-en-${m[3]}-amine`

  // Unsaturated parents without a leading locant on a 3-carbon chain: 丙烯 already handled.
  m = parent.match(new RegExp(`^(${STEM_CHAR})烯$`))
  if (m && (m[1] === '丁' || m[1] === '戊' || m[1] === '己' || m[1] === '庚' || m[1] === '辛')) {
    throw new NameError(
      'Alkene locant required',
      '主鏈有四個或以上碳原子的烯烴，須標示雙鍵位置，例如己-1-烯。',
    )
  }

  throw new NameError(`Cannot translate Chinese parent “${parent}”`, `未能識別中文母體名稱「${parent}」。`)
}

function translateAcidFragment(acid: string): string {
  const { prefixes, parent } = splitPrefixes(acid)
  const englishParent = translateParent(parent, true).replace(/ acid$/, '')
  return prefixes.length ? `${prefixes.join('-')}${englishParent}` : englishParent
}

function translateEster(name: string): string | null {
  const m = name.match(new RegExp(`^(.+酸)(${STEM_CHAR})酯$`))
  if (!m) return null
  const acid = translateAcidFragment(m[1])
  if (!acid.endsWith('anoic')) {
    throw new NameError(
      'Only monoacid Chinese esters are supported',
      '課本的酯名稱以一元羧酸命名，例如乙酸乙酯。',
    )
  }
  const alkyl = ALKYL_ESTER[m[2]]
  return `${alkyl} ${acid.replace(/oic$/, 'oate')}`
}

export function chineseNameToEnglish(raw: string): string {
  const name = normalizeChineseName(raw)
  if (!name) {
    throw new NameError('Empty Chinese name', '名稱是空的。')
  }
  if (CHINESE_TRIVIAL[name]) return CHINESE_TRIVIAL[name]

  const ester = translateEster(name)
  if (ester) return ester

  const asAcid = name.endsWith('酸')
  const { prefixes, parent } = splitPrefixes(name)
  const englishParent = translateParent(parent, asAcid)
  if (!prefixes.length) return englishParent
  return `${prefixes.join('-')}${englishParent}`
}
