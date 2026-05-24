import { axiosInstance } from './axiosInstance'
import type {
  GradeManualCheckRequest,
  GradeManualCheckResponse,
  PendingManualCheck,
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
