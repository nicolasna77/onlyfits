"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { headers } from "next/headers"

const getUserIdFromSession = async () => {
  const session = await errorHandling(
    "unauthorized.session",
    async () =>
      auth.api.getSession({
        headers: await headers(),
      }),
    HTTP_STATUS.UNAUTHORIZED,
  )

  return session!.user.id
}
// Todo: delete (migrate to /server/helpers/check)
const checkId = (userId: string) =>
  errorHandling(
    "badRequest.userID",
    () => {
      if (!userId) {
        return null
      }

      return true
    },
    HTTP_STATUS.BAD_REQUEST,
  )
const castId = (userId: string) =>
  errorHandling(
    "badRequest.invalidUserID",
    async () => {
      if (!userId) {
        return null
      }

      try {
        // Dynamically import mongoose to avoid dependency issues if not always needed
        const mongoose = await import("mongoose")
        const casted = new mongoose.Types.ObjectId(userId)

        return casted
      } catch {
        return null
      }
    },
    HTTP_STATUS.BAD_REQUEST,
  )

export { castId, checkId, getUserIdFromSession }
