import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-foreground">
                Monétisez votre <span className="text-primary">expertise</span>
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground max-w-lg">
                OnlyFits : la plateforme d'abonnement pour tous les créateurs de
                contenu. Fixez vos prix, créez du contenu exclusif et générez
                des revenus récurrents.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button asChild size="lg" className="text-lg px-8 bg-primary text-primary-foreground">
                <Link href="/auth/sign-up">Devenir créateur</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="text-lg px-8 border-primary text-primary bg-background"
              >
                <Link href="/auth/sign-in">Explorer les créateurs</Link>
              </Button>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Commission 20%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Abonnements récurrents</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Contenu exclusif</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Image
              src="/business-plan.svg"
              alt="Plan business"
              width={500}
              height={400}
              className="max-w-full h-auto"
              unoptimized
            />
          </div>
        </div>
      </div>
    </section>
  )
}
