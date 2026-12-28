import { describe, expect, it } from 'vitest'
import { chineseNameToEnglish } from './chinese'
import { fromIupacName } from './molecule'
import { namesEquivalent } from './practice'
import { NameError } from './types'

function formula(name: string) {
  return fromIupacName(name).formula
}

describe('Chinese IUPAC names from the textbook', () => {
  it('accepts the Draw-mode examples in Chinese and English', () => {
    expect(formula('己-1-烯')).toBe(formula('hex-1-ene'))
    expect(formula('2-甲基戊烷')).toBe(formula('2-methylpentane'))
    expect(formula('丙-2-醇')).toBe(formula('propan-2-ol'))
    expect(formula('乙酸')).toBe(formula('ethanoic acid'))
    expect(formula('乙酸乙酯')).toBe(formula('ethyl ethanoate'))
    expect(formula('戊-2-酮')).toBe(formula('pentan-2-one'))
    expect(formula('乙酰胺')).toBe(formula('ethanamide'))
    expect(formula('丙-1-胺')).toBe(formula('propan-1-amine'))
    expect(formula('2-溴丁烷')).toBe(formula('2-bromobutane'))
    expect(formula('丁-3-烯-1-醇')).toBe(formula('but-3-en-1-ol'))
  })

  it('accepts textbook systematic names across the homologous series', () => {
    expect(chineseNameToEnglish('3-乙基-2,4-二甲基己烷')).toBe('3-ethyl-2,4-dimethylhexane')
    expect(formula('4-甲基戊-1,3-二烯')).toBe('C6H10')
    expect(formula('5-乙基庚-1,3,5-三烯')).toBe('C9H14')
    expect(formula('丙-1,2,3-三醇')).toBe('C3H8O3')
    expect(formula('己二酸')).toBe('C6H10O4')
    expect(formula('2-甲基戊酸丙酯')).toBe('C9H18O2')
    expect(formula('戊-3-烯酰胺')).toBe('C5H9NO')
    expect(formula('丙-1,3-二胺')).toBe('C3H10N2')
    expect(formula('四氯甲烷')).toBe('CCl4')
    expect(formula('四溴甲烷')).toBe('CBr4')
    expect(formula('四氟甲烷')).toBe('CF4')
    expect(formula('四碘甲烷')).toBe('CI4')
    expect(formula('2,2,3,3-四甲基戊烷')).toBe('C9H20')
  })

  it('accepts textbook trivial names', () => {
    expect(formula('氯仿')).toBe('CHCl3')
    expect(formula('醋酸')).toBe(formula('乙酸'))
    expect(formula('蟻醛')).toBe(formula('甲醛'))
    expect(formula('異丙醇')).toBe(formula('丙-2-醇'))
    expect(formula('丙酮')).toBe(formula('propanone'))
  })

  it('lets practice marking accept a Chinese answer for an English structure', () => {
    expect(namesEquivalent('己-1-烯', 'hex-1-ene')).toBe(true)
    expect(namesEquivalent('丙-2-醇', 'propan-2-ol')).toBe(true)
  })

  it('keeps English names working', () => {
    expect(formula('hex-1-ene')).toBe('C6H12')
    expect(formula('tetrachloromethane')).toBe('CCl4')
  })

  it('does not invent unsupported Chinese functional-group names', () => {
    expect(() => fromIupacName('辛-1,3,5,7-四烯')).toThrow(NameError)
    expect(() => fromIupacName('丁-1-醛')).toThrow(NameError)
  })

  it('rejects 丁-1-二烯 and other multiplier/locant mismatches', () => {
    const invalid = [
      '丁-1-二烯',
      '丁-1,3-烯',
      '己-1,3-三烯',
      '己-1,3,5-二烯',
      '丁-1-二醇',
      '丙-1,2-醇',
      '丙-1,2-三醇',
      '丁-1-三醇',
      '戊-2-二酮',
      '戊-2,4-酮',
      '丁-1-二胺',
      '丙-1,3-胺',
      '2-二甲基丙烷',
      '2,2,3-四甲基戊烷',
      '1-二氯乙烷',
      '1,2-三氯乙烷',
    ]
    for (const name of invalid) {
      expect(() => fromIupacName(name), name).toThrow(NameError)
    }
    expect(() => fromIupacName('丁-1-二烯')).toThrow(/二烯/)
  })

  it('still accepts valid Chinese names with matching or omitted locants', () => {
    expect(formula('丁-1-烯')).toBe(formula('but-1-ene'))
    expect(formula('丁-1,3-二烯')).toBe('C4H6')
    expect(formula('己-1,3,5-三烯')).toBe('C6H8')
    expect(formula('丁二酸')).toBe(formula('butanedioic acid'))
    expect(formula('乙二醇')).toBe(formula('ethane-1,2-diol'))
    expect(formula('丙-1,2,3-三醇')).toBe('C3H8O3')
    expect(formula('2,2-二甲基丙烷')).toBe('C5H12')
    expect(formula('四氯甲烷')).toBe('CCl4')
    expect(formula('2,2,3,3-四甲基戊烷')).toBe('C9H20')
    expect(formula('戊-2,4-二酮')).toBe('C5H8O2')
    expect(formula('丙-1,3-二胺')).toBe('C3H10N2')
    expect(formula('己二醛')).toBe('C6H10O2')
    expect(chineseNameToEnglish('乙二醇')).toBe('ethane-1,2-diol')
  })

  it('accepts dienols, triamines, enedioic acids and dienedioic acids', () => {
    expect(chineseNameToEnglish('2-溴-3-氯-4,5-二甲基庚-2,4-二烯-1-醇')).toBe(
      '2-bromo-3-chloro-4,5-dimethylhepta-2,4-dien-1-ol',
    )
    expect(formula('2-溴-3-氯-4,5-二甲基庚-2,4-二烯-1-醇')).toBe(
      formula('2-bromo-3-chloro-4,5-dimethylhepta-2,4-dien-1-ol'),
    )
    expect(chineseNameToEnglish('庚-2,4-二烯-1-醇')).toBe('hepta-2,4-dien-1-ol')
    expect(formula('庚-2,4-二烯-1-醇')).toBe(formula('hepta-2,4-dien-1-ol'))
    expect(formula('丁-1,3-二烯-1-醇')).toBe(formula('buta-1,3-dien-1-ol'))
    expect(formula('丁-1,3-二烯-2-醇')).toBe(formula('buta-1,3-dien-2-ol'))
    expect(chineseNameToEnglish('丙-1,2,3-三胺')).toBe('propane-1,2,3-triamine')
    expect(formula('丙-1,2,3-三胺')).toBe(formula('propane-1,2,3-triamine'))
    expect(formula('丁-1,2,4-三胺')).toBe(formula('butane-1,2,4-triamine'))
    expect(chineseNameToEnglish('丁-2-烯二酸')).toBe('but-2-enedioic acid')
    expect(formula('丁-2-烯二酸')).toBe(formula('but-2-enedioic acid'))
    expect(formula('戊-2-烯二酸')).toBe(formula('pent-2-enedioic acid'))
    expect(formula('己-3-烯二酸')).toBe(formula('hex-3-enedioic acid'))
    expect(chineseNameToEnglish('己-2,4-二烯二酸')).toBe('hexa-2,4-dienedioic acid')
    expect(formula('己-2,4-二烯二酸')).toBe(formula('hexa-2,4-dienedioic acid'))
    expect(formula('戊-2,3-二烯二酸')).toBe(formula('penta-2,3-dienedioic acid'))
    expect(formula('辛-3,5-二烯二酸')).toBe(formula('octa-3,5-dienedioic acid'))
  })

  it('rejects locant-count mismatches for dienols, triamines, enedioic and dienedioic acids', () => {
    const invalid = [
      '庚-2-二烯-1-醇',
      '庚-2,4,6-二烯-1-醇',
      '丁-1,3-二烯-1,2-醇',
      '丙-1,2-三胺',
      '丙-1,2,3,4-三胺',
      '丁-1,2-三胺',
      '己-2-二烯二酸',
      '己-2,4,6-二烯二酸',
      '丁-2,3-烯二酸',
      '戊-2,3-烯二酸',
    ]
    for (const name of invalid) {
      expect(() => fromIupacName(name), name).toThrow(NameError)
    }
    expect(() => fromIupacName('庚-2-二烯-1-醇')).toThrow(/二烯/)
    expect(() => fromIupacName('丙-1,2-三胺')).toThrow(/三胺/)
    expect(() => fromIupacName('己-2-二烯二酸')).toThrow(/二烯/)
    expect(() => fromIupacName('丁-2,3-烯二酸')).toThrow(/烯/)
  })

  it('keeps unlocated or multiple-ol variants from being misread as the new parents', () => {
    expect(() => fromIupacName('丁烯二酸')).toThrow(NameError)
    expect(() => fromIupacName('butenedioic acid')).toThrow(NameError)
    expect(() => fromIupacName('庚-2,4-二烯醇')).toThrow(NameError)
    expect(() => fromIupacName('庚-2,4-二烯-1,2-二醇')).toThrow(NameError)
    expect(() => fromIupacName('戊-1,4-二烯-2,3-二醇')).toThrow(NameError)
    expect(() => fromIupacName('戊-1,3-二烯二酸')).toThrow(NameError)
    expect(formula('penta-1,4-diene-2,3-diol')).toBe('C5H8O2')
  })
})
