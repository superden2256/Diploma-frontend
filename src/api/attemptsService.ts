import { axiosInstance } from './axiosInstance'
import type {
  Attempt,
  AttemptActivityRequest,
  AttemptQuestionsResponse,
  SubmitAnswerRequest,
  SubmitAttemptResult,
} from './types'

export type AnswersMap = Record<string, string>

export type { Attempt, SubmitAttemptResult }

export async function createAttempt(testId: string): Promise<Attempt> {
  const res = await axiosInstance.post<Attempt>(`/exams/attempts?testId=${encodeURIComponent(testId)}`)
  return { id: res.data.id }
}

export async function getAttemptQuestions(attemptId: string): Promise<AttemptQuestionsResponse> {
  const res = await axiosInstance.get<AttemptQuestionsResponse>(
    `/exams/attempts/${encodeURIComponent(attemptId)}/questions`,
  )
  return res.data
}

export async function submitAnswer(attemptId: string, data: SubmitAnswerRequest): Promise<void> {
  await axiosInstance.post(`/exams/attempts/${encodeURIComponent(attemptId)}/answers`, data)
}

export async function submitAttempt(attemptId: string): Promise<SubmitAttemptResult> {
  const res = await axiosInstance.post<SubmitAttemptResult>(
    `/exams/attempts/${encodeURIComponent(attemptId)}/submit`,
  )
  return res.data
}

export async function logAttemptActivity(attemptId: string, data: AttemptActivityRequest): Promise<void> {
  await axiosInstance.post(`/exams/attempts/${encodeURIComponent(attemptId)}/activity`, data)
}
