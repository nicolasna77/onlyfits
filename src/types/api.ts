import type { HttpStatusCode } from "@/lib/constants/errors/httpStatus"
import type { Users } from "@/models/User"
import type mongoose from "mongoose"

export type UpdateUserByIdType = (
  id: mongoose.Types.ObjectId,
  data: Partial<Users>,
) => ApiResponseType

export type ApiResponseType = Promise<
  | { success: boolean; message: string; users: string }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
>
