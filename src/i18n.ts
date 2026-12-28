import type { Difficulty } from './chemistry/difficulty'
import type { Series } from './chemistry/types'

export type Lang = 'en' | 'zh'

export const UI = {
  en: {
    eyebrow: 'HKDSE Chemistry',
    title: 'Organic Sketch',
    drawLede:
      'Enter the IUPAC name of an organic compound (parent chain ≤ 8C) to generate its structural formula and skeletal formula.',
    practiceLede:
      'Practice mode draws a random compound from the HKDSE rules. Name it, or identify its homologous series.',
    modeNav: 'Mode',
    draw: 'Draw',
    practice: 'Practice',
    switchToChinese: '中文',
    switchToEnglish: 'English',
    languageButton: 'Switch language to Chinese',
    iupacName: 'IUPAC name',
    placeholder: 'e.g. hex-1-ene or 己-1-烯',
    molecularFormula: 'Molecular formula',
    condensedFormula: 'Condensed formula',
    showCarbonNumbersStructural: 'Show carbon numbers on the structural formula',
    showCarbonNumbers: 'Show carbon numbers',
    mirrorChain: 'Mirror the chain (count carbons from right to left)',
    structuralFormula: 'Structural formula',
    skeletalFormula: 'Skeletal formula',
    exportPng: 'Export PNG',
    couldNotDraw: 'Could not draw this name',
    syllabus: 'Syllabus coverage',
    syllabusBody:
      'Parent chain up to 8 carbons. Accepts post-2013 IUPAC names (hex-1-ene) and older forms such as 1-hexene. Chinese names from the textbook can also be entered.',
    footerBeforeOpsin: 'An offline parser written for HKDSE naming rules. Inspired by Cambridge',
    footerOpsin: '(IUPAC to structure) and Reymond',
    footerSmiles: '(skeletal drawing). This tool does not call external chemistry APIs.',
    practiceIntro:
      'Random HKDSE-scope questions. After you check an answer, the tool shows the preferred name and both formulae.',
    difficulty: 'Difficulty',
    score: 'Score',
    homologousSeries: 'Homologous series',
    check: 'Check',
    correct: 'Correct',
    notQuite: 'Not quite',
    preferredName: 'Preferred name:',
    seriesLabel: 'Series:',
    nextQuestion: 'Next question',
  },
  zh: {
    eyebrow: 'HKDSE 化學',
    title: 'Organic Sketch',
    drawLede: '輸入碳化合物的 IUPAC 名稱（主碳鏈不多於 8 個碳），產生結構式和骨架式。',
    practiceLede: '練習模式會按 HKDSE 規則隨機畫出一個化合物。寫出它的系統名稱，或辨認它所屬的同系列。',
    modeNav: '模式',
    draw: '繪圖',
    practice: '練習',
    switchToChinese: '中文',
    switchToEnglish: 'English',
    languageButton: '切換至英文介面',
    iupacName: 'IUPAC 名稱',
    placeholder: '例如 己-1-烯 或 hex-1-ene',
    molecularFormula: '分子式',
    condensedFormula: '簡明結構式',
    showCarbonNumbersStructural: '在結構式上顯示碳原子編號',
    showCarbonNumbers: '顯示碳原子編號',
    mirrorChain: '左右對調碳鏈（由右至左編號）',
    structuralFormula: '結構式',
    skeletalFormula: '骨架式',
    exportPng: '匯出 PNG',
    couldNotDraw: '未能畫出這個名稱',
    syllabus: '課程範圍',
    syllabusBody:
      '主碳鏈最多 8 個碳。接受 2013 年後的 IUPAC 名稱（己-1-烯），也接受舊式名稱如 1-己烯。亦可輸入課本的中文名稱。',
    footerBeforeOpsin: '按 HKDSE 命名規則編寫的離線解析器。構思參考 Cambridge',
    footerOpsin: '（由 IUPAC 名稱產生結構）及 Reymond',
    footerSmiles: '（骨架式繪圖）。本工具不會呼叫外部化學 API。',
    practiceIntro: '隨機的 HKDSE 範圍題目。核對答案後，工具會顯示系統名稱和兩種結構表示。',
    difficulty: '難度',
    score: '分數',
    homologousSeries: '同系列',
    check: '核對',
    correct: '正確',
    notQuite: '未正確',
    preferredName: '系統名稱：',
    seriesLabel: '同系列：',
    nextQuestion: '下一題',
  },
} as const

export const SERIES_LABEL: Record<Lang, Record<Series, string>> = {
  en: {
    alkane: 'Alkane',
    alkene: 'Alkene',
    haloalkane: 'Haloalkane',
    alcohol: 'Alcohol',
    aldehyde: 'Aldehyde',
    ketone: 'Ketone',
    'carboxylic-acid': 'Carboxylic acid',
    ester: 'Ester',
    amide: 'Unsubstituted amide',
    'primary-amine': 'Primary amine',
  },
  zh: {
    alkane: '烷烴',
    alkene: '烯烴',
    haloalkane: '鹵烷',
    alcohol: '醇',
    aldehyde: '醛',
    ketone: '酮',
    'carboxylic-acid': '羧酸',
    ester: '酯',
    amide: '未經取代的酰胺',
    'primary-amine': '一級胺',
  },
}

export const DIFFICULTY_LABEL: Record<Lang, Record<Difficulty, { label: string; blurb: string }>> = {
  en: {
    easy: {
      label: 'Easy',
      blurb: 'One homologous series, with at most one halogen or one alkyl branch.',
    },
    medium: {
      label: 'Medium',
      blurb: 'One homologous series, with multiple halogens and/or alkyl branches.',
    },
    difficult: {
      label: 'Difficult',
      blurb:
        'More than one functional group (diene, diol/triol, diamine, dioic acid, mixed series) and/or mixing those groups with halogens and alkyl branches.',
    },
  },
  zh: {
    easy: {
      label: '容易',
      blurb: '只有一個同系列，最多一個鹵素取代基或一個烷基支鏈。',
    },
    medium: {
      label: '中等',
      blurb: '只有一個同系列，但有多個鹵素取代基及／或烷基支鏈。',
    },
    difficult: {
      label: '困難',
      blurb: '多於一個官能基（二烯、二醇／三醇、二胺、二酸、混合系列），亦可再帶鹵素取代基與烷基支鏈。',
    },
  },
}

export const GUIDE_LABEL: Record<Lang, Record<string, { name: string; example: string }>> = {
  en: {
    Alkanes: { name: 'Alkanes', example: 'hexane, 2-methylpentane' },
    Alkenes: { name: 'Alkenes', example: 'hex-1-ene, 4-methylhex-2-ene' },
    Haloalkanes: { name: 'Haloalkanes', example: '2-bromobutane, chloromethane' },
    Alcohols: { name: 'Alcohols', example: 'propan-2-ol, but-3-en-1-ol' },
    'Aldehydes & ketones': { name: 'Aldehydes & ketones', example: 'ethanal, pentan-2-one' },
    'Carboxylic acids': { name: 'Carboxylic acids', example: 'ethanoic acid' },
    Esters: { name: 'Esters', example: 'ethyl ethanoate' },
    'Unsubstituted amides': { name: 'Unsubstituted amides', example: 'ethanamide' },
    'Primary amines': { name: 'Primary amines', example: 'propan-1-amine' },
  },
  zh: {
    Alkanes: { name: '烷烴', example: '己烷、2-甲基戊烷' },
    Alkenes: { name: '烯烴', example: '己-1-烯、4-甲基己-2-烯' },
    Haloalkanes: { name: '鹵烷', example: '2-溴丁烷、氯甲烷' },
    Alcohols: { name: '醇', example: '丙-2-醇、丁-3-烯-1-醇' },
    'Aldehydes & ketones': { name: '醛和酮', example: '乙醛、戊-2-酮' },
    'Carboxylic acids': { name: '羧酸', example: '乙酸' },
    Esters: { name: '酯', example: '乙酸乙酯' },
    'Unsubstituted amides': { name: '未經取代的酰胺', example: '乙酰胺' },
    'Primary amines': { name: '一級胺', example: '丙-1-胺' },
  },
}
