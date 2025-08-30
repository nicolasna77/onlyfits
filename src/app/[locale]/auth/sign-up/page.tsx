import AuthTabs from "@/components/auth/AuthTabs"
import type { NextPage } from "next"
import { Suspense } from "react"

const SignUpPage: NextPage = () => (
  <Suspense>
    <AuthTabs />
  </Suspense>
)

export default SignUpPage
