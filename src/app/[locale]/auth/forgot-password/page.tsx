import ForgotPasswordForm from "@/components/forms/ForgotPasswordForm"
import type { NextPage } from "next"
import { Suspense } from "react"

const ForgotPasswordPage: NextPage = () => (
  <Suspense>
    <ForgotPasswordForm />
  </Suspense>
)

export default ForgotPasswordPage