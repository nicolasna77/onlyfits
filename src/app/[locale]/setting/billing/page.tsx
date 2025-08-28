import { Suspense } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Loader2, CreditCard } from "lucide-react"
import BillingStatusClient from "@/components/billing/BillingStatusClient"
import HowItWorks from "@/components/billing/HowItWorks"

interface BillingPageProps {
  searchParams: Promise<{
    success?: string
    refresh?: string
  }>
}

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const { success, refresh } = await searchParams

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Devenir créateur</h1>
        <p className="text-muted-foreground">
          Configurez votre compte pour pouvoir créer votre contenu monétisé et
          recevoir les paiements de vos abonnés
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Statut des paiements
          </CardTitle>
          <CardDescription>
            Gérez vos informations de paiement pour recevoir l'argent de vos
            abonnements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={
              <div className="min-h-32 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            }
          >
            <BillingStatusClient
              initialSuccess={success === "true"}
              initialRefresh={refresh === "true"}
            />
          </Suspense>
        </CardContent>
      </Card>

      <HowItWorks />
    </div>
  )
}
