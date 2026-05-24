export type QuestionType = 'CHOICE' | 'OPEN'

export interface PageResponse<T> {
  content: T[]
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  specialty: string | null
  bio: string | null
  username: string
  groupName: string
  department: string
}

export interface UpdateUserProfileRequest {
  specialty: string | null
  bio: string | null
}

export interface CmsQuestionOptionResponse {
  text: string
}

export interface CmsQuestionResponse {
  id: string
  type: QuestionType
  title: string
  content: string
  difficulty: number
  tags: string[]
  createdAt: string
  options?: CmsQuestionOptionResponse[]
}

export type CreateChoiceQuestionRequest = {
  type: 'CHOICE'
  title: string
  content: string
  difficulty: number
  tags: string[]
  options: Array<{
    text: string
    isCorrect: boolean
  }>
}

export type CreateOpenQuestionRequest = {
  type: 'OPEN'
  title: string
  content: string
  difficulty: number
  tags: string[]
  correctAnswer: string
}

export type UpsertQuestionRequest = CreateChoiceQuestionRequest | CreateOpenQuestionRequest

export interface TestResponse {
  id: string
  title: string
  description: string | null
  timeLimit: number
  passingScore: number
  questionIds: string[]
  dynamicRules: unknown[] | null
  questions: CmsQuestionResponse[] | null
}

export interface UpsertTestRequest {
  title: string
  description: string | null
  timeLimit: number
  passingScore: number
  questionIds: string[]
  dynamicRules: unknown[] | null
}

export interface Attempt {
  id: string
}

export interface AttemptQuestionOption {
  id?: string
  text: string
}

export interface AttemptQuestion {
  id: string
  type: QuestionType
  title: string
  content: string
  options?: AttemptQuestionOption[]
}

export interface AttemptQuestionsResponse {
  questions: AttemptQuestion[]
  expiresAt: string
}

export interface SubmitAnswerRequest {
  questionId: string
  selectedOptionIds: string[]
}

export interface SubmitAttemptResult {
  attemptId: string
  status: string
  score: number | null
}

export interface AttemptActivityRequest {
  eventType: string
  timestamp: string
  metadata: string
}

export interface PendingManualCheck {
  id: number
  resultId: string
  questionId: string
  studentAnswer: string
  pointsAwarded: number | null
}

export interface GradeManualCheckRequest {
  pointsAwarded: number
  teacherComment: string | null
}

export interface GradeManualCheckResponse {
  id: string
  userId: string
  testId: string
  totalScore: number
  status: string
  finishedAt: string
  finalGrade: string | null
  teacherComment: string | null
}

export interface StudentResultResponse {
  id: string
  userId: string
  testId: string
  totalScore: number | null
  status: string
  finishedAt: string
  finalGrade: string | null
  teacherComment: string | null
  testTitle?: string
}

export interface TestAnalyticsResponse {
  testId: string
  overview: {
    totalAttempts: number
    averageScore: number
    highestScore: number
    lowestScore: number
  }
  successMetrics: {
    passedAttempts: number
    failedAttempts: number
    passRatePercentage: number
  }
  scoreDistribution: {
    '0-20': number
    '21-40': number
    '41-60': number
    '61-80': number
    '81-100': number
  }
}

export interface UserImportResponse {
  totalProcessed: number
  usersCreated: number
  groupsCreated: number
  errors: string[]
}
