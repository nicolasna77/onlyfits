import type { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import type { Users } from "@/models/User"

export type ErrorResultType = {
  error: {
    message: string
    code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  }
}

export type SignInType = (
  email: string,
  password: string,
) => Promise<{ success: boolean; message: string }>

export type SignUpType = (
  email: string,
  password: string,
  name: string,
) => Promise<{ success: boolean; message: string } | ErrorResultType>

export type GetTopUsersType = () => Promise<Users[]>

export type GetDatabaseStatsType = () => Promise<{
  totalUsers: number
  totalContents: number
  usersWithPosts: number
  usersWithSubscribers: number
}>

export type FindUserByIdType = (
  userId: string,
) => Promise<Users | null | ErrorResultType>

export type GetUsersType = (
  search?: string | null,
) => Promise<{ users: string } | ErrorResultType>

export type DeleteUserByIdType = (
  userId: string,
) => Promise<{ success: boolean; message: string } | ErrorResultType>

export type UpdateUserByIdType = (
  userId: string,
  data: Partial<Users>,
) => Promise<{ success: true; message: string; users: Users } | ErrorResultType>

export type UpdateProfileType = (
  formData: FormData,
) => Promise<{ success: true; message: string; user: Users } | ErrorResultType>
