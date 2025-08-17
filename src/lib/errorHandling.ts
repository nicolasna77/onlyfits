import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import { getTranslations } from "next-intl/server"

type ErrorWithCause = Error & {
  cause: {
    code: HttpStatusCode
  }
}

const errorHandling = async <T>(
  translation: string,
  func: () => Promise<T> | T,
  code: number,
): Promise<T> => {
  const t = await getTranslations("errors")
  const res = await func()
  const error = new Error(t(translation), {
    cause: { code },
  })

  if (!res) throw error

  return res
}

const returnError = (error: unknown) => {
  if (!(error instanceof Error && error.cause)) {
    throw new Error(
      "Error in getUserIdFromSession (cause is probably missing from error object)",
    )
  }
  if ("code" in (error.cause as object)) {
    return {
      error: {
        message: error.message,
        code: (error as ErrorWithCause).cause.code,
      },
    }
  }
  return {
    error: {
      message: error.message,
      code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    },
  }
}

export { errorHandling, returnError }
