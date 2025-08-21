"use server"

import { auth } from "@/lib/auth"
import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling } from "@/lib/errorHandling"
import { getAccessHelper } from "@/lib/getAccessHelper"
import { checkBanned } from "@/lib/getAuthApiHelper"
import { ADMIN } from "@/lib/permissions"
import { Content } from "@/models/Content"
import User, { type Users } from "@/models/User"
import type { Types } from "mongoose"

export const signIn = async (email: string, password: string) => {
  await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  })
}

export const signUp = async (email: string, password: string, name: string) => {
  await auth.api.signUpEmail({
    body: {
      email,
      password,
      name,
    },
  })
}

export const getTopUsers = async (date: Date) => {
  // Version diagnostique pour voir tous les utilisateurs avec leurs stats
  const allUsersWithStats = await User.aggregate([
    {
      $lookup: {
        from: "contents",
        localField: "_id",
        foreignField: "creator",
        as: "recentPosts",
      },
    },
    {
      $addFields: {
        recentPostsCount: {
          $size: {
            $filter: {
              input: "$recentPosts",
              cond: { $gte: ["$$this.createdAt", date] },
            },
          },
        },
        totalPostsCount: { $size: "$recentPosts" },
        subscribersCount: { $size: { $ifNull: ["$subscribers", []] } },
      },
    },
    {
      $addFields: {
        creatorScore: {
          $add: [
            { $multiply: ["$recentPostsCount", 10] },
            { $multiply: ["$subscribersCount", 5] },
            { $multiply: ["$totalPostsCount", 2] },
          ],
        },
      },
    },
    {
      $sort: { creatorScore: -1 },
    },
    {
      $limit: 5,
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        image: 1,
        bio: 1,
        bannerImage: 1,
        subscribersCount: 1,
        recentPostsCount: 1,
        totalPostsCount: 1,
        creatorScore: 1,
        subscriptionPlan: 1,
        createdAt: 1,
      },
    },
  ])

  return allUsersWithStats
}

export const getDatabaseStats = async () => {
  const totalUsers = await User.countDocuments()
  const totalContents = await Content.countDocuments()
  const usersWithPosts = await User.aggregate([
    {
      $lookup: {
        from: "contents",
        localField: "_id",
        foreignField: "creator",
        as: "posts",
      },
    },
    {
      $match: {
        "posts.0": { $exists: true },
      },
    },
    {
      $count: "count",
    },
  ])
  const usersWithSubscribers = await User.aggregate([
    {
      $match: {
        $expr: { $gt: [{ $size: { $ifNull: ["$subscribers", []] } }, 0] },
      },
    },
    {
      $count: "count",
    },
  ])

  return {
    totalUsers,
    totalContents,
    usersWithPosts: usersWithPosts[0]?.count || 0,
    usersWithSubscribers: usersWithSubscribers[0]?.count || 0,
  }
}

export const findUserById = async (userId: Types.ObjectId) =>
  await errorHandling(
    "badRequest.userID",
    async () => {
      const user = await User.findById(userId)

      return user
    },
    HTTP_STATUS.BAD_REQUEST,
  )

export const getUsers = async (
  search: string | null = null,
): Promise<
  | { users: string }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
> => {
  await getAccessHelper({
    translation: "unauthorized.admin",
    role: "ADMIN",
    permissions: { user: ADMIN.statements.user },
  })

  await dbConnect()
  const query: { name?: RegExp } = {}

  if (search) {
    query.name = new RegExp(search, "i")
  }

  const usersQuery = User.find(query)
  const users: Users[] | (Users[] & { user: Users }) = await usersQuery

  return { users: JSON.stringify(users) }
}

export const deleteUserById = async (
  userId: Types.ObjectId,
): Promise<{ success: boolean }> => {
  await getAccessHelper({
    translation: "unauthorized.admin",
    role: "ADMIN",
    permissions: { user: ADMIN.statements.user },
  })
  await checkBanned(userId.toString())

  const res = await errorHandling(
    "badRequest.userID",
    async () => {
      await auth.api.banUser({
        body: {
          userId,
          banReason: "Spamming",
          banExpiresIn: 60 * 60 * 24 * 7,
        },
      })

      return true
    },
    HTTP_STATUS.BAD_REQUEST,
  )

  return { success: Boolean(res) }
}

type UpdateUserByIdType = (
  id: Types.ObjectId,
  data: Partial<Users>,
) => Promise<Users[]>

export const updateUserById: UpdateUserByIdType = async (id, data) => {
  await getAccessHelper({
    translation: "unauthorized.admin",
    role: "ADMIN",
    permissions: { user: ADMIN.statements.user },
  })

  console.log("Updating user:", id, data)

  await checkBanned(id.toString())

  console.log("Updating user:", id, data)

  const users = await errorHandling(
    "badRequest.userID",
    async () => {
      console.log("Updating user:", id, data)
      // Todo: ?????????? pourquoi ca retourne un array
      const users: Users[] | null = await User.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })

      if (!users) {
        throw new Error("User not found")
      }

      return JSON.stringify(users)
    },
    HTTP_STATUS.BAD_REQUEST,
  )

  return JSON.parse(users)
}

export const updateProfile = async (
  formData: FormData,
  userId: Types.ObjectId,
): Promise<{ user: Users }> => {
  await dbConnect()

  const updateData: Partial<Users> = {}
  // Get text fields
  const name = formData.get("name") as string
  const bio = formData.get("bio") as string

  if (name) {
    updateData.name = name
  }

  if (bio !== undefined) {
    updateData.bio = bio
  }

  // Handle file uploads
  const profileImageFile = formData.get("profileImage") as File
  const bannerImageFile = formData.get("bannerImage") as File

  if (profileImageFile && profileImageFile.size > 0) {
    const { uploadToVercel } = await import("@/lib/vercel-upload")
    const result = await uploadToVercel(profileImageFile, "profile-images")

    if (result.success) {
      updateData.image = result.url
    }
  }

  if (bannerImageFile && bannerImageFile.size > 0) {
    const { uploadToVercel } = await import("@/lib/vercel-upload")
    const result = await uploadToVercel(bannerImageFile, "banner-images")

    if (result.success) {
      updateData.bannerImage = result.url
    }
  }

  return errorHandling(
    "badRequest.userID",
    async () => {
      const user = await User.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
      })

      if (!user) {
        return null
      }

      return user.toObject()
    },
    HTTP_STATUS.BAD_REQUEST,
  )
}
