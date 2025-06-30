import dbConnect from "@/lib/dbConnect"
import { Content } from "@/models/Content"
import User from "@/models/User"

const getContent = async (
  filter: string[] | "all",
  creator: string = "null",
) => {
  await dbConnect()

  const query: Record<string, unknown> = {}

  if (creator !== "null") {
    query.creator = creator
  }

  if (filter !== "all") {
    if (Array.isArray(filter)) {
      if (filter.length > 0) {
        query.type = { $in: filter }
      }
    } else {
      query.type = filter
    }
  }

  const posts = Content.find(query)

  if (creator === "null") {
    return posts.populate({
      path: "creator",
      model: User,
    })
  }
  return posts
}

export { getContent }
