import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { admin } from "@/lib/permissions"

export const getAccessHelper: (args: {
  translation: string
  role: "admin" | "user"
  permissions:
    | {
        user: typeof admin.statements.user
      }
    | {
        project: typeof admin.statements.project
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
