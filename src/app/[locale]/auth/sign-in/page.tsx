import SignInForm from "@/components/forms/SignInForm"
import type { NextPage } from "next"
import { Suspense } from "react"

const SignInPage: NextPage = () => (
  <Suspense>
    <SignInForm />
  </Suspense>
)

export default SignInPage
