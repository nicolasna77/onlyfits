"use client"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import type { FunctionComponent } from "react"

const SignOutButton: FunctionComponent = () => {
  const router = useRouter()
  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {},
    })
    router.refresh()
  }

  return (
    <DropdownMenuItem
      variant="destructive"
      onClick={handleSignOut}
      className="flex items-center gap-2"
    >
      <LogOut className="size-4" />
      <span>Déconnexion</span>
    </DropdownMenuItem>
  )
}

export default SignOutButton
