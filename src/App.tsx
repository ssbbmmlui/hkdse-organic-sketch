import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  NameError,
  SERIES_GUIDE,
  SERIES_META,
  fromIupacName,
  renderSkeletalSvg,
  renderStructuralSvg,
} from './chemistry'
import { exportSvgMarkupAsPng } from './exportPng'
import { prettyFormula } from './format'
import { GUIDE_LABEL, SERIES_LABEL, UI, type Lang } from './i18n'
import Practice from './Practice'

type Mode = 'draw' | 'practice'

function modeFromHash(): Mode {
  return window.location.hash === '#practice' ? 'practice' : 'draw'
}

export default function App() {
  const [mode, setMode] = useState<Mode>(modeFromHash)
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [showNumbers, setShowNumbers] = useState(false)
  const [fromRight, setFromRight] = useState(false)
  const [lang, setLang] = useState<Lang>('en')
  const t = UI[lang]

  useEffect(() => {
    const onHash = () => setMode(modeFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-HK' : 'en'
  }, [lang])

  const go = (next: Mode) => {
    setMode(next)
    window.location.hash = next === 'practice' ? 'practice' : ''
  }

  const result = useMemo(() => {
    if (!submitted.trim()) return { ok: 'idle' as const }
    try {
      const mol = fromIupacName(submitted)
      return {
        ok: true as const,
        mol,
        structural: renderStructuralSvg(mol, showNumbers, fromRight),
        skeletal: renderSkeletalSvg(mol, fromRight),
      }
    } catch (err) {
      const message =
        err instanceof NameError
          ? lang === 'zh'
            ? err.zh
            : err.message
          : err instanceof Error
            ? err.message
            : String(err)
      return { ok: false as const, message }
    }
  }, [submitted, showNumbers, fromRight, lang])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(query.trim())
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-top">
          <p className="eyebrow">{t.eyebrow}</p>
          <button
            type="button"
            className="lang-btn"
            onClick={() => setLang((current) => (current === 'en' ? 'zh' : 'en'))}
            aria-label={lang === 'en' ? UI.en.languageButton : UI.zh.languageButton}
          >
            {lang === 'en' ? '中文' : 'English'}
          </button>
        </div>
        <h1>{t.title}</h1>
        <p className="lede">{mode === 'practice' ? t.practiceLede : t.drawLede}</p>
        <nav className="mode-nav" aria-label={t.modeNav}>
          <button type="button" className={mode === 'draw' ? 'active' : ''} onClick={() => go('draw')}>
            {t.draw}
          </button>
          <button
            type="button"
            className={mode === 'practice' ? 'active' : ''}
            onClick={() => go('practice')}
          >
            {t.practice}
          </button>
        </nav>
      </header>

      {mode === 'practice' ? <Practice lang={lang} /> : null}

      {mode === 'draw' ? (
      <>
      <form className="search" onSubmit={onSubmit}>
        <label htmlFor="iupac">{t.iupacName}</label>
        <div className="row">
          <input
            id="iupac"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit">{t.draw}</button>
        </div>
      </form>

      {result.ok === true ? (
        <section className="result">
          <div className="meta">
            <div>
              <p className="name">{result.mol.parsed.inputName}</p>
              <p className="series">
                {SERIES_LABEL[lang][result.mol.parsed.series]}
                <span className="general">{SERIES_META[result.mol.parsed.series].general}</span>
              </p>
            </div>
            <dl className="facts">
              <div>
                <dt>{t.molecularFormula}</dt>
                <dd>{prettyFormula(result.mol.formula)}</dd>
              </div>
              <div>
                <dt>{t.condensedFormula}</dt>
                <dd className="condensed">{prettyFormula(result.mol.condensed)}</dd>
              </div>
            </dl>
          </div>

          <div className="toggles">
            <label className="toggle">
              <input
                type="checkbox"
                checked={showNumbers}
                onChange={(e) => setShowNumbers(e.target.checked)}
              />
              {t.showCarbonNumbersStructural}
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={fromRight}
                onChange={(e) => setFromRight(e.target.checked)}
              />
              {t.mirrorChain}
            </label>
          </div>

          <div className="cards">
            <article className="card">
              <header className="card-head">
                <h2>{t.structuralFormula}</h2>
                <button
                  type="button"
                  className="export-btn"
                  onClick={() =>
                    exportSvgMarkupAsPng(result.structural, result.mol.parsed.inputName, 'structural')
                  }
                >
                  {t.exportPng}
                </button>
              </header>
              <div
                className="canvas"
                dangerouslySetInnerHTML={{ __html: result.structural }}
              />
            </article>
            <article className="card">
              <header className="card-head">
                <h2>{t.skeletalFormula}</h2>
                <button
                  type="button"
                  className="export-btn"
                  onClick={() =>
                    exportSvgMarkupAsPng(result.skeletal, result.mol.parsed.inputName, 'skeletal')
                  }
                >
                  {t.exportPng}
                </button>
              </header>
              <div
                className="canvas"
                dangerouslySetInnerHTML={{ __html: result.skeletal }}
              />
            </article>
          </div>
        </section>
      ) : result.ok === false ? (
        <div className="error" role="alert">
          <strong>{t.couldNotDraw}</strong>
          <p>{result.message}</p>
        </div>
      ) : null}
      </>
      ) : null}

      {mode === 'draw' ? (
      <aside className="guide">
        <h2>{t.syllabus}</h2>
        <p>{t.syllabusBody}</p>
        <ul>
          {SERIES_GUIDE.map((item) => (
            <li key={item.en}>
              <b>{GUIDE_LABEL[lang][item.en].name}</b>
              <span>{GUIDE_LABEL[lang][item.en].example}</span>
            </li>
          ))}
        </ul>
      </aside>
      ) : null}

      <footer>
        <p>
          {t.footerBeforeOpsin}{' '}
          <a href="https://github.com/dan2097/opsin" target="_blank" rel="noreferrer">
            OPSIN
          </a>{' '}
          {t.footerOpsin}{' '}
          <a href="https://github.com/reymond-group/smilesDrawer" target="_blank" rel="noreferrer">
            SmilesDrawer
          </a>{' '}
          {t.footerSmiles}
        </p>
      </footer>
    </div>
  )
}
