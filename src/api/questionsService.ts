import { axiosInstance } from './axiosInstance'
import type { CmsQuestionResponse, UpsertQuestionRequest } from './types'

export interface GetQuestionsParams {
  tags?: string[]
  difficulty?: number
}

export async function getQuestions(params: GetQuestionsParams = {}): Promise<CmsQuestionResponse[]> {
  const res = await axiosInstance.get<CmsQuestionResponse[]>('/cms/questions', {
    params: {
      ...(params.tags && params.tags.length > 0 ? { tags: params.tags } : {}),
      ...(typeof params.difficulty === 'number' ? { difficulty: params.difficulty } : {}),
    },
    paramsSerializer: {
      indexes: null,
    },
  })
  return res.data
}

export async function getQuestionById(id: string): Promise<CmsQuestionResponse> {
  const res = await axiosInstance.get<CmsQuestionResponse>(`/cms/questions/${encodeURIComponent(id)}`)
  return res.data
}

export async function createQuestion(data: UpsertQuestionRequest): Promise<CmsQuestionResponse> {
  const res = await axiosInstance.post<CmsQuestionResponse>('/cms/questions', data)
  return res.data
}

export async function updateQuestion(id: string, data: UpsertQuestionRequest): Promise<CmsQuestionResponse> {
  const res = await axiosInstance.put<CmsQuestionResponse>(`/cms/questions/${encodeURIComponent(id)}`, data)
  return res.data
}

export async function deleteQuestion(id: string): Promise<void> {
  await axiosInstance.delete(`/cms/questions/${encodeURIComponent(id)}`)
}
