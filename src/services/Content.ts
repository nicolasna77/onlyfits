"use server"

import dbConnect from "@/lib/dbConnect"
import { Content } from "@/models/Content"
import User from "@/models/User"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { Types } from "mongoose"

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

const getLikes: (contentId: string) => Promise<{
  number_of_likes: number
  userLiked: boolean
}> = async (contentId: string) => {
  await dbConnect()
  const content = await Content.findById(contentId).populate("likes")
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session)
    return { number_of_likes: content.number_of_likes, userLiked: false }
  const creatorId = session.user.id
  const userLiked = content.likes.some(
    (like: { _id: Types.ObjectId }) => like._id.toString() === creatorId,
  )
  return { number_of_likes: content.number_of_likes, userLiked }
}

const addLike: (
  contentId: string,
) => Promise<
  { likes: number } | { error: { message: string[]; code: number } }
> = async (contentId: string) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session) return { error: { message: ["Unauthorized"], code: 401 } }

  const creatorId = session.user.id

  await dbConnect()
  const content = await Content.findById(contentId)
  if (content.likes.includes(creatorId)) {
    content.likes.splice(content.likes.indexOf(creatorId), 1)
    content.number_of_likes -= 1
    const res = await content.save()
    return { likes: res.number_of_likes }
  }
  content.likes.push(creatorId)
  content.number_of_likes += 1
  const res = await content.save()
  return { likes: res.number_of_likes }
}

export { getContent, getLikes, addLike }
