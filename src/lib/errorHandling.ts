import { getTranslations } from "next-intl/server"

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
export { errorHandling }
