import { Suspense } from "react"
import ResetPasswordForm from "@/components/forms/ResetPasswordForm"
import Loading from "@/app/loading"

function ResetPasswordPageContent() {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Nouveau mot de passe</h1>
        <p className="text-muted-foreground">
          Choisissez un nouveau mot de passe sécurisé pour votre compte
        </p>
      </div>

      <ResetPasswordForm />
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ResetPasswordPageContent />
    </Suspense>
  )
}
