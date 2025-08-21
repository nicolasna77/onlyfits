import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"

import { Content } from "@/models/Content"
import mongoose, { Types } from "mongoose"

const getContentApiHelper = async (contentId: Types.ObjectId | string) => {
  // Cast (todo: fix type partout cette fonction est utilisé)
  const castedContentId =
    typeof contentId === "string"
      ? new mongoose.Types.ObjectId(contentId)
      : contentId
  const content = await errorHandling(
    "notFound.content",
    async () => await Content.findById(castedContentId),
    HTTP_STATUS.NOT_FOUND,
  )

  return content
}

export { getContentApiHelper }
