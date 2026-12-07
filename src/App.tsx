import { Navigate, Route, Routes } from 'react-router'
import { browserLang } from './i18n'
import Shell from './components/layout/Shell'
import Dashboard from './pages/Dashboard'
import Lesson from './pages/Lesson'
import Glossary from './pages/Glossary'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${browserLang()}`} replace />} />
      <Route path="/:lang" element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="learn/:slug" element={<Lesson />} />
        <Route path="glossary" element={<Glossary />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
