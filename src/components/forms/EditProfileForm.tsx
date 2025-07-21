"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { Loader2, User } from "lucide-react"
import { useRouter } from "next/navigation"

const formSchema = z.object({
  username: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères")
    .regex(
      /^[a-zA-Z0-9_-\s]+$/,
      "Le nom ne peut contenir que des lettres, chiffres, espaces, tirets et underscores",
    ),
})

type FormValues = z.infer<typeof formSchema>

type EditProfileFormProps = {
  currentUsername: string
  onClose?: () => void
}

export default function EditProfileForm({
  currentUsername,
  onClose,
}: EditProfileFormProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: currentUsername,
    },
  })

  async function onSubmit(data: FormValues) {
    if (data.username === currentUsername) {
      toast.info("Aucun changement détecté")
      onClose?.()
      return
    }

    try {
      setLoading(true)

      const result = await authClient.updateUser({
        name: data.username,
      })

      if (result.error) {
        toast.error(result.error.message || "Erreur lors de la mise à jour")
        return
      }

      toast.success("Profil mis à jour avec succès !")
      router.refresh()
      onClose?.()
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Une erreur est survenue lors de la mise à jour")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <User className="size-5" />
          Modifier le profil
        </DialogTitle>
        <DialogDescription>
          Modifiez votre nom d&apos;utilisateur. Ce changement sera visible par
          tous les autres utilisateurs.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom d&apos;utilisateur</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Votre nom d'utilisateur"
                    {...field}
                    disabled={loading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={loading || !form.formState.isDirty}>
              {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
              Sauvegarder
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
