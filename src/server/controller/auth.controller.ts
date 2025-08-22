import { signIn, signUp } from "@/server/dto/services/auth.service"
import type { SignInType, SignUpType } from "@/types/controllers/user"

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
    const e = error as Error

    return {
      success: false,
      message: e.message || "An unknown error has occurred.",
    }
  }
}

export { signInController as signIn, signUpController as signUp }
