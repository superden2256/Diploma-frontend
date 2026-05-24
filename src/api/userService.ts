import { axiosInstance } from './axiosInstance'
import type { UpdateUserProfileRequest, UserProfile } from './types'

export type { UserProfile }

export async function getUserProfile(): Promise<UserProfile> {
  const res = await axiosInstance.get<UserProfile>('/users/me')
  return res.data
}

export async function updateUserProfile(data: UpdateUserProfileRequest): Promise<UserProfile> {
  const res = await axiosInstance.put<UserProfile>('/users/me', data)
  return res.data
}
