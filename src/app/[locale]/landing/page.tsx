import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import HeroSection from "@/components/landing/sections/HeroSection"
import FeaturesSection from "@/components/landing/sections/FeaturesSection"
import CoachingSection from "@/components/landing/sections/CoachingSection"
import PricingSection from "@/components/landing/sections/PricingSection"
import TestimonialsSection from "@/components/landing/sections/TestimonialsSection"
import CTASection from "@/components/landing/sections/CTASection"

export default async function LandingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (session) {
    redirect("/")
  }

  return (
    <div className="min-h-screen mt-10 bg-background">
      <HeroSection />
      <FeaturesSection />
      <CoachingSection />
      <TestimonialsSection />
      <PricingSection />
      <CTASection />
    </div>
  )
}
