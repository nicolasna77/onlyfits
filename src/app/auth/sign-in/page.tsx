import SignInForm from "@/components/forms/SignInForm"
import { Suspense } from "react"

const SignInPage = () => {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  )
}

export default SignInPage
