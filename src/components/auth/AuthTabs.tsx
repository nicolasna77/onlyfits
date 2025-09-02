"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRouter, usePathname } from "next/navigation"
import SignInForm from "@/components/forms/SignInForm"
import SignUpForm from "@/components/forms/SignUpForm"
import GoogleSignInButton from "@/components/auth/GoogleSignInButton"

export default function AuthTabs() {
  const router = useRouter()
  const pathname = usePathname()
  const currentTab = pathname.includes("sign-up") ? "signup" : "signin"
  const handleTabChange = (value: string) => {
    if (value === "signin") {
      router.push("/auth/sign-in")
    } else if (value === "signup") {
      router.push("/auth/sign-up")
    }
  }

  return (
    <div className="w-full max-w-sm min-w-80 space-y-4">
      <GoogleSignInButton />
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Ou continuer avec
          </span>
        </div>
      </div>

      <Tabs
        aria-setsize={2}
        value={currentTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="signin">Connexion</TabsTrigger>
          <TabsTrigger value="signup">Inscription</TabsTrigger>
        </TabsList>
        <TabsContent value="signin" className="w-full">
          <SignInForm />
        </TabsContent>
        <TabsContent value="signup" className="w-full">
          <SignUpForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
