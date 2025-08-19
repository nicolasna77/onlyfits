"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import AvatarUser from "../AvatarUser"
import { cn } from "@/lib/utils"

const formSchema = z.object({
  description: z
    .string()
    .min(1, "Le contenu est requis")
    .max(50000, "Le contenu ne peut pas dépasser 50000 caractères"), // Augmenté pour gérer les images compressées
  isPublic: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

interface CreatePostFormProps {
  session: Session | null
  onSuccess?: () => void
}

function CreatePostForm({ session, onSuccess }: CreatePostFormProps) {
  const [loading, setLoading] = useState(false)
  const [postContent, setPostContent] = useState("")
  const [showTiptap, setShowTiptap] = useState(false)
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

      const result = await addContent(data)

      if (!result || ("error" in result && result.error)) {
        const errorMsg =
          result?.error?.message || "Une erreur inconnue est survenue"
        console.error("❌ Erreur du serveur:", result?.error)
        toast.error(errorMsg)
        return
      }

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
    <Card className="w-full">
      <CardContent>
        <div className="flex gap-3 w-full">
          <div className="flex-shrink-0 pt-1">
            <AvatarUser user={session?.user} className="h-10 w-10" />
          </div>
          <div className="flex-1 min-w-0">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        {!showTiptap ? (
                          <div
                            onClick={() => setShowTiptap(true)}
                            className="min-h-[80px] w-full rounded-lg border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-text hover:border-border/60 transition-all duration-200 flex items-start"
                          >
                            <span className="text-muted-foreground text-base">
                              Quoi de neuf ?
                            </span>
                          </div>
                        ) : (
                          <Tiptap
                            content={field.value}
                            onChange={(html) => {
                              field.onChange(html)
                              setPostContent(html)
                            }}
                            placeholder="Quoi de neuf ?"
                            disabled={loading}
                            className={cn("w-full rounded-lg", {
                              "border-destructive focus-within:border-destructive":
                                form.formState.errors.description,
                            })}
                          />
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {showTiptap && (
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowTiptap(false)
                          form.setValue("description", "")
                          setPostContent("")
                        }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        Annuler
                      </Button>
                    </div>
                    <Button
                      type="submit"
                      disabled={loading || !hasContent}
                      size="sm"
                      className="px-4"
                    >
                      {loading ? (
                        <Loader2 className="size-4 mr-2 animate-spin" />
                      ) : null}
                      Publier
                    </Button>
                  </div>
                )}
              </form>
            </Form>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default CreatePostForm
