import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import PlansManager from "@/components/plan/PlansManager"

export default async function PlansSettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user?.id) {
    redirect("/auth/login")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Plans d'abonnement</h1>
        <p className="text-muted-foreground">
          Gérez vos plans d'abonnement pour monétiser votre contenu
        </p>
      </div>

      <PlansManager userId={session.user.id} isOwnProfile={true} />
    </div>
  )
}