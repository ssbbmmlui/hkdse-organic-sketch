import { FormEvent, useMemo, useState } from 'react'
import {
  fromIupacName,
  namesEquivalent,
  nextQuestion,
  renderSkeletalSvg,
  renderStructuralSvg,
  type Difficulty,
  type PracticeQuestion,
} from './chemistry'
import { prettyFormula } from './format'
import { DIFFICULTY_LABEL, SERIES_LABEL, UI, type Lang } from './i18n'

const LEVELS: Difficulty[] = ['easy', 'medium', 'difficult']

export default function Practice({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [question, setQuestion] = useState<PracticeQuestion>(() => nextQuestion('easy'))
  const [answer, setAnswer] = useState('')
  const [pickedSeries, setPickedSeries] = useState<string>('')
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)
  const [score, setScore] = useState({ right: 0, asked: 0 })
  const [showNumbers, setShowNumbers] = useState(false)

  const mol = useMemo(() => fromIupacName(question.item.name), [question])
  const drawing = useMemo(
    () =>
      question.view === 'skeletal'
        ? renderSkeletalSvg(mol, question.fromRight)
        : renderStructuralSvg(mol, showNumbers, question.fromRight),
    [mol, question.view, question.fromRight, showNumbers],
  )

  const startQuestion = (level: Difficulty, previousName?: string) => {
    setDifficulty(level)
    setQuestion(nextQuestion(level, previousName))
    setAnswer('')
    setPickedSeries('')
    setChecked(false)
    setCorrect(false)
  }

  const onCheck = (e: FormEvent) => {
    e.preventDefault()
    if (checked) return
    const ok =
      question.kind === 'name'
        ? namesEquivalent(answer, question.item.name)
        : pickedSeries === mol.parsed.series
    setCorrect(ok)
    setChecked(true)
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), asked: s.asked + 1 }))
  }

  const onNext = () => startQuestion(difficulty, question.item.name)

  return (
    <section className="practice">
      <p className="practice-intro">{t.practiceIntro}</p>

      <div className="practice-toolbar">
        <div className="level-row" role="group" aria-label={t.difficulty}>
          {LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`level-btn ${difficulty === level ? 'active' : ''}`}
              onClick={() => startQuestion(level)}
            >
              {DIFFICULTY_LABEL[lang][level].label}
            </button>
          ))}
        </div>
        <p className="score" aria-live="polite">
          {t.score} {score.right}/{score.asked}
        </p>
      </div>
      <p className="level-blurb">{DIFFICULTY_LABEL[lang][difficulty].blurb}</p>

      <article className="card practice-card">
        <header className="card-head">
          <h2>{question.view === 'skeletal' ? t.skeletalFormula : t.structuralFormula}</h2>
        </header>
        <div className="canvas" dangerouslySetInnerHTML={{ __html: drawing }} />
        {question.view === 'structural' ? (
          <label className="toggle">
            <input
              type="checkbox"
              checked={showNumbers}
              onChange={(e) => setShowNumbers(e.target.checked)}
            />
            {t.showCarbonNumbers}
          </label>
        ) : null}
      </article>

      <form className="practice-answer" onSubmit={onCheck}>
        {question.kind === 'name' ? (
          <>
            <label htmlFor="practice-name">{t.iupacName}</label>
            <div className="row">
              <input
                id="practice-name"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={t.placeholder}
                autoComplete="off"
                spellCheck={false}
                disabled={checked}
              />
              <button type="submit" disabled={checked || !answer.trim()}>
                {t.check}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="search-label">{t.homologousSeries}</p>
            <div className="series-choices">
              {question.seriesOptions.map((series) => (
                <label key={series} className={`choice ${pickedSeries === series ? 'on' : ''}`}>
                  <input
                    type="radio"
                    name="series"
                    value={series}
                    checked={pickedSeries === series}
                    disabled={checked}
                    onChange={() => setPickedSeries(series)}
                  />
                  {SERIES_LABEL[lang][series]}
                </label>
              ))}
            </div>
            <button type="submit" disabled={checked || !pickedSeries}>
              {t.check}
            </button>
          </>
        )}
      </form>

      {checked ? (
        <div className={`practice-feedback ${correct ? 'ok' : 'bad'}`} role="status">
          <strong>{correct ? t.correct : t.notQuite}</strong>
          <p>
            {t.preferredName} <b>{question.item.name}</b>
            {question.kind === 'series' ? (
              <>
                {' '}
                · {t.seriesLabel} <b>{SERIES_LABEL[lang][mol.parsed.series]}</b>
              </>
            ) : null}
          </p>
          <dl className="facts">
            <div>
              <dt>{t.molecularFormula}</dt>
              <dd>{prettyFormula(mol.formula)}</dd>
            </div>
            <div>
              <dt>{t.condensedFormula}</dt>
              <dd className="condensed">{prettyFormula(mol.condensed)}</dd>
            </div>
          </dl>
          <div className="cards reveal-cards">
            <article className="card">
              <h2>{t.structuralFormula}</h2>
              <div
                className="canvas"
                dangerouslySetInnerHTML={{
                  __html: renderStructuralSvg(mol, showNumbers, question.fromRight),
                }}
              />
            </article>
            <article className="card">
              <h2>{t.skeletalFormula}</h2>
              <div
                className="canvas"
                dangerouslySetInnerHTML={{ __html: renderSkeletalSvg(mol, question.fromRight) }}
              />
            </article>
          </div>
        </div>
      ) : null}

      <div className="practice-actions">
        <button type="button" className="next-btn" onClick={onNext}>
          {t.nextQuestion}
        </button>
      </div>
    </section>
  )
}
