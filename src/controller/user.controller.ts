import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { returnError } from "@/lib/errorHandling"
import { checkId, getUserIdFromSession } from "@/lib/getAuthApiHelper"
import {
  deleteUserById,
  findUserById,
  getDatabaseStats,
  getTopUsers,
  getUsers,
  signIn,
  signUp,
  updateProfile,
  updateUserById,
} from "@/services/users.service"
import type {
  DeleteUserByIdType,
  FindUserByIdType,
  GetDatabaseStatsType,
  GetTopUsersType,
  GetUsersType,
  SignInType,
  SignUpType,
  UpdateProfileType,
  UpdateUserByIdType,
} from "@/types/controllers/user"
import mongoose from "mongoose"

const signInController: SignInType = async (email, password) => {
  try {
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    await signIn(email, password)

    return {
      success: true,
      message: "Signed in successfully",
    }
  } catch (error) {
    //  Todo: fix so its returnError
    // return returnError(error)

    const e = error as Error

    return {
      success: false,
      message: e.message || "An unknown error has occurred.",
    }
  }
}
const signUpController: SignUpType = async (email, password, name) => {
  try {
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    await signUp(email, password, name)

    return {
      success: true,
      message: "Signed in successfully",
    }
  } catch (error) {
    //  Todo: fix so its returnError
    // return returnError(error)

    const e = error as Error

    return {
      success: false,
      message: e.message || "An unknown error has occurred.",
    }
  }
}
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
    const res = await getUsers(search)

    
return res
  } catch (error) {
    return returnError(error)
  }
}
const deleteUserByIdController: DeleteUserByIdType = async (userId) => {
  try {
    await checkId(userId)
    const id = new mongoose.Types.ObjectId(userId)
    const { success } = await deleteUserById(id)

    return { success, message: "User deleted successfully" }
  } catch (error) {
    return returnError(error)
  }
}
const updateUserByIdController: UpdateUserByIdType = async (userId, data) => {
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
      message: "User updated successfully",
      users: updatedUser,
    }
  } catch (error) {
    return returnError(error)
  }
}
// Todo: pas compris la fonction, jvais juste faire le try catch ici. Il faut eventuellement traiter tous les donnes ici
const updateProfileController: UpdateProfileType = async (formdata) => {
  try {
    const userId = await getUserIdFromSession()
    const id = new mongoose.Types.ObjectId(userId)
    const { user } = await updateProfile(formdata, id)

    return {
      success: true,
      message: "Profil mis à jour avec succès",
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
  signInController as signIn,
  signUpController as signUp,
  updateProfileController as updateProfile,
  updateUserByIdController as updateUserById,
}
