"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  CreditCard,
  ExternalLink,
} from "lucide-react"
import {
  createOnboardingLink,
  getConnectAccount,
  checkPaymentsEnabled,
  createLoginLink,
} from "@/app/actions/stripe-connect"

export default function PaymentsSettingsPage() {
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [onboardingLoading, setOnboardingLoading] = useState(false)
  const [dashboardLoading, setDashboardLoading] = useState(false)
  const [paymentsEnabled, setPaymentsEnabled] = useState(false)
  const [needsOnboarding, setNeedsOnboarding] = useState(true)
  const [accountDetails, setAccountDetails] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const success = searchParams.get("success")
  const refresh = searchParams.get("refresh")
  const checkPaymentStatus = async () => {
    try {
      console.log("🔍 Vérification du statut des paiements...")
      const result = await checkPaymentsEnabled()
      console.log("📋 Résultat de la vérification:", result)

      if (result.success) {
        setPaymentsEnabled(result.enabled)
        setNeedsOnboarding(result.needsOnboarding)

        console.log("✅ Paiements activés:", result.enabled)
        console.log("🚀 Besoin d'onboarding:", result.needsOnboarding)

        if (result.accountId) {
          console.log(
            "🔍 Récupération des détails du compte:",
            result.accountId,
          )
          const accountResult = await getConnectAccount(result.accountId)
          console.log("📋 Détails du compte:", accountResult)

          if (accountResult.success) {
            setAccountDetails(accountResult.account)
          }
        } else {
          console.log("❌ Aucun accountId trouvé")
        }
      } else {
        console.error("❌ Erreur lors de la vérification:", result.error)
        setError(result.error || "Erreur lors de la vérification")
      }
    } catch (err) {
      console.error("💥 Exception lors de la vérification:", err)
      setError("Erreur lors de la vérification des paiements")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkPaymentStatus()
  }, [])

  const handleStartOnboarding = async () => {
    setOnboardingLoading(true)
    setError(null)

    try {
      const result = await createOnboardingLink()

      if (result.success && result.url) {
        window.location.href = result.url
      } else {
        setError(
          result.error?.message ||
            "Erreur lors de la création du lien d'onboarding",
        )
      }
    } catch (err) {
      setError("Erreur lors de la création du lien d'onboarding")
    } finally {
      setOnboardingLoading(false)
    }
  }
  const handleOpenDashboard = async () => {
    setDashboardLoading(true)
    setError(null)

    try {
      // Récupérer d'abord l'accountId si on ne l'a pas
      let accountIdToUse = null
      console.log("🔍 AccountDetails:", accountDetails)

      if (accountDetails?.id) {
        accountIdToUse = accountDetails.id
        console.log(
          "✅ Utilisation de l'accountId depuis accountDetails:",
          accountIdToUse,
        )
      } else {
        console.log(
          "🔄 Récupération de l'accountId via checkPaymentsEnabled...",
        )
        const paymentStatus = await checkPaymentsEnabled()
        console.log("📋 PaymentStatus:", paymentStatus)

        if (paymentStatus.success && paymentStatus.accountId) {
          accountIdToUse = paymentStatus.accountId
          console.log("✅ AccountId récupéré:", accountIdToUse)
        } else {
          console.log("❌ Aucun accountId trouvé")
        }
      }

      console.log(
        "🚀 Création du lien de connexion avec accountId:",
        accountIdToUse,
      )
      const result = await createLoginLink(accountIdToUse)
      console.log("📋 Résultat du lien de connexion:", result)

      if (result.success && result.url) {
        window.open(result.url, "_blank")
      } else {
        setError(
          result.error?.message ||
            "Erreur lors de la création du lien de connexion",
        )
      }
    } catch (err) {
      console.error("Erreur dans handleOpenDashboard:", err)
      setError("Erreur lors de la création du lien de connexion")
    } finally {
      setDashboardLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Paiements</h1>
        <p className="text-muted-foreground">
          Configurez votre compte pour recevoir les paiements de vos abonnés
        </p>
      </div>

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Configuration terminée avec succès ! Vous pouvez maintenant recevoir
            des paiements.
          </AlertDescription>
        </Alert>
      )}

      {refresh && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Veuillez terminer la configuration de votre compte pour recevoir les
            paiements.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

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
        <CardContent className="space-y-4">
          {paymentsEnabled ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Paiements activés</span>
              </div>

              {accountDetails && (
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Pays: {accountDetails.country?.toUpperCase()}</p>
                  <p>
                    Devise: {accountDetails.default_currency?.toUpperCase()}
                  </p>
                  <p>
                    Paiements:{" "}
                    {accountDetails.charges_enabled
                      ? "✅ Activés"
                      : "❌ Désactivés"}
                  </p>
                  <p>
                    Virements:{" "}
                    {accountDetails.payouts_enabled
                      ? "✅ Activés"
                      : "❌ Désactivés"}
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleOpenDashboard}
                  disabled={dashboardLoading}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  {dashboardLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ExternalLink className="h-4 w-4" />
                  )}
                  Gérer le compte
                </Button>
                <Button
                  onClick={checkPaymentStatus}
                  disabled={loading}
                  variant="outline"
                  size="sm"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Rafraîchir"
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-600">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">
                  {needsOnboarding
                    ? "Configuration requise"
                    : "En attente d'activation"}
                </span>
              </div>

              <p className="text-sm text-muted-foreground">
                {needsOnboarding
                  ? "Vous devez configurer votre compte Stripe Connect pour recevoir les paiements de vos abonnés."
                  : accountDetails?.details_submitted
                    ? "Votre compte est en cours de vérification. Les paiements seront activés sous peu."
                    : "Votre compte existe mais la configuration n'est pas terminée. Finalisez la configuration pour pouvoir recevoir les paiements."}
              </p>

              <div className="flex gap-2">
                {needsOnboarding && (
                  <Button
                    onClick={handleStartOnboarding}
                    disabled={onboardingLoading}
                    className="flex-1"
                  >
                    {onboardingLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Configuration en cours...
                      </>
                    ) : (
                      "Configurer les paiements"
                    )}
                  </Button>
                )}

                {!needsOnboarding && accountDetails?.details_submitted && (
                  <Button
                    onClick={handleOpenDashboard}
                    disabled={dashboardLoading}
                    variant="outline"
                    className="flex items-center gap-2 flex-1"
                  >
                    {dashboardLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ExternalLink className="h-4 w-4" />
                    )}
                    Gérer le compte
                  </Button>
                )}
                
                {!needsOnboarding && !accountDetails?.details_submitted && (
                  <Button
                    onClick={handleStartOnboarding}
                    disabled={onboardingLoading}
                    className="flex-1"
                  >
                    {onboardingLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Finalisation en cours...
                      </>
                    ) : (
                      "Finaliser la configuration"
                    )}
                  </Button>
                )}

                <Button
                  onClick={checkPaymentStatus}
                  disabled={loading}
                  variant="outline"
                  size="sm"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Rafraîchir"
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800">Documents requis pour devenir créateur</CardTitle>
          <CardDescription className="text-blue-700">
            Préparez ces documents avant de commencer la configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">🆔 Pièce d'identité</h4>
              <ul className="text-xs text-blue-700 space-y-1">
                <li>• Carte d'identité française</li>
                <li>• Passeport valide</li>
                <li>• Permis de conduire</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">🏦 Informations bancaires</h4>
              <ul className="text-xs text-blue-700 space-y-1">
                <li>• RIB/IBAN de votre compte</li>
                <li>• Justificatif de domicile récent</li>
                <li>• Informations personnelles complètes</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Comment ça fonctionne ?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium text-xs">
              1
            </div>
            <div>
              <p className="font-medium">Vérification complète de votre identité</p>
              <p className="text-xs text-muted-foreground mt-1">
                Pièce d'identité, informations bancaires et justificatifs requis
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium text-xs">
              2
            </div>
            <p>Créez vos plans d'abonnement et définissez vos tarifs</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium text-xs">
              3
            </div>
            <p>
              Recevez automatiquement l'argent des abonnements directement sur
              votre compte
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
