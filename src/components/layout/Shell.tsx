import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink, Navigate, Outlet, useLocation, useParams } from 'react-router'
import { isLang, LANGS, t, UI, useLang } from '../../i18n'
import ProgressBar from '../ui/ProgressBar'
import PixelAvatar from '../ui/PixelAvatar'
import { ZelligeBand, ZelligeStar } from '../ui/Zellige'

/** The frame of every page: top bar, animated page transitions, footer. */
export default function Shell() {
  const { lang: raw } = useParams()
  const lang = useLang()
  const location = useLocation()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 })
  }, [location.pathname, location.hash])

  if (!isLang(raw)) return <Navigate to="/" replace />
  const otherPath = (l: string) => location.pathname.replace(/^\/(fr|en)/, `/${l}`)
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `label relative px-1 py-2 no-underline ${isActive ? 'text-blue after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-yellow' : 'text-ink hover:text-blue'}`

  return (
    <div className="min-h-screen">
      <ProgressBar />
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-3">
          <Link to={`/${lang}`} className="group flex items-center gap-2.5 whitespace-nowrap font-display text-[1.25rem] font-bold leading-none tracking-tight text-ink no-underline">
            <span className="transition-transform duration-700 group-hover:rotate-[135deg]">
              <ZelligeStar size={30} color="#5b4bdb" filled spin />
            </span>
            {t(UI.brand1, lang)}
            <span className="hidden rounded-full bg-yellow px-2.5 py-1 font-mono sm:inline text-[0.68rem] font-semibold uppercase tracking-wider text-ink">{t(UI.brand2, lang)}</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to={`/${lang}`} end className={navClass}>
              {t(UI.navCourse, lang)}
            </NavLink>
            <NavLink to={`/${lang}/glossary`} className={navClass}>
              {t(UI.navGlossary, lang)}
            </NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-full border border-line bg-white" aria-label="Language">
              {LANGS.map((l) => (
                <Link key={l} to={otherPath(l)} className={`label px-3 py-2 no-underline ${l === lang ? 'bg-blue text-white' : 'text-ink hover:bg-blue-soft'}`}>
                  {l}
                </Link>
              ))}
            </div>
            <a href="https://github.com/atifHiba" target="_blank" rel="noreferrer" className="hidden rounded-full border border-line bg-white p-1 transition-transform hover:-rotate-6 sm:block" aria-label="GitHub Wahiba Atif">
              <PixelAvatar size={30} framed={false} />
            </a>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>

      <footer className="mt-24 bg-white/70">
        <ZelligeBand count={90} />
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-4 border-t border-line px-5 py-8">
          <PixelAvatar size={48} />
          <p className="label m-0 text-ink">
            {t(UI.rights, lang)} ·{' '}
            <a href="https://github.com/atifHiba" target="_blank" rel="noreferrer" className="text-blue">
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
