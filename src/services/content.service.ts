"use server"

import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling } from "@/lib/errorHandling"
import { getContentApiHelper } from "@/lib/getContentApiHelper"
import { Content, type Contents } from "@/models/Content"
import User, { type Users } from "@/models/User"
import { Types } from "mongoose"

const buildSortCriteria = (filter: string): { [key: string]: 1 | -1 } => {
  switch (filter) {
    case "recent":
      return { createdAt: -1 }

    case "oldest":
      return { createdAt: 1 }

    case "popular":
      return { number_of_likes: -1, number_of_comments: -1, createdAt: -1 }

    case "most_liked":
      return { number_of_likes: -1, createdAt: -1 }

    case "most_commented":
      return { number_of_comments: -1, createdAt: -1 }

    default:
      return { createdAt: -1 }
  }
}

type GetContentType = (args: {
  userId: Types.ObjectId | null
  filter?: string
  limit?: number
  offset?: number
  creator?: Types.ObjectId | null
}) => Promise<{ posts: string; isFinite: boolean }>
const getContent: GetContentType = async ({
  userId,
  filter = "recent",
  limit = 50,
  offset = 0,
  creator = "null",
}) => {
  await dbConnect()

  const query: Record<string, unknown> = {}

  if (creator !== "null") {
    query.creator = creator
  }

  const total = await Content.countDocuments(query)
  const sortCriteria = buildSortCriteria(filter ?? "")
  const postsQuery = Content.find(query)
    .sort(sortCriteria)
    .skip(offset)
    .limit(limit)
  const posts: Contents[] | (Contents[] & { user: Users }) =
    creator === "null"
      ? await postsQuery
          .populate({
            path: "creator",
            model: User,
          })
          .populate({
            path: "commentsSubset.author",
            select: "name image",
          })
      : await postsQuery.populate({
          path: "commentsSubset.author",
          select: "name image",
        })
  const isFinite = total < limit
  // Always map posts to add userLiked property
  const postsWithUserLiked = posts.map((e) => {
    if (!userId) {
      return { ...e.toObject(), userLiked: false }
    }

    const isLiked = (likes: Types.ObjectId[]) =>
      likes.some((like) => like.equals(userId))

    return { ...e.toObject(), userLiked: isLiked(e.likes) }
  })

  return { posts: JSON.stringify(postsWithUserLiked), isFinite }
}
const getLikes = async (
  userId: Types.ObjectId | null,
  contentId: Types.ObjectId,
): Promise<{
  number_of_likes: number
  userLiked: boolean
}> => {
  await dbConnect()
  const content = await Content.findById(contentId).populate("likes")

  if (!userId) {
    return { number_of_likes: content.number_of_likes, userLiked: false }
  }

  const userLiked = content.likes.some((like: { _id: Types.ObjectId }) =>
    like._id.equals(userId),
  )

  return { number_of_likes: content.number_of_likes, userLiked }
}
const addLike = async (
  userId: Types.ObjectId,
  contentId: Types.ObjectId,
): Promise<
  | { likes: number; action: "liked" | "unliked" }
  | {
      error: {
        message: string
        code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
      }
    }
> => {
  await dbConnect()
  const content = await getContentApiHelper(contentId)
  const hasLiked = content.likes.some((like: Types.ObjectId) =>
    like.equals(userId),
  )
  const res = await errorHandling(
    "internal.update",
    async () => {
      const { updateQuery, action } = hasLiked
        ? {
            updateQuery: {
              $pull: { likes: userId },
              $inc: { number_of_likes: -1 },
            },
            action: "unliked" as const,
          }
        : {
            updateQuery: {
              $addToSet: { likes: userId }, // $addToSet évite les doublons
              $inc: { number_of_likes: 1 },
            },
            action: "liked" as const,
          }
      const updatedContent = await Content.findByIdAndUpdate(
        contentId,
        updateQuery,
        { new: true },
      )

      if (!updatedContent) {
        return null
      }

      return { likes: updatedContent.number_of_likes, action }
    },
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  if (res === null) {
    throw new Error("this should never be reached", {
      cause: { code: HTTP_STATUS.INTERNAL_SERVER_ERROR },
    })
  }

  return res
}
const addContent = async (data: {
  description: string
  isPublic: boolean
  program_id?: string
  creatorId: Types.ObjectId
}) => {
  await dbConnect()
  const newContent = new Content({
    creator: data.creatorId,
    description: data.description,
  })
  const savedContent = await errorHandling(
    "internal.create",
    async () => await newContent.save(),
    HTTP_STATUS.BAD_REQUEST,
  )
  const populatedContent = await errorHandling(
    "internal.create",
    async () =>
      await Content.findById(savedContent._id).populate({
        path: "creator",
        model: User,
      }),
    HTTP_STATUS.BAD_REQUEST,
  )

  return JSON.parse(JSON.stringify(populatedContent))
}
const updateContent = async (data: {
  contentId: Types.ObjectId
  description: string
  creatorId: Types.ObjectId
}) => {
  await dbConnect()

  const { contentId, description, creatorId } = data
  const content = await errorHandling(
    "notFound.content",
    () => Content.findById(contentId),
    HTTP_STATUS.NOT_FOUND,
  )

  await errorHandling(
    "unauthorized.admin",
    () => !content.creator.equals(creatorId),
    HTTP_STATUS.FORBIDDEN,
  )

  const updatedContent = await errorHandling(
    "internal.update",
    async () =>
      await Content.findByIdAndUpdate(
        contentId,
        { description: description.trim() },
        { new: true },
      ).populate({
        path: "creator",
        model: User,
      }),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  return JSON.parse(JSON.stringify(updatedContent))
}
const deleteContent = async (data: {
  contentId: Types.ObjectId
  creatorId: Types.ObjectId
}) => {
  await dbConnect()

  const content = await errorHandling(
    "notFound.content",
    () => Content.findById(data.contentId),
    HTTP_STATUS.NOT_FOUND,
  )
  await errorHandling(
    "unauthorized.admin",
    () => !content.creator.equals(data.creatorId),
    HTTP_STATUS.FORBIDDEN,
  )

  await errorHandling(
    "internal.delete",
    async () => await Content.findByIdAndDelete(data.contentId),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  return true
}

export {
  addContent,
  addLike,
  deleteContent,
  getContent,
  getLikes,
  updateContent,
}
