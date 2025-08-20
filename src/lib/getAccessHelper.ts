import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { ADMIN } from "@/lib/permissions"

export const getAccessHelper: (args: {
  translation: string
  role: "ADMIN" | "USER"
  permissions:
    | {
        user: typeof ADMIN.statements.user
      }
    | {
        project: typeof ADMIN.statements.project
        readonly session?: undefined
      }
}) => Promise<boolean> = async ({ translation, role, permissions }) => {
  const sessionId = await getUserIdFromSession()

  return await errorHandling(
    translation,
    async () => {
      const { success } = await auth.api.userHasPermission({
        body: {
          userId: sessionId,
          role: role,
          permissions: permissions,
        },
      })

      return success
    },
    HTTP_STATUS.UNAUTHORIZED,
  )
}
