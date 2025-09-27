import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { getAccessHelper } from "@/lib/getAccessHelper"
import { ADMIN } from "@/lib/permissions"
import { findUserById } from "@/server/controller/user.controller"
import type { Types } from "mongoose"

const checkIsAdmin = async () => {
  await getAccessHelper({
    translation: "unauthorized.admin",
    role: "ADMIN",
    permissions: { user: ADMIN.statements.user },
  })
}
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
const checkIsBanned = (userId: string) =>
  errorHandling(
    "badRequest.userBanned",
    async () => {
      const user = await findUserById(userId)

      if ("error" in user) {return}

      if (user.banned) {
        return null
      }

      return true
    },
    HTTP_STATUS.BAD_REQUEST,
  )
const checkIsAuthor = (
  contentAuthorId: Types.ObjectId,
  userId: Types.ObjectId,
) => {
  errorHandling(
    "unauthorized",
    () => contentAuthorId.equals(userId),
    HTTP_STATUS.FORBIDDEN,
  )
}

export { checkId, checkIsAdmin, checkIsAuthor, checkIsBanned }
