import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { headers } from "next/headers"

const getUserIdFromSession = async () => {
  const session = await errorHandling(
    "unauthorized.session",
    async () =>
      auth.api.getSession({
        headers: await headers(), // you need to pass the headers object.
      }),
    HTTP_STATUS.UNAUTHORIZED,
  )

  return session!.session.id
}

const checkId = async (userId: string) => {
  errorHandling(
    "badRequest.userID",
    () => {
      if (!userId) return null
      return true
    },
    HTTP_STATUS.BAD_REQUEST,
  )
}

const castId = async (userId: string) => {
  if (!userId) return null

  try {
    // Dynamically import mongoose to avoid dependency issues if not always needed
    const mongoose = await import("mongoose")

    // Validate that userId is a valid 24-character hex string
    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      console.log("Invalid userId format:", userId)
      return null
    }

    const casted = new mongoose.Types.ObjectId(userId)
    return casted
  } catch (e) {
    console.log("Error casting userId:", e)
    const error = new Error("badRequest.invalidUserID", {
      cause: { code: HTTP_STATUS.BAD_REQUEST },
    })
    return error
  }
}

export { castId, checkId, getUserIdFromSession }
