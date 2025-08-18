"use server"

import { auth } from "@/lib/auth"
import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getAccessHelper } from "@/lib/getAccessHelper"
import {
  castId,
  checkBanned,
  checkId,
  getUserIdFromSession,
} from "@/lib/getAuthApiHelper"
import { admin } from "@/lib/permissions"
import { Content } from "@/models/Content"
import User, { type Users } from "@/models/User"
import type mongoose from "mongoose"

export const signIn = async (email: string, password: string) => {
  try {
    await auth.api.signInEmail({
      body: {
        email: email,
        password: password,
      },
    })
    return {
      success: true,
      message: "Signed in successfully",
    }
  } catch (error) {
    const e = error as Error
    return {
      success: false,
      message: e.message || "An unknown error has occurred.",
    }
  }
}

export const signUp = async (email: string, password: string, name: string) => {
  try {
    await auth.api.signUpEmail({
      body: {
        email: email,
        password: password,
        name: name,
      },
    })
    return {
      success: true,
      message: "Signed in successfully",
    }
  } catch (error) {
    const e = error as Error
    return {
      success: false,
      message: e.message || "An unknown error has occurred.",
    }
  }
}

export const getTopUsers = async () => {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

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
              cond: { $gte: ["$$this.createdAt", thirtyDaysAgo] },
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
        profileImage: 1,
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

export const findUserById = async (userId: string) => {
  try {
    await checkId(userId)
    const id = await castId(userId)

    return await errorHandling(
      "badRequest.userID",
      async () => {
        const user = await User.findById(id)

        return user
      },
      HTTP_STATUS.BAD_REQUEST,
    )
  } catch (error) {
    return returnError(error)
  }
}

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
  try {
    const id = await getUserIdFromSession()

    await errorHandling(
      "unauthorized.admin",
      async () => {
        const { success } = await auth.api.userHasPermission({
          body: {
            userId: id,
            role: "admin",
            permissions: { user: ["list", "update"] },
          },
        })

        return success
      },
      HTTP_STATUS.UNAUTHORIZED,
    )
  } catch (error) {
    return returnError(error)
  }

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
  userId: string,
): Promise<
  | { success: boolean; message: string }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
> => {
  try {
    await getAccessHelper({
      translation: "unauthorized.admin",
      role: "admin",
      permissions: { user: admin.statements.user },
    })
    await checkId(userId)
    await checkBanned(userId)

    const res = await errorHandling(
      "badRequest.userID",
      async () => {
        await auth.api.banUser({
          body: {
            userId: userId, // required
            banReason: "Spamming",
            banExpiresIn: 60 * 60 * 24 * 7,
          },
        })

        return { success: true, message: "User deleted successfully" }
      },
      HTTP_STATUS.BAD_REQUEST,
    )

    return res
  } catch (error) {
    return returnError(error)
  }
}

export const updateUserById = async (
  id: mongoose.Types.ObjectId,
  data: Partial<Users>,
): Promise<
  | { success: boolean; message: string; users: string }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
> => {
  try {
    await getAccessHelper({
      translation: "unauthorized.admin",
      role: "admin",
      permissions: { user: admin.statements.user },
    })

    if (!id) {
      return {
        error: {
          message: "User ID is required",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
    console.log("Updating user:", id, data)

    await checkId(id.toString())
    await checkBanned(id.toString())

    console.log("Updating user:", id, data)

    const res = await errorHandling(
      "badRequest.userID",
      async () => {
        console.log("Updating user:", id, data)

        const users: Users[] | null = await User.findByIdAndUpdate(id, data, {
          new: true,
          runValidators: true,
        })
        if (!users) {
          throw new Error("User not found")
        }
        const stringifyUsers = JSON.stringify(users)
        return {
          success: true,
          message: "User updated successfully",
          users: stringifyUsers,
        }
      },
      HTTP_STATUS.BAD_REQUEST,
    )

    return res
  } catch (error) {
    console.error("Error in updateUserById:", error)

    return returnError(error)
  }
}
