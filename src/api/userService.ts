import { axiosInstance } from './axiosInstance'

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  specialty: string | null
  bio: string | null
}

export async function getUserProfile(): Promise<UserProfile> {
  const res = await axiosInstance.get<UserProfile>('/users/me')
  return res.data
}

export async function updateUserProfile(data: Partial<UserProfile>): Promise<UserProfile> {
  const res = await axiosInstance.put<UserProfile>('/users/me', data)
  return res.data
}
