"use server"

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { Content } from "@/models/Content"
import User, { type Users } from "@/models/User"
import { errorHandling } from "@/lib/errorHandling"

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
        subscriptionPlans: 1,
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
  if (!userId) {
    return {
      error: {
        message: ["ERR_USER_ID_REQUIRED"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }
  let user
  try {
    user = await User.findById(userId)
  } catch (unknownError) {
    if (
      typeof unknownError === "object" &&
      unknownError !== null &&
      "name" in unknownError &&
      (unknownError as { name: string }).name === "CastError"
    ) {
      return {
        error: {
          message: ["ERR_USER_ID_INVALID"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
  }
  if (!user) {
    return {
      error: {
        message: ["ERR_USER_NOT_FOUND"],
        code: HTTP_STATUS.NOT_FOUND,
      },
    }
  }
  return user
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
    const id = (
      await errorHandling(
        "unauthorized.session",
        async () =>
          auth.api.getSession({
            headers: await headers(), // you need to pass the headers object.
          }),
        HTTP_STATUS.UNAUTHORIZED,
      )
    )?.user.id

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
    if (!(error instanceof Error && error.cause)) {
      throw new Error(
        "Error in getUserIdFromSession (cause is probably missing from error object)",
      )
    }
    if ("code" in (error.cause as object)) {
      return {
        error: {
          message: error.message,
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }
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
