import type { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import type { Contents } from "@/models/Content"

export type GetContentType = (args: {
  filter?: string
  limit?: number
  offset?: number
  creator?: string
}) => Promise<{ posts: string; isFinite: boolean }>

export type ErrorResultType = {
  error: {
    message: string
    code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  }
}

export type GetLikesType = (args: {
  contentId: string
}) => Promise<{ number_of_likes: number; userLiked: boolean }>

export type AddLikesType = (args: {
  contentId: string
}) => Promise<{ likes: number; action: "liked" | "unliked" } | ErrorResultType>

export type AddContentType = (args: {
  description: string
  isPublic: boolean
  program_id?: string
}) => Promise<
  | {
      success: boolean
      content: Contents[]
      message: string
    }
  | ErrorResultType
>

export type UpdateContentType = (args: {
  contentId: string
  description: string
}) => Promise<
  | {
      success: boolean
      content: Contents[]
      message: string
    }
  | ErrorResultType
>

export type DeleteContentType = (args: { contentId: string }) => Promise<
  | {
      success: boolean
      message: string
    }
  | ErrorResultType
>
