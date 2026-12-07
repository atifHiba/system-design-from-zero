import { useParams } from 'react-router'

// One text = one object with its two languages. No i18n library needed.
export type Lang = 'fr' | 'en'
export type L = { fr: string; en: string }

export const LANGS: Lang[] = ['fr', 'en']

export function isLang(value: string | undefined): value is Lang {
  return value === 'fr' || value === 'en'
}

/** Pick the text for the current language. */
export function t(text: L, lang: Lang): string {
  return text[lang]
}

/** Read the language from the URL (/fr/... or /en/...). */
export function useLang(): Lang {
  const { lang } = useParams()
  return isLang(lang) ? lang : 'fr'
}

/** Language for the very first visit, from the browser settings. */
export function browserLang(): Lang {
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

/** Small UI words used across the site. */
export const UI = {
  brand1: { fr: 'System Design', en: 'System Design' },
  brand2: { fr: 'De zéro', en: 'From zero' },
  navCourse: { fr: 'Programme', en: 'Curriculum' },
  navGlossary: { fr: 'Glossaire', en: 'Glossary' },
  heroTitle1: { fr: 'System design', en: 'System design' },
  heroTitle2: { fr: 'de zéro', en: 'from zero' },
  heroText: {
    fr: 'Un cours complet et interactif pour apprendre à concevoir des systèmes qui tiennent la charge : serveurs, bases de données, caches, APIs et sécurité. Chaque concept est expliqué pas à pas et animé.',
    en: 'A complete, interactive course to learn how to design systems that hold the load: servers, databases, caches, APIs and security. Every concept is explained step by step and animated.',
  },
  continue: { fr: 'Continuer', en: 'Continue' },
  start: { fr: 'Commencer le cours', en: 'Start the course' },
  seeProgram: { fr: 'Voir le programme', en: 'See the curriculum' },
  author: { fr: 'Un cours de Wahiba Atif · Software Engineer', en: 'A course by Wahiba Atif · Software Engineer' },
  progress: { fr: 'Ta progression', en: 'Your progress' },
  lessonsDone: { fr: 'leçons terminées', en: 'lessons completed' },
  available: { fr: 'leçons disponibles', en: 'lessons available' },
  minutesOfCourse: { fr: 'minutes de cours', en: 'minutes of content' },
  termsCount: { fr: 'mots-clés', en: 'key terms' },
  termOfDay: { fr: 'Mot-clé du jour', en: 'Term of the day' },
  mapLabel: { fr: 'Le système que tu vas construire', en: 'The system you will build' },
  mapText: {
    fr: 'Chaque bloc est une leçon : clique dessus pour l’ouvrir. Les carrés bleus sont des requêtes en direct.',
    en: 'Every block is a lesson: click it to open it. The blue squares are live requests.',
  },
  program: { fr: 'Le programme', en: 'The curriculum' },
  lessons: { fr: 'Leçons', en: 'Lessons' },
  lesson: { fr: 'Leçon', en: 'Lesson' },
  of: { fr: 'sur', en: 'of' },
  soon: { fr: 'Bientôt', en: 'Soon' },
  soonTitle: { fr: 'Leçon en préparation', en: 'Lesson in preparation' },
  soonText: {
    fr: 'Cette leçon est en cours d’écriture. Les leçons disponibles sont marquées dans le menu de gauche.',
    en: 'This lesson is being written. Available lessons are marked in the left menu.',
  },
  onThisPage: { fr: 'Sur cette page', en: 'On this page' },
  checkpoints: { fr: 'checkpoints', en: 'checkpoints' },
  quizPassed: { fr: 'quiz réussi', en: 'quiz passed' },
  quizNotPassed: { fr: 'quiz pas encore réussi', en: 'quiz not yet passed' },
  playground: { fr: 'Playground', en: 'Playground' },
  showChecklist: { fr: 'Afficher la checklist', en: 'Show checklist' },
  hideChecklist: { fr: 'Masquer la checklist', en: 'Hide checklist' },
  checklistHelp: { fr: 'Coche chaque objectif quand tu sais l’expliquer à voix haute.', en: 'Tick each objective when you can explain it out loud.' },
  type: { fr: 'Type', en: 'Type' },
  typeLearn: { fr: 'Apprendre', en: 'Learn' },
  prereq: { fr: 'Prérequis', en: 'Prerequisites' },
  time: { fr: 'Durée', en: 'Time' },
  objectives: { fr: 'Objectifs de la leçon', en: 'Learning objectives' },
  quiz: { fr: 'Quiz', en: 'Quiz' },
  quizIntro: { fr: 'Trois questions pour vérifier que tout est clair.', en: 'Three questions to check that everything is clear.' },
  correct: { fr: 'Correct', en: 'Correct' },
  wrong: { fr: 'Pas tout à fait', en: 'Not quite' },
  score: { fr: 'Score', en: 'Score' },
  retry: { fr: 'Recommencer', en: 'Try again' },
  keyTerms: { fr: 'Mots-clés', en: 'Key terms' },
  done: { fr: 'Leçon terminée', en: 'Lesson completed' },
  prev: { fr: 'Précédent', en: 'Previous' },
  next: { fr: 'Suivant', en: 'Next' },
  result: { fr: 'Résultat', en: 'Result' },
  play: { fr: 'Lancer', en: 'Run' },
  replay: { fr: 'Relancer', en: 'Run again' },
  minutes: { fr: 'min', en: 'min' },
  lessonsMenu: { fr: 'Leçons', en: 'Lessons' },
  search: { fr: 'Rechercher un mot-clé…', en: 'Search a term…' },
  glossaryText: { fr: 'Tous les mots techniques du cours, expliqués simplement.', en: 'Every technical word of the course, explained simply.' },
  seeLesson: { fr: 'Voir la leçon', en: 'See the lesson' },
  rights: { fr: 'Conçu et écrit par Wahiba Atif', en: 'Designed and written by Wahiba Atif' },
  badge: { fr: 'Cours interactif · 22 leçons · FR / EN', en: 'Interactive course · 22 lessons · FR / EN' },
  mosaicLabel: { fr: 'Ta mosaïque', en: 'Your mosaic' },
  mosaicText: {
    fr: 'Chaque carreau est une leçon. Termine-la (checkpoints + quiz) et son carreau se colore.',
    en: 'Every tile is a lesson. Finish it (checkpoints + quiz) and its tile lights up.',
  },
  tilesPlaced: { fr: 'carreaux posés', en: 'tiles placed' },
  nextLesson: { fr: 'Prochaine leçon', en: 'Next lesson' },
  phasesProgress: { fr: 'Progression par phase', en: 'Progress by phase' },
} satisfies Record<string, L>
