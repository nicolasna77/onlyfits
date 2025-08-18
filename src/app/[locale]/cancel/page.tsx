"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { XCircle, Home, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function CancelPage() {
  const router = useRouter()

  const handleReturnHome = () => {
    router.push("/")
  }

  const handleGoBack = () => {
    router.back()
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <XCircle className="w-16 h-16 text-orange-500" />
          </div>
          <CardTitle className="text-2xl text-orange-600">
            Paiement annulé
          </CardTitle>
        </CardHeader>

        <CardContent className="text-center space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground">
              Votre paiement a été annulé. Aucun montant n&apos;a été débité.
            </p>

            <p className="text-sm text-muted-foreground">
              Vous pouvez reprendre votre abonnement à tout moment.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button onClick={handleGoBack} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retourner à l&apos;abonnement
            </Button>

            <Button
              variant="outline"
              onClick={handleReturnHome}
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              Retour à l&apos;accueil
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Besoin d&apos;aide ? Contactez notre support.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
