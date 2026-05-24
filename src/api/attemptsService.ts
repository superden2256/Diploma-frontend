import { axiosInstance } from './axiosInstance'

export interface CreateAttemptRequest {
  testId: string
}

export interface Attempt {
  id: string
  testId: string
}

export type AnswersMap = Record<string, string>

export interface SubmitAttemptRequest {
  answers: AnswersMap
}

export interface SubmitAttemptResult {
  percentage?: number
  scorePercentage?: number
  score?: number
  correct?: number
  total?: number
}

export async function createAttempt(testId: string): Promise<Attempt> {
  const res = await axiosInstance.post<Attempt>('/exams/attempts?testId=' + testId, { testId } satisfies CreateAttemptRequest)
  return res.data
}

export async function submitAttempt(attemptId: string, answers: AnswersMap): Promise<SubmitAttemptResult> {
  const res = await axiosInstance.post<SubmitAttemptResult>(
    `/exams/attempts/${encodeURIComponent(attemptId)}/submit`,
    { answers } satisfies SubmitAttemptRequest,
  )
  return res.data
}
