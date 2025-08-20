/* eslint capitalized-comments: 0 */
"use client"

import { Button } from "@/components/ui/button"
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Users } from "@/models/User"
import { updateUserById } from "@/services/Users"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const formFieldList = [
  { name: "name", type: "text", label: "Name" },
  { name: "email", type: "email", label: "Email" },
  // { name: "profileImage", type: "url", label: "Profile Image" },
  { name: "role", type: "select", options: ["USER", "ADMIN"] },
  // { name: "bio", type: "textarea" },
  // { name: "bannerImage", type: "url" },
  // { name: "banReason", type: "text" },
  // { name: "banExpires", type: "date" },
]

const formSchema = z.object({
  email: z.string().email("Email invalide").optional(),
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(50, "Le nom est trop long")
    .optional(),
  // profileImage: z.string().url("URL de l'image invalide").optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
  // bio: z.string().max(200, "La bio est trop longue").optional(),
  // bannerImage: z.string().url("URL de la bannière invalide").optional(),
  // banReason: z
  //   .string()
  //   .max(200, "La raison du bannissement est trop longue")
  //   .optional(),
  // banExpires: z.date().optional(),
})

export type FormValues = z.infer<typeof formSchema>

type EditProfileFormProps = {
  defaultValues: Users
  onClose?: () => void
}

export default function UserForm({
  onClose,
  defaultValues,
}: EditProfileFormProps) {
  console.log("defaultValues", defaultValues)

  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: defaultValues.email || "",
      name: defaultValues.name || "",
      // profileImage: defaultValues.profileImage || "",
      role: defaultValues.role || "USER",
      // bio: defaultValues.bio || "",
      // bannerImage: defaultValues.bannerImage || "",
      // banReason: defaultValues.banReason || "",
      // banExpires: defaultValues.banExpires
      //   ? new Date(defaultValues.banExpires)
      //   : undefined,
    },
  })

  async function onSubmit(data: FormValues) {
    // if (data.username === currentUsername) {
    //   toast.info("Aucun changement détecté")
    //   onClose?.()
    //   return
    // }

    try {
      setLoading(true)

      // const result = await authClient.updateUser({
      //   name: data.username,
      // })

      await updateUserById(defaultValues._id, {
        email: data.email,
        name: data.name,
        // profileImage: data.profileImage,
        role: data.role,
        // bio: data.bio,
        // bannerImage: data.bannerImage,
        // banReason: data.banReason,
        // banExpires: data.banExpires,
      })

      // if (result.error) {
      //   toast.error(result.error.message || "Erreur lors de la mise à jour")
      //   return
      // }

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
          Modifier le user
        </DialogTitle>
        <DialogDescription>
          Modifiez votre nom d&apos;utilisateur. Ce changement sera visible par
          tous les autres utilisateurs.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {formFieldList.map((formField, key) => (
            <FormField
              key={key}
              control={form.control}
              name={formField.name as keyof FormValues}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{formField.label}</FormLabel>
                  {!(formField.type === "select") ? (
                    <FormControl>
                      <Input
                        placeholder="Votre nom d'utilisateur"
                        {...field}
                        disabled={loading}
                      />
                    </FormControl>
                  ) : (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a verified email to display" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {formField.options?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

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
