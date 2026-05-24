import { axiosInstance } from './axiosInstance'

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | string

export interface TestSummary {
  id: string
  title: string
  category: string
  difficulty: Difficulty
}

export interface TestOption {
  id: string
  text: string
}

export interface TestQuestion {
  id: string
  text: string
  options: TestOption[]
}

export interface TestDetails extends TestSummary {
  questions: TestQuestion[]
}

export interface PageResponse<T> {
  content: T[]
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
  first?: boolean
  last?: boolean
  numberOfElements?: number
  empty?: boolean
}

export async function getTests(page: number, size: number): Promise<PageResponse<TestSummary>> {
  const res = await axiosInstance.get<PageResponse<TestSummary>>('/cms/tests', {
    params: { page, size },
  })
  return res.data
}

export async function getTestDetails(testId: string): Promise<TestDetails> {
  const res = await axiosInstance.get<TestDetails>(`/cms/tests/${encodeURIComponent(testId)}`)
  return res.data
}
