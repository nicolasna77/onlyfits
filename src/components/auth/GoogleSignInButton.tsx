"use client"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { Loader2 } from "lucide-react"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export default function GoogleSignInButton() {
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl")
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl || "/",
      })
    } catch {
      setLoading(false)
      toast.error("Erreur lors de la connexion avec Google")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      size="lg"
      onClick={handleGoogleSignIn}
      disabled={loading}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin mr-2" />
      ) : (
        <Image
          src="/google.png"
          alt="Google"
          width={24}
          height={24}
          className="mr-2"
        />
      )}
      Continuer avec Google
    </Button>
  )
}
