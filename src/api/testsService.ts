import { axiosInstance } from './axiosInstance'
import type { PageResponse, TestResponse, UpsertTestRequest } from './types'

export type { PageResponse, TestResponse, UpsertTestRequest }

export interface GetTestsParams {
  page?: number
  size?: number
  sortBy?: string
  direction?: 'ASC' | 'DESC'
}

export async function getTests(params: GetTestsParams = {}): Promise<PageResponse<TestResponse>> {
  const { page = 0, size = 10, sortBy = 'id', direction = 'DESC' } = params
  const res = await axiosInstance.get<PageResponse<TestResponse>>('/cms/tests', {
    params: { page, size, sortBy, direction },
  })
  return res.data
}

export async function getTestDetails(testId: string): Promise<TestResponse> {
  const res = await axiosInstance.get<TestResponse>(`/cms/tests/${encodeURIComponent(testId)}`)
  return res.data
}

export async function createTest(data: UpsertTestRequest): Promise<TestResponse> {
  const res = await axiosInstance.post<TestResponse>('/cms/tests', data)
  return res.data
}

export async function updateTest(testId: string, data: UpsertTestRequest): Promise<TestResponse> {
  const res = await axiosInstance.put<TestResponse>(`/cms/tests/${encodeURIComponent(testId)}`, data)
  return res.data
}

export async function deleteTest(testId: string): Promise<void> {
  await axiosInstance.delete(`/cms/tests/${encodeURIComponent(testId)}`)
}
