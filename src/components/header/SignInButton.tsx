import { useTranslations } from "next-intl"
import Link from "next/link"
import { buttonVariants } from "../ui/button"

const SignInButton = () => {
  const t = useTranslations("auth")

  return (
    <div className="flex gap-2">
      <Link
        href="/auth/sign-in"
        className={buttonVariants({ variant: "default" })}
      >
        {t("signIn")}
      </Link>
    </div>
  )
}

export default SignInButton
