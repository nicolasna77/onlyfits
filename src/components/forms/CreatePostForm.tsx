"use client"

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
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import type { Session } from "@/lib/auth"

const formSchema = z.object({
  description: z
    .string()
    .min(1, "Le contenu est requis")
    .max(10000, "Le contenu ne peut pas dépasser 10000 caractères"),
  isPublic: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

interface CreatePostFormProps {
  session?: Session | null
  onSuccess?: () => void
}

function CreatePostForm({ session, onSuccess }: CreatePostFormProps) {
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

  return (
    <Card>
      <CardHeader className="">
        <div className="flex items-center">
          <Avatar>
            <AvatarImage src="/default-avatar.png" />
            <AvatarFallback className="bg-primary/5 text-primary font-medium">
              {session?.user.name}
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

export default CreatePostForm
