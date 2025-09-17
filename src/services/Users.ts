"use server"

import { auth } from "@/lib/auth"
import {
  HTTP_STATUS,
  type HttpStatusCode,
} from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getAccessHelper } from "@/lib/getAccessHelper"
import { checkId, getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { ADMIN } from "@/lib/permissions"
import Ban from "@/models/Ban"
import User, { type Users } from "@/models/User"
import { checkIsBanned } from "@/server/helpers/check"
import type { ApiResponseType, BanUserByIdType } from "@/types/api"
import { headers } from "next/headers"

export const signIn = async (email: string, password: string) => {
  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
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
        email,
        password,
        name,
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

export const forgotPassword = async (email: string) => {
  try {
    await auth.api.forgetPassword({
      body: {
        email,
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/reset-password`,
      },
    })

    return {
      success: true,
      message: "Email de réinitialisation envoyé",
    }
  } catch (error) {
    const e = error as Error

    return {
      success: false,
      message:
        e.message || "Une erreur est survenue lors de l'envoi de l'email",
    }
  }
}

export const resetPassword = async (token: string, newPassword: string) => {
  try {
    await auth.api.resetPassword({
      body: {
        token,
        newPassword,
      },
    })

    return {
      success: true,
      message: "Mot de passe réinitialisé avec succès",
    }
  } catch (error) {
    const e = error as Error

    return {
      success: false,
      message:
        e.message || "Une erreur est survenue lors de la réinitialisation",
    }
  }
}

export const sendVerificationEmail = async (email: string) => {
  try {
    await auth.api.sendVerificationEmail({
      body: {
        email,
        callbackURL: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify-email`,
      },
    })

    return {
      success: true,
      message: "Email de vérification envoyé",
    }
  } catch (error) {
    const e = error as Error

    return {
      success: false,
      message:
        e.message || "Une erreur est survenue lors de l'envoi de l'email",
    }
  }
}

// export const getTopUsers = async () => {
//   const thirtyDaysAgo = new Date()
//   thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

//   // Version diagnostique pour voir tous les utilisateurs avec leurs stats
//   const allUsersWithStats = await User.aggregate([
//     {
//       $lookup: {
//         from: "contents",
//         localField: "_id",
//         foreignField: "creator",
//         as: "recentPosts",
//       },
//     },
//     {
//       $addFields: {
//         recentPostsCount: {
//           $size: {
//             $filter: {
//               input: "$recentPosts",
//               cond: { $gte: ["$$this.createdAt", thirtyDaysAgo] },
//             },
//           },
//         },
//         totalPostsCount: { $size: "$recentPosts" },
//         subscribersCount: { $size: { $ifNull: ["$subscribers", []] } },
//       },
//     },
//     {
//       $addFields: {
//         creatorScore: {
//           $add: [
//             { $multiply: ["$recentPostsCount", 10] },
//             { $multiply: ["$subscribersCount", 5] },
//             { $multiply: ["$totalPostsCount", 2] },
//           ],
//         },
//       },
//     },
//     {
//       $sort: { creatorScore: -1 },
//     },
//     {
//       $limit: 5,
//     },
//     {
//       $project: {
//         _id: 1,
//         name: 1,
//         email: 1,
//         image: 1,
//         bio: 1,
//         bannerImage: 1,
//         subscribersCount: 1,
//         recentPostsCount: 1,
//         totalPostsCount: 1,
//         creatorScore: 1,
//         subscriptionPlan: 1,
//         createdAt: 1,
//       },
//     },
//   ])

//   return allUsersWithStats
// }

// export const getDatabaseStats = async () => {
//   const totalUsers = await User.countDocuments()
//   const totalContents = await Content.countDocuments()
//   const usersWithPosts = await User.aggregate([
//     {
//       $lookup: {
//         from: "contents",
//         localField: "_id",
//         foreignField: "creator",
//         as: "posts",
//       },
//     },
//     {
//       $match: {
//         "posts.0": { $exists: true },
//       },
//     },
//     {
//       $count: "count",
//     },
//   ])
//   const usersWithSubscribers = await User.aggregate([
//     {
//       $match: {
//         $expr: { $gt: [{ $size: { $ifNull: ["$subscribers", []] } }, 0] },
//       },
//     },
//     {
//       $count: "count",
//     },
//   ])

//   return {
//     totalUsers,
//     totalContents,
//     usersWithPosts: usersWithPosts[0]?.count || 0,
//     usersWithSubscribers: usersWithSubscribers[0]?.count || 0,
//   }
// }

// export const findUserById = async (userId: string) => {
//   try {
//     await checkId(userId)
//     const id = await castId(userId)

//     return await errorHandling(
//       "badRequest.userID",
//       async () => {
//         const user = await User.findById(id)

//         return user
//       },
//       HTTP_STATUS.BAD_REQUEST,
//     )
//   } catch (error) {
//     return returnError(error)
//   }
// }

// export const getUsers = async (
//   search: string | null = null,
// ): Promise<
//   | { users: string }
//   | {
//       error: {
//         message: string
//         code: HttpStatusCode
//       }
//     }
// > => {
//   await getAccessHelper({
//     translation: "unauthorized.admin",
//     role: "ADMIN",
//     permissions: { user: ADMIN.statements.user },
//   })

//   await dbConnect()
//   const query: { name?: RegExp } = {}

//   if (search) {
//     query.name = new RegExp(search, "i")
//   }

//   const usersQuery = User.find(query)
//   const users: Users[] | (Users[] & { user: Users }) = await usersQuery

//   return { users: JSON.stringify(users) }
// }

// export const deleteUserById = async (
//   userId: string,
// ): Promise<
//   | { success: boolean; message: string }
//   | {
//       error: {
//         message: string
//         code: HttpStatusCode
//       }
//     }
// > => {
//   try {
//     await getAccessHelper({
//       translation: "unauthorized.admin",
//       role: "ADMIN",
//       permissions: { user: ADMIN.statements.user },
//     })
//     await checkId(userId)
//     await checkBanned(userId)

//     const res = await errorHandling(
//       "badRequest.userID",
//       async () => {
//         await auth.api.banUser({
//           body: {
//             userId: userId, // required
//             banReason: "Spamming",
//             banExpiresIn: 60 * 60 * 24 * 7,
//           },
//         })

//         return { success: true, message: "User deleted successfully" }
//       },
//       HTTP_STATUS.BAD_REQUEST,
//     )

//     return res
//   } catch (error) {
//     return returnError(error)
//   }
// }

// export const updateUserById: UpdateUserByIdType = async (id, data) => {
//   try {
//     await getAccessHelper({
//       translation: "unauthorized.admin",
//       role: "ADMIN",
//       permissions: { user: ADMIN.statements.user },
//     })

//     if (!id) {
//       return {
//         error: {
//           message: "User ID is required",
//           code: HTTP_STATUS.BAD_REQUEST,
//         },
//       }
//     }

//     await checkId(id.toString())
//     await checkIsBanned(id.toString())

//     const res = await errorHandling(
//       "badRequest.userID",
//       async () => {
//         const users: Users[] | null = await User.findByIdAndUpdate(id, data, {
//           new: true,
//           runValidators: true,
//         })

//         if (!users) {
//           throw new Error("User not found")
//         }

//         const stringifyUsers = JSON.stringify(users)

//         return {
//           success: true,
//           message: "User updated successfully",
//         }
//       },
//       HTTP_STATUS.BAD_REQUEST,
//     )

//     return res
//   } catch (error) {
//     return returnError(error)
//   }
// }

export const updateProfile = async (
  formData: FormData,
): Promise<
  | { success: boolean; message: string; user: Users }
  | {
      error: {
        message: string
        code: HttpStatusCode
      }
    }
> => {
  try {
    const userId = await getUserIdFromSession()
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

    const res = await errorHandling(
      "badRequest.userID",
      async () => {
        const user = await User.findByIdAndUpdate(userId, updateData, {
          new: true,
          runValidators: true,
        })

        if (!user) {
          throw new Error("User not found")
        }

        return {
          success: true,
          message: "Profil mis à jour avec succès",
          user: JSON.parse(JSON.stringify(user)),
        }
      },
      HTTP_STATUS.BAD_REQUEST,
    )

    return res
  } catch (error) {
    console.error("Error in updateProfile:", error)

    return returnError(error)
  }
}

enum DateEnum {
  "oneDay" = 60 * 60 * 24,
  "threeDay" = DateEnum.oneDay * 3,
  "week" = DateEnum.oneDay * 7,
  "month" = DateEnum.threeDay * 10,
  "year" = DateEnum.oneDay * 365,
  "forever" = -1,
}

// Todo: move this to /server service
export const banUserById: BanUserByIdType = async (
  userId,
  data,
): ApiResponseType => {
  try {
    await getAccessHelper({
      translation: "unauthorized.admin",
      role: "ADMIN",
      permissions: { user: ADMIN.statements.user },
    })
    await checkId(userId.toString())
    await checkIsBanned(userId.toString())

    const newBan = new Ban({
      _id: userId,
      bans: [
        {
          dateBan: new Date(),
          raison: data.reason || "none given",
          until:
            DateEnum[data.duration] === -1
              ? null
              : new Date(Date.now() + DateEnum[data.duration] * 1000),
        },
      ],
    })

    try {
      const res = await newBan.save()
      if (!res) {
        console.log("failed to ban user in OUR database")
        return {
          success: false,
          message: "Failed to ban user in OUR database",
        }
      }
    } catch (err) {
      console.log(err)
    }
    // Local ban
    const localDatabase = await errorHandling(
      "badRequest.userID",
      async () => {
        const res = await newBan.save()
        // Todo: move this out (add to dict, pass as args on errorHandling,return res )
        if (!res) {
          console.log("failed to ban user in OUR database")
          return {
            success: false,
            message: "Failed to ban user in OUR database",
          }
        }
        return { success: true, message: "User ban successfully" }
      },
      HTTP_STATUS.BAD_REQUEST,
    )
    if (!localDatabase?.success) {
      return localDatabase
    }
    await errorHandling(
      "badRequest.userID",
      async () => {
        await auth.api.banUser({
          body: {
            userId,
            banReason: data.reason,
            banExpiresIn: DateEnum[data.duration],
          },
          headers: await headers(),
        })

        return { success: true, message: "User ban successfully" }
      },
      HTTP_STATUS.BAD_REQUEST,
    )

    return { success: true, message: "User ban successfully" }
  } catch (error) {
    console.log("error", error)

    return returnError(error)
  }
}
