import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import PlansManager from "@/components/plan/PlansManager"

export default async function PlansSettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user?.id) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Plan d'abonnement</h1>
        <p className="text-muted-foreground">
          Créez et gérez votre plan d'abonnement unique pour monétiser votre
          contenu
        </p>
      </div>

      <PlansManager userId={session?.user.id} isOwnProfile={true} />
    </div>
  )
}
