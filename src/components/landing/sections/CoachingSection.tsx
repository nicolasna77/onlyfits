import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"

export default function CoachingSection() {
  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <img
              src="/presentation.svg"
              alt="Présentation professionnelle"
              width={500}
              height={400}
              className="max-w-full h-auto"
            />
          </div>

          <div className="order-1 lg:order-2 space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="text-sm font-medium bg-secondary text-secondary-foreground">
                Pour tous les experts
              </Badge>
              <h2 className="text-3xl lg:text-5xl font-bold tracking-tight text-foreground">
                Créez votre business{" "}
                <span className="text-primary">digital</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Transformez votre expertise professionnelle en source de revenus
                stable. Partagez vos connaissances et aidez vos abonnés dans
                leur domaine.
              </p>
            </div>

            <div className="space-y-4">
              <Card className="border-l-4 border-l-primary bg-card">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Contenu varié</h3>
                  <p className="text-muted-foreground">
                    Publiez vidéos, formations, PDF, consultations et tout type
                    de contenu professionnel.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-secondary bg-card">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Revenus automatiques</h3>
                  <p className="text-muted-foreground">
                    Recevez vos paiements automatiquement chaque mois grâce aux
                    abonnements récurrents.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-accent bg-card">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Communauté fidèle</h3>
                  <p className="text-muted-foreground">
                    Construisez une base d'abonnés engagés qui valorisent votre
                    expertise.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Button asChild size="lg" className="text-lg px-8 bg-primary text-primary-foreground">
              <Link href="/auth/sign-up">Devenir créateur</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
