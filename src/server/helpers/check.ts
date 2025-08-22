import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { getAccessHelper } from "@/lib/getAccessHelper"
import { ADMIN } from "@/lib/permissions"
import { findUserById } from "@/services/Users"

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

      if (user.banned) {
        return null
      }

      return true
    },
    HTTP_STATUS.BAD_REQUEST,
  )

export { checkId, checkIsAdmin, checkIsBanned }
