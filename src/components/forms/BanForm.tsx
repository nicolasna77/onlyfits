/* eslint-disable max-lines-per-function */
/* eslint-disable capitalized-comments */
/* eslint-disable max-lines */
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
import { toast } from "sonner"
import { Loader2, User } from "lucide-react"
import { useRouter } from "next/navigation"
import type { Users } from "@/models/User"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ApiResponseType } from "@/types/api"
import type { FormUserType } from "@/types/user"

// const formFieldList = [
//   { name: "name", type: "text", label: "Name" },
//   { name: "email", type: "email", label: "Email" },
//   { name: "role", type: "select", options: ["USER", "ADMIN"] },
// ]

// const formSchema = z.object({
//   email: z.string().email("Email invalide").optional(),
//   name: z
//     .string()
//     .min(1, "Le nom est requis")
//     .max(50, "Le nom est trop long")
//     .optional(),
//   role: z.enum(["USER", "ADMIN"]).optional(),
// })

type Props = {
  defaultValues: Users
  onClose?: () => void
  formFieldList: (
    | {
        name: string
        type: string
        label: string
        options?: undefined
      }
    | {
        name: string
        type: string
        options: readonly string[]
        label?: undefined
      }
  )[]
  formSchema: z.ZodObject<z.ZodRawShape, z.UnknownKeysParam, z.ZodTypeAny>
  formSubmit: (formValues: FormUserType) => ApiResponseType
}

export default function BanForm({
  onClose,
  defaultValues,
  formFieldList,
  formSchema,
  formSubmit,
}: Props) {
  type FormValues = z.infer<typeof formSchema>

  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: defaultValues.email || "",
      name: defaultValues.name || "",
      role: defaultValues.role || "USER",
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

      await formSubmit(data)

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
              name={formField.name}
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
