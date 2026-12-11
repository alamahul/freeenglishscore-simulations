import esQuestionsRaw from '../data/englishscore_questions.json'
import praktikumRaw from '../data/praktikum_drills.json'
import strategiesRaw from '../data/strategies.json'
import type { ListeningLab, StrategiesDataset, StudyQuestion } from '../types'

export const esQuestions = esQuestionsRaw as StudyQuestion[]
export const praktikumReadingDrills = praktikumRaw.reading as StudyQuestion[]
export const praktikumListeningLabs = praktikumRaw.listeningLabs as ListeningLab[]
export const allStudyQuestions: StudyQuestion[] = [...esQuestions, ...praktikumReadingDrills]
export const strategiesData = strategiesRaw as StrategiesDataset
