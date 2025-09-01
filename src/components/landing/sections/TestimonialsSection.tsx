import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Dr. Marie Dubois",
    role: "Médecin nutritionniste",
    avatar: "/avatars/marie.jpg",
    content: "OnlyFits m'a permis de partager mon expertise médicale avec une communauté engagée. Je fixe mes tarifs et génère des revenus complémentaires.",
    rating: 5,
  },
  {
    name: "Maître Thomas Martin",
    role: "Avocat en droit immobilier",
    avatar: "/avatars/thomas.jpg",
    content: "Grâce à OnlyFits, je propose des formations juridiques à mes clients. La plateforme simplifie la gestion des abonnements.",
    rating: 5,
  },
  {
    name: "Sarah Johnson",
    role: "Coach sportif certifiée",
    avatar: "/avatars/sarah.jpg",
    content: "La plateforme parfaite pour monétiser mes programmes d'entraînement. Mes abonnés adorent le contenu exclusif que je propose.",
    rating: 5,
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold tracking-tight">
            Ce que dit notre communauté
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez les témoignages de nos membres qui ont transformé leur approche du fitness
            grâce à OnlyFits.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-0 shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                
                <blockquote className="text-muted-foreground leading-relaxed">
                  "{testimonial.content}"
                </blockquote>
                
                <div className="flex items-center space-x-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}