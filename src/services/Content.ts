import dbConnect from "@/lib/dbConnect"
import { Content } from "@/models/Content"
import User from "@/models/User"

const getContent = async (filter: string, creator: string = "null") => {
  await dbConnect()

  const query: Record<string, string> = {}

  if (creator !== "null") {
    query.creator = creator
  }
  if (filter !== "all") {
    query.type = filter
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
