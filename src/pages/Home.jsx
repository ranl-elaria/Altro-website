import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import DayScene from '../components/DayScene'
import LangSwitcher from '../components/LangSwitcher'
import { useContactModal } from '../context/ContactModalContext'
import { useLanguage, useT } from '../i18n/LanguageContext'
import { CLIENTS } from '../lib/clients'
import '../home.css'

const WHATSAPP = 'https://wa.me/972546894192'

const WORK = [
  ['Zionist Investor', 'cases.zionist.2'],
  ["Becky's Kitchen", 'cases.becky.1'],
  ['Quatro', 'cases.quatro.2'],
  ['Pocket Garden', 'cases.pocket.1'],
  ['Ximus', 'cases.ximus.1'],
  ['Cliptov', 'cases.cliptov.1'],
].map(([name, line]) => ({ ...CLIENTS.find((c) => c.name === name), line }))

const QUOTES = [
  {
    name: 'Pocket Garden',
    quote: 'The team was highly professional and knew how to identify what we needed before we even knew ourselves. When our requirements shifted, they responded immediately and shipped changes at lightning speed. Very satisfied — highly recommend.',
  },
  {
    name: 'QRfeedback',
    quote: 'I recommend the Altro team wholeheartedly. Throughout the entire development process they were available, professional, and patient — always helping us find solutions to every challenge. The service was top-tier, the personal attention was clear, and it was obvious we had someone we could rely on. Thank you for all the help — highly recommended.',
  },
  {
    name: 'Cliptov',
    quote: 'I highly recommend the Altro team. They were instrumental in the programming of my app, delivering high-quality, efficient work and excellent problem-solving throughout the process.',
  },
  {
    name: 'Ximus',
    quote: 'Excellent experience working with the Altro team. Professional, responsive, and solution-oriented. They delivered high-quality work on our app and were a pleasure to work with.',
  },
]

const STORY = ['morning', 'noon', 'evening', 'night']
const NAV = [['navbar.services', '#services'], ['navbar.work', '#work'], ['navbar.process', '#process'], ['navbar.faq', '#faq']]

function Mark() {
  return (
    <svg viewBox="0 0 50 50" width="34" height="34" aria-hidden="true">
      <circle cx="11" cy="14" r="8" />
      <rect x="24" y="4" width="15" height="42" rx="7.5" transform="rotate(30 31.5 25)" />
    </svg>
  )
}

function Header({ pageRef }) {
  const t = useT()
  const { openModal } = useContactModal()
  const ref = useRef(null)
  const menuButton = useRef(null)
  const [open, setOpen] = useState(false)

  // Hide on the way down, return on the way up. The colour follows what is behind the header.
  useEffect(() => {
    const head = ref.current
    const solid = pageRef.current.querySelector('.day-solid')
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const r = solid.getBoundingClientRect()
      head.classList.toggle('is-solid', r.top <= 40 && r.bottom > 40)
      if (Math.abs(y - last) < 5) return
      head.classList.toggle('is-up', y > last && y > 80)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pageRef])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header ref={ref} className={`day-head${open ? ' is-open' : ''}`}>
      <a className="day-brand" href="#main" aria-label="altro"><Mark />altro</a>
      <nav id="day-nav" className="day-nav" aria-label={t('day.nav')}>
        {NAV.map(([key, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{t(key)}</a>)}
      </nav>
      <div className="day-head__end">
        <LangSwitcher />
        <button type="button" className="day-btn day-btn--small" onClick={openModal}>{t('navbar.cta')}</button>
        <button
          ref={menuButton}
          type="button"
          className="day-menu"
          aria-expanded={open}
          aria-controls="day-nav"
          aria-label={t(open ? 'navbar.ariaClose' : 'navbar.ariaOpen')}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} />
          </svg>
        </button>
      </div>
    </header>
  )
}

function Actions() {
  const t = useT()
  const { openModal } = useContactModal()
  return (
    <div className="day-actions">
      <button type="button" className="day-btn" onClick={openModal}>{t('navbar.cta')}</button>
      <a className="day-link" href={WHATSAPP} target="_blank" rel="noopener noreferrer">{t('hero.wa')}</a>
    </div>
  )
}

export default function Home() {
  const t = useT()
  const { lang } = useLanguage()
  const pageRef = useRef(null)
  const prefix = lang === 'he' ? '/he' : ''

  useEffect(() => {
    document.documentElement.classList.add('day-home')
    return () => document.documentElement.classList.remove('day-home')
  }, [])

  return (
    <div ref={pageRef} className="day">
      <a className="day-skip" href="#main">{t('navbar.skipToMain')}</a>
      <DayScene pageRef={pageRef} rtl={lang === 'he'} />
      <Header pageRef={pageRef} />

      <main id="main" tabIndex={-1}>
        <section className="day-leg day-hero" data-stop>
          <img className="day-poster" src="/day-poster.webp" alt="" width="1200" height="960" fetchpriority="high" />
          <div>
            <h1>{t('day.hero.title')}</h1>
            <p>{t('day.hero.text')}</p>
            <Actions />
          </div>
        </section>
        {STORY.map((id) => (
          <section key={id} className={`day-leg day-leg--${id}`} data-stop>
            <div>
              <h2>{t(`day.${id}.title`)}</h2>
              <p>{t(`day.${id}.text`)}</p>
            </div>
          </section>
        ))}

        <div className="day-solid">
          <section id="services" className="day-services">
            <h2>{t('day.services.title')}</h2>
            {['01', '02', '03'].map((n) => (
              <div key={n}>
                <h3>{t(`services.${n}.title`)}</h3>
                <p>{t(`services.${n}.text`)}</p>
              </div>
            ))}
          </section>

          <section id="work" className="day-work">
            <h2>{t('day.work.title')}</h2>
            <ul>
              {WORK.map((c) => (
                <li key={c.name}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer">
                    <img
                      className={c.shot ? undefined : 'is-mark'}
                      src={c.shot || c.mark}
                      alt=""
                      loading="lazy"
                      width={c.shot ? 1440 : 406}
                      height={c.shot ? 900 : 108}
                      style={c.shotPos ? { objectPosition: c.shotPos } : undefined}
                    />
                    <h3 dir="ltr">{c.name}</h3>
                  </a>
                  <p>{t(c.line)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="day-us">
            <img src="/altro-team-interim.webp" alt={t('about.photoAlt')} width="1024" height="768" loading="lazy" />
            <div>
              <h2>{t('day.us.title')}</h2>
              <p>{t('day.us.text')}</p>
            </div>
          </section>

          <section className="day-quotes">
            <h2>{t('reviews.heading')}</h2>
            <div>
              {QUOTES.map((q) => (
                <figure key={q.name} lang="en" dir="ltr">
                  <blockquote>{q.quote}</blockquote>
                  <figcaption>{q.name}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section id="process" className="day-process">
            <h2>{t('day.process.title')}</h2>
            <ol>
              {['01', '02', '03', '04'].map((n) => (
                <li key={n}>
                  <h3>{t(`process.${n}.title`)}</h3>
                  <span>{t(`process.${n}.duration`)}</span>
                  <p>{t(`process.${n}.text`)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="faq" className="day-faq">
            <h2>{t('faq.heading')}</h2>
            <div>
              {['01', '02', '03', '04', '05'].map((n) => (
                <details key={n}>
                  <summary>{t(`faq.${n}.q`)}</summary>
                  <p>{t(`faq.${n}.a`)}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <section id="contact" className="day-leg day-fin" data-stop>
          <div>
            <h2>{t('day.fin.title')}</h2>
            <p>{t('day.fin.text')}</p>
            <Actions />
          </div>
        </section>
      </main>

      <footer className="day-foot">
        <span>{t('footer.copy')}</span>
        <span>{t('day.example')}</span>
        <nav aria-label={t('footer.legalHead')}>
          <Link to={`${prefix}/privacy`}>{t('footer.privacy')}</Link>
          <Link to={`${prefix}/terms`}>{t('footer.terms')}</Link>
        </nav>
      </footer>
    </div>
  )
}
