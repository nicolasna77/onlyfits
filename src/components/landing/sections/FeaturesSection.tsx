import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Image from "next/image"

const features = [
  {
    title: "Contenu exclusif",
    description:
      "Créez et partagez du contenu premium (vidéos, formations, consultations) pour vos abonnés",
    illustration: "/presentation.svg",
  },
  {
    title: "Tarifs libres",
    description:
      "Vous fixez vos prix d'abonnement selon votre expertise et votre marché",
    illustration: "/revenue.svg",
  },
  {
    title: "Dashboard créateur",
    description:
      "Gérez vos contenus, visualisez vos abonnés et suivez vos revenus en temps réel",
    illustration: "/dashboard.svg",
  },
  {
    title: "Profil professionnel",
    description:
      "Créez votre vitrine avec bannière, bio, et aperçu de vos expertises",
    illustration: "/business-plan.svg",
  },
  {
    title: "Paiements automatiques",
    description:
      "Paiements sécurisés via Stripe avec gestion automatique des abonnements récurrents",
    illustration: "/analytics.svg",
  },
  {
    title: "Commission transparente",
    description:
      "OnlyFits prend 20% de commission, vous gardez 80% de vos revenus",
    illustration: "/revenue.svg",
  },
]

export default function FeaturesSection() {
  return (
    <section className="py-20 lg:py-32 bg-muted">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold tracking-tight text-foreground">
            Transformez votre expertise en revenus
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Que vous soyez coach sportif, médecin, avocat ou expert dans votre
            domaine, OnlyFits vous aide à monétiser vos connaissances.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="text-center bg-card border-border"
            >
              <CardHeader className="pb-4">
                <div className="w-32 h-32 mx-auto mb-4">
                  <Image
                    src={feature.illustration}
                    alt={feature.title}
                    width={128}
                    height={128}
                    className="w-full h-full object-contain"
                  />
                </div>
                <CardTitle className="text-xl text-card-foreground">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
