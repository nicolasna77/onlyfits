import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, CreditCard, UserCheck, Zap } from "lucide-react"

export default function HowItWorks() {
  const steps = [
    {
      id: 1,
      icon: UserCheck,
      title: "Vérification complète de votre identité",
      description:
        "Pièce d'identité, informations bancaires et justificatifs requis",
      color: "bg-primary/10 text-primary",
    },
    {
      id: 2,
      icon: CreditCard,
      title: "Créez vos plans d'abonnement et définissez vos tarifs",
      description: "Configuration flexible avec période d'essai optionnelle",
      color: "bg-accent/10 text-accent-foreground",
    },
    {
      id: 3,
      icon: Zap,
      title: "Recevez automatiquement l'argent des abonnements",
      description:
        "Virements automatiques directement sur votre compte bancaire",
      color: "bg-secondary/10 text-secondary-foreground",
    },
  ]

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="size-5 text-primary" />
          <CardTitle className="text-lg font-semibold">
            Comment ça fonctionne ?
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-0">
        {steps.map((step, index) => (
          <div key={step.id}>
            <div className="flex items-start gap-4 py-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                  <step.icon className="size-4 text-primary" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="font-medium text-sm leading-5">
                    {step.title}
                  </h4>
                  <Badge
                    variant="secondary"
                    className="text-xs font-medium flex-shrink-0"
                  >
                    Étape {step.id}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-5">
                  {step.description}
                </p>
              </div>
            </div>
            {index < steps.length - 1 && <Separator />}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
