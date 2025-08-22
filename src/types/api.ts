import type { HttpStatusCode } from "@/lib/constants/errors/httpStatus"
import type { Users } from "@/models/User"
import type mongoose from "mongoose"

export type DurationType =
  | "oneDay"
  | "threeDay"
  | "week"
  | "month"
  | "year"
  | "forever"

export type UpdateUserByIdType = (
  id: mongoose.Types.ObjectId,
  data: Partial<Users>,
) => ApiResponseType

export type BanUserByIdType = (
  id: mongoose.Types.ObjectId,
  data: {
    duration: DurationType
  },
) => ApiResponseType

export type ApiResponseType = Promise<
  | { success: boolean; message: string }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
>
