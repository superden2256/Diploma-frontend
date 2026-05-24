import { axiosInstance } from './axiosInstance'
import type {
  GradeManualCheckRequest,
  GradeManualCheckResponse,
  PageResponse,
  PendingManualCheck,
  StudentResultResponse,
  TestAnalyticsResponse,
} from './types'

export async function getPendingManualChecks(): Promise<PendingManualCheck[]> {
  const res = await axiosInstance.get<PendingManualCheck[]>('/reports/manual-checks/pending')
  return res.data
}

export async function gradeManualCheck(
  checkId: number,
  data: GradeManualCheckRequest,
): Promise<GradeManualCheckResponse> {
  const res = await axiosInstance.post<GradeManualCheckResponse>(
    `/reports/manual-checks/${encodeURIComponent(String(checkId))}/grade`,
    data,
  )
  return res.data
}

export async function getTestAnalytics(
  testId: string,
  passingScore = 60.0,
): Promise<TestAnalyticsResponse> {
  const res = await axiosInstance.get<TestAnalyticsResponse>(
    `/reports/analytics/tests/${encodeURIComponent(testId)}`,
    {
      params: { passingScore },
    },
  )
  return res.data
}

type GetMyResultsParams = {
  page?: number
  size?: number
  sortBy?: string
  direction?: 'ASC' | 'DESC'
}

export async function getMyResults(
  params: GetMyResultsParams = {},
): Promise<PageResponse<StudentResultResponse>> {
  const { page = 0, size = 20, sortBy = 'finishedAt', direction = 'DESC' } = params
  const res = await axiosInstance.get<PageResponse<StudentResultResponse>>('/reports/my-results', {
    params: { page, size, sortBy, direction },
  })
  return res.data
}
