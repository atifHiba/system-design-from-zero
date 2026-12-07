import { useNavigate } from 'react-router'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import CourseMap from '../components/diagram/CourseMap'

export default function CourseMapScene({ lang }: { lang: Lang }) {
  const navigate = useNavigate()
  return (
    <Playground
      lang={lang}
      readout="LIVE"
      caption={t({ fr: 'Clique sur un bloc pour ouvrir la leçon qui l’explique.', en: 'Click a block to open the lesson that explains it.' }, lang)}
    >
      <CourseMap onOpen={(slug) => navigate(`/${lang}/learn/${slug}`)} />
    </Playground>
  )
}
