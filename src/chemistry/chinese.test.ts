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
})
