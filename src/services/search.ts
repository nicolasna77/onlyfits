"use server"

import dbConnect from "@/lib/dbConnect"
import User from "@/models/User"
import { Content } from "@/models/Content"

export const getSearchResults = async (query: string) => {
  await dbConnect()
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
    id: user._id.toString(), // <-- conversion ici
    name: user.name,
    email: user.email,
  }))
  const contents = contentResults.map((content) => ({
    id: content._id.toString(), // <-- conversion ici
    title: content.title,
    description: content.description,
  }))

  return { users, contents }
}
