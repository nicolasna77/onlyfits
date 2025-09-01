import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"

export default function CTASection() {
  return (
    <section className="py-20 lg:py-32 bg-gradient-to-br from-primary/20 via-background to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-5xl font-bold tracking-tight">
                Prêt à monétiser votre{" "}
                <span className="text-primary">expertise</span> ?
              </h2>
              <p className="text-lg text-muted-foreground max-w-lg">
                Rejoignez les coachs qui génèrent déjà des revenus récurrents
                avec OnlyFits. Votre communauté d'abonnés vous attend.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button asChild size="lg" className="text-lg px-8">
                <Link href="/auth/sign-up">
                  Devenir créateur
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link href="/auth/sign-in">
                  Explorer les coachs
                </Link>
              </Button>
            </div>
            
            <div className="flex items-center justify-center lg:justify-start gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                ✨ <span>Inscription gratuite</span>
              </div>
              <div className="flex items-center gap-2">
                💰 <span>Revenus passifs</span>
              </div>
              <div className="flex items-center gap-2">
                🚀 <span>Commission 20%</span>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center">
            <img
              src="/business-plan.svg"
              alt="Atteindre ses objectifs"
              width={500}
              height={400}
              className="max-w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  )
}