import { axiosInstance } from './axiosInstance'
import type { UserImportResponse } from './types'

export async function importUsers(file: File): Promise<UserImportResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await axiosInstance.post<UserImportResponse>('/users/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return res.data
}
