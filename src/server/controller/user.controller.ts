import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { returnError } from "@/lib/errorHandling"
import { checkId, getUserIdFromSession } from "@/lib/getAuthApiHelper"
import type { UserDto } from "@/server/dto/UserDto"
import {
  deleteUserById,
  findUserById,
  getDatabaseStats,
  getTopUsers,
  getUsers,
  updateProfile,
  updateUserById,
} from "@/server/services/users.service"
import type {
  DeleteUserByIdType,
  FindUserByIdType,
  GetDatabaseStatsType,
  GetTopUsersType,
  GetUsersType,
  UpdateProfileType,
  UpdateUserByIdType,
} from "@/types/controllers/user"
import mongoose from "mongoose"
import { getTranslations } from "next-intl/server"

const getTopUsersController: GetTopUsersType = () => {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  return getTopUsers(thirtyDaysAgo)
}
const getDatabaseStatsController: GetDatabaseStatsType = () =>
  getDatabaseStats()
const findUserByIdController: FindUserByIdType = async (userId) => {
  try {
    await checkId(userId)
    const id = new mongoose.Types.ObjectId(userId)

    return findUserById(id)
  } catch (error) {
    return returnError(error)
  }
}
const getUsersController: GetUsersType = async (
  search: string | null = null,
) => {
  try {
    const query: { name?: RegExp } = {}

    if (search) {
      query.name = new RegExp(search, "i")
    }

    const res = await getUsers(query)

    return res
  } catch (error) {
    return returnError(error)
  }
}
const deleteUserByIdController: DeleteUserByIdType = async (userId) => {
  const t = await getTranslations("success")

  try {
    await checkId(userId)
    const id = new mongoose.Types.ObjectId(userId)
    const { success } = await deleteUserById(id)

    return { success, message: t("deleted.user") }
  } catch (error) {
    return returnError(error)
  }
}
const updateUserByIdController: UpdateUserByIdType = async (userId, data) => {
  const t = await getTranslations("success")

  try {
    await checkId(userId)
    const id = new mongoose.Types.ObjectId(userId)

    if (!id) {
      return {
        error: {
          message: "User ID is required",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    const [updatedUser] = await updateUserById(id, data)

    return {
      success: true,
      message: t("user.updated"),
      users: updatedUser,
    }
  } catch (error) {
    return returnError(error)
  }
}
const updateProfileController: UpdateProfileType = async (formData) => {
  const t = await getTranslations("success")

  try {
    const userId = await getUserIdFromSession()
    const id = new mongoose.Types.ObjectId(userId)
    const updateData: Partial<UserDto> = {
      userId: id,
      name: formData.get("name") as string,
      bio: formData.get("bio") as string,
      profileImage: formData.get("profileImage") as File,
      bannerImage: formData.get("profileImage") as File,
    }
    const { user } = await updateProfile(updateData)

    return {
      success: true,
      message: t("user.updated"),
      user,
    }
  } catch (error) {
    console.error("Error in updateProfile:", error)

    return returnError(error)
  }
}

export {
  deleteUserByIdController as deleteUserById,
  findUserByIdController as findUserById,
  getDatabaseStatsController as getDatabaseStats,
  getTopUsersController as getTopUsers,
  getUsersController as getUsers,
  updateProfileController as updateProfile,
  updateUserByIdController as updateUserById,
}
