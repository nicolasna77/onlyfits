import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function HowItWorks() {
  return (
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
            <p className="font-medium">
              Vérification complète de votre identité
            </p>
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
  )
}