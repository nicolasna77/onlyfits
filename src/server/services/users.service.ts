"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling } from "@/lib/errorHandling"
import {
  addCreatorScoreStage,
  limitStage,
  lookupPostsStage,
  projectStage,
  sortStage,
} from "@/lib/utils/helpers/getTopUsersHelper"
import { Content } from "@/models/Content"
import User, { type Users } from "@/models/User"
import type { UserDto } from "@/server/dto/UserDto"
import { checkIsAdmin, checkIsBanned } from "@/server/helpers/check"
import uploadImage from "@/server/helpers/uploadImage"
import type { Types } from "mongoose"

export const getTopUsers = async (date: Date) => {
  // Version diagnostique pour voir tous les utilisateurs avec leurs stats
  const allUsersWithStats = await User.aggregate([
    lookupPostsStage,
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
    addCreatorScoreStage,
    sortStage,
    limitStage,
    projectStage,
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

export const findUserById = async (userId: Types.ObjectId): Promise<Users> =>
  await errorHandling(
    "badRequest.userID",
    async () => {
      const user = await User.findById(userId)

      return user
    },
    HTTP_STATUS.BAD_REQUEST,
  )

export const getUsers = async (query: {
  name?: RegExp
}): Promise<{ users: string }> => {
  await checkIsAdmin()
  await dbConnect()

  const usersQuery = User.find(query)
  const users: Users[] | (Users[] & { user: Users }) = await usersQuery

  return { users: JSON.stringify(users) }
}

export const deleteUserById = async (
  userId: Types.ObjectId,
): Promise<{ success: boolean }> => {
  await checkIsAdmin()
  await checkIsBanned(userId.toString())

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
  await checkIsAdmin()

  console.log("Updating user:", id, data)

  await checkIsBanned(id.toString())

  console.log("Updating user:", id, data)

  const users = await errorHandling(
    "badRequest.userID",
    async () => {
      console.log("Updating user:", id, data)
      // Todo: ?????????? pourquoi ca retourne un array
      const usrs: Users[] | null = await User.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })

      if (!usrs) {
        throw new Error("User not found")
      }

      return JSON.stringify(usrs)
    },
    HTTP_STATUS.BAD_REQUEST,
  )

  return JSON.parse(users)
}

export const updateProfile = async (
  data: Partial<UserDto>,
): Promise<{ user: Users }> => {
  await dbConnect()

  const { userId, ...fields } = data
  const updateData: Partial<Users> = {
    name: fields.name,
    bio: fields.bio,
  }

  if (fields.profileImage) {
    updateData.image = await uploadImage(fields.profileImage, "profile-images")
  }

  if (fields.bannerImage) {
    updateData.image = await uploadImage(fields.bannerImage, "banner-images")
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
