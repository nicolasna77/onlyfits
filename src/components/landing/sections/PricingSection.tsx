import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Check } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const plans = [
  {
    name: "Utilisateur",
    description: "Pour découvrir les coachs",
    price: "Gratuit",
    period: "",
    features: [
      "Navigation sur la plateforme",
      "Découverte des créateurs",
      "Aperçu des contenus",
      "Création de compte",
    ],
    popular: false,
  },
  {
    name: "Abonné",
    description: "Accès au contenu premium",
    price: "Prix libre",
    period: "fixé par le créateur",
    features: [
      "Abonnement aux créateurs",
      "Accès contenu exclusif",
      "Formations et consultations",
      "Interaction directe",
      "Support communautaire",
    ],
    popular: true,
  },
  {
    name: "Créateur",
    description: "Monétisez votre expertise",
    price: "20%",
    period: "de commission",
    features: [
      "Création de contenu premium",
      "Gestion des abonnements",
      "Dashboard revenus",
      "Upload vidéos/PDF illimité",
      "Page profil personnalisée",
      "Paiements automatiques",
    ],
    popular: false,
  },
]

export default function PricingSection() {
  return (
    <section className="py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-5xl font-bold tracking-tight">
                Un modèle simple et transparent
              </h2>
              <p className="text-lg text-muted-foreground">
                Créateurs : vous fixez vos tarifs librement selon votre
                expertise. Utilisateurs : accédez au contenu premium au prix
                choisi par chaque créateur.
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <Image
              src="/revenue.svg"
              alt="Plans d'abonnement"
              width={400}
              height={300}
              className="max-w-full h-auto"
              unoptimized
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative ${plan.popular ? "border-primary shadow-lg scale-105" : ""}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                  Le plus populaire
                </Badge>
              )}

              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription className="text-base">
                  {plan.description}
                </CardDescription>
                <div className="flex items-baseline justify-center space-x-1 mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li
                      key={featureIndex}
                      className="flex items-center space-x-3"
                    >
                      <Check className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`w-full ${plan.popular ? "" : "variant-outline"}`}
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                >
                  <Link href="/auth/sign-up">
                    {plan.name === "Utilisateur"
                      ? "Commencer gratuitement"
                      : plan.name === "Abonné"
                        ? "S'abonner aux coachs"
                        : "Devenir créateur"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
