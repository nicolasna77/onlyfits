"use server"

import { auth } from "@/lib/auth"

export const signIn = async (email: string, password: string) => {
  const { error } = await auth.api.signInEmail({
    body: {
      email: email,
      password: password,
    },
  })
}

export const signUp = async (email: string, password: string, name: string) => {
  console.log("creating account")
  const { error } = await auth.api.signUpEmail({
    body: {
      email: email,
      password: password,
      name: name,
    },
  })
  console.log("accounted created")
}
