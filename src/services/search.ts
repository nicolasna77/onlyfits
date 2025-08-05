import User from "@/models/User"
import { Content } from "@/models/Content"

export const getSearchResults = async (query: string) => {
  const results = await User.find({
    $or: [
      { name: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ],
  })
  const contentResults = await Content.find({
    $or: [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
    ],
  })
  const users = results.map((user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
  }))
  const contents = contentResults.map((content) => ({
    id: content._id,
    title: content.title,
    description: content.description,
  }))

  return { users, contents }
}
