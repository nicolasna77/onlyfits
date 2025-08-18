"use client"

import dynamic from "next/dynamic"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"

import Tiptap from "@/components/Tiptap"
import { addContent } from "@/services/Content"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Suspense, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { authClient } from "@/lib/auth-client"

const formSchema = z.object({
  description: z
    .string()
    .min(1, "Le contenu est requis")
    .max(10000, "Le contenu ne peut pas dépasser 10000 caractères"),
  isPublic: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

type CreatePostFormProps = {
  onSuccess?: () => void
}

function CreatePostFormContent({ onSuccess }: CreatePostFormProps) {
  const [loading, setLoading] = useState(false)
  const [postContent, setPostContent] = useState("")
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      isPublic: true,
    },
  })

  async function onSubmit(data: FormValues) {
    console.log("🚀 Données du formulaire:", data)
    console.log("🔍 Type de data.description:", typeof data.description)
    console.log("🔍 Valeur de data.description:", data.description)
    console.log("🔍 Longueur de data.description:", data.description?.length)

    try {
      setLoading(true)

      // Validation côté client
      if (!data.description?.trim()) {
        console.error("❌ Validation échouée: description vide")
        toast.error("Le contenu est requis")
        return
      }

      console.log(
        "📤 Envoi vers addContent avec data:",
        JSON.stringify(data, null, 2),
      )

      const result = await addContent(data)

      console.log("📥 Réponse de addContent:", result)

      if (!result || ("error" in result && result.error)) {
        const errorMsg =
          result?.error?.message || "Une erreur inconnue est survenue"
        console.error("❌ Erreur du serveur:", result?.error)
        toast.error(errorMsg)
        return
      }

      console.log("✅ Succès!")
      toast.success("Contenu créé avec succès !")

      // Reset du formulaire
      form.reset()
      setPostContent("")

      onSuccess?.()
      router.refresh()
    } catch (error) {
      console.error("💥 Erreur catch:", error)
      toast.error("Une erreur est survenue lors de la création")
    } finally {
      setLoading(false)
    }
  }

  const hasContent = postContent

  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">Chargement...</div>
        </CardContent>
      </Card>
    )
  }

  if (!session) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Connectez-vous pour créer un post
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="">
        <div className="flex items-center">
          <Avatar>
            <AvatarImage src={session.user.image || undefined} />
            <AvatarFallback className="bg-primary/5">
              {session.user.name
                ?.split(" ")
                .map((name: string) => name[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
        </div>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="pb-2">
            {/* Contenu avec Tiptap */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Tiptap
                      content={field.value}
                      onChange={(html) => {
                        field.onChange(html)
                        setPostContent(html)
                      }}
                      placeholder="Quoi de neuf ?"
                      disabled={loading}
                      className="placeholder:text-muted-foreground focus-visible:ring-0"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>

          <CardFooter className="flex items-center justify-end pt-0">
            <div>
              <Button
                type="submit"
                disabled={loading || !hasContent}
                className="px-6"
              >
                {loading ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : null}
                Publier
              </Button>
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}

export default function CreatePostForm({ onSuccess }: CreatePostFormProps) {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <CreatePostFormContent onSuccess={onSuccess} />
    </Suspense>
  )
}
