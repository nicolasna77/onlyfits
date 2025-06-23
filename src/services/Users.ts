"use server"

import { auth } from "@/lib/auth"

export const signIn = async (email: string, password: string) => {
  try {
    await auth.api.signInEmail({
      body: {
        email: email,
        password: password,
      },
    })
  } catch (error) {
    throw new Error(
      `ERR_SIGN_UP_FAILED: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}

export const signUp = async (email: string, password: string, name: string) => {
  console.log("creating account")
  try {
    await auth.api.signUpEmail({
      body: {
        email: email,
        password: password,
        name: name,
      },
    })
  } catch (error) {
    throw new Error(
      `ERR_SIGN_UP_FAILED: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  console.log("accounted created")
}
