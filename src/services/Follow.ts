"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import Follow from "@/models/Follow"
import User from "@/models/User"
import { headers } from "next/headers"

export async function followUser(userIdToFollow: string) {
  try {
    await dbConnect()

    const session = await errorHandling(
      "unauthenticated",
      async () => {
        const currentSession = await auth.api.getSession({
          headers: await headers(),
        })

        return currentSession?.user?.id ? currentSession : null
      },
      HTTP_STATUS.UNAUTHORIZED,
    )
    const followerId = session?.user.id

    await errorHandling(
      "userNotFound",
      () => User.findById(userIdToFollow),
      HTTP_STATUS.NOT_FOUND,
    )

    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userIdToFollow,
    })

    if (existingFollow) {
      throw new Error("Vous suivez déjà cet utilisateur", {
        cause: { code: HTTP_STATUS.CONFLICT },
      })
    }

    await Follow.create({
      follower: followerId,
      following: userIdToFollow,
    })

    return { success: true, message: "Utilisateur suivi avec succès" }
  } catch (error) {
    return returnError(error)
  }
}

export async function unfollowUser(userIdToUnfollow: string) {
  try {
    await dbConnect()

    const session = await errorHandling(
      "unauthenticated",
      async () => {
        const currentSession = await auth.api.getSession({
          headers: await headers(),
        })

        return currentSession?.user?.id ? currentSession : null
      },
      HTTP_STATUS.UNAUTHORIZED,
    )
    const followerId = session?.user.id

    await errorHandling(
      "followNotFound",
      () =>
        Follow.findOneAndDelete({
          follower: followerId,
          following: userIdToUnfollow,
        }),
      HTTP_STATUS.NOT_FOUND,
    )

    return { success: true, message: "Utilisateur non suivi avec succès" }
  } catch (error) {
    return returnError(error)
  }
}

export async function isFollowing(userIdToCheck: string) {
  try {
    await dbConnect()

    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return { success: false, isFollowing: false }
    }

    const followerId = session.user.id
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userIdToCheck,
    })

    return {
      success: true,
      isFollowing: Boolean(existingFollow),
    }
  } catch (error) {
    return returnError(error)
  }
}

export async function getFollowersCount(userId: string) {
  try {
    await dbConnect()

    const count = await Follow.countDocuments({ following: userId })

    return { success: true, count }
  } catch (error) {
    return returnError(error)
  }
}

export async function getFollowingCount(userId: string) {
  try {
    await dbConnect()

    const count = await Follow.countDocuments({ follower: userId })

    return { success: true, count }
  } catch (error) {
    return returnError(error)
  }
}
