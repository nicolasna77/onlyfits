"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Home, User } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

export default function SuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simuler un petit délai pour montrer l'animation
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  const handleReturnHome = () => {
    router.push('/')
  }

  const handleViewProfile = () => {
    router.push('/profile')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Traitement de votre paiement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <CheckCircle className="w-16 h-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-green-600">
            Paiement réussi !
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground">
              Votre abonnement a été activé avec succès.
            </p>
            
            {sessionId && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">
                  ID de session: {sessionId}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Badge variant="default" className="bg-green-500">
              Abonnement actif
            </Badge>
            <p className="text-sm text-muted-foreground">
              Vous pouvez maintenant accéder à tout le contenu exclusif !
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button onClick={handleReturnHome} className="w-full">
              <Home className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleViewProfile}
              className="w-full"
            >
              <User className="w-4 h-4 mr-2" />
              Voir mon profil
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Un email de confirmation vous sera envoyé sous peu.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}