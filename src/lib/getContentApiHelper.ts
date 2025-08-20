import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"

import { Content } from "@/models/Content"

const getContentApiHelper = async (contentId: string) => {
  // Cast (todo: fix type partout cette fonction est utilisé)
  const mongoContentId = new (await import("mongoose")).Types.ObjectId(
    contentId,
  )
  const content = await errorHandling(
    "notFound.content",
    async () => await Content.findById(mongoContentId),
    HTTP_STATUS.NOT_FOUND,
  )

  return content
}

export { getContentApiHelper }
