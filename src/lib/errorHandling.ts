import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import { getTranslations } from "next-intl/server"

class IntentionalError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "IntentionalError"
  }
}

type ErrorWithCause = Error & {
  cause: {
    code: HttpStatusCode
  }
}
// More descriptive name - handles error processing and always throws
const processAndThrowError = (error: unknown) => {
  if (error instanceof IntentionalError) {
    throw error
  }
  const message =
    error instanceof Error && "message" in error
      ? error.message
      : "Unknown error"
  throw new Error(message, {
    cause: { code: HTTP_STATUS.INTERNAL_SERVER_ERROR },
  })
}

// More descriptive name - safely executes a function with error handling
const executeWithErrorHandling = async <T>(
  func: () => Promise<T> | T,
  error: IntentionalError,
) => {
  try {
    const res = await func()
    if (!res) {
      throw error
    }

    return res
  } catch (error) {
    processAndThrowError(error)
    // This line will never be reached, but TypeScript needs it
    // bruh
    throw new Error("Unreachable")
  }
}

const errorHandling = async <T>(
  translation: string,
  func: () => Promise<T> | T,
  code: number,
): Promise<T> => {
  const t = await getTranslations("errors")
  const error = new IntentionalError(t(translation), {
    cause: { code },
  })

  return executeWithErrorHandling(func, error)
}

const returnError = (error: unknown) => {
  if (!(error instanceof IntentionalError)) {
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
