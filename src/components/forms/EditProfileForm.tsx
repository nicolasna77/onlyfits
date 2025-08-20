"use client"

import ImageUploader from "@/components/ImageUploader"
import { Button } from "@/components/ui/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCharacterLimit } from "@/hooks/use-character-limit"
import { updateProfile } from "@/services/Users"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckIcon, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useId, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const formSchema = z.object({
  username: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères")
    .regex(
      /^[a-zA-Z0-9_-\s]+$/,
      "Le nom ne peut contenir que des lettres, chiffres, espaces, tirets et underscores",
    ),
  bio: z
    .string()
    .max(180, "La biographie ne peut pas dépasser 180 caractères")
    .optional(),
})

type FormValues = z.infer<typeof formSchema>

type EditProfileFormProps = {
  currentUsername: string
  currentBio?: string
  currentProfileImage?: string
  currentBannerImage?: string
  onClose?: () => void
}

export default function EditProfileForm({
  currentUsername,
  currentBio = "",
  currentProfileImage = "",
  currentBannerImage = "",
  onClose,
}: EditProfileFormProps) {
  const id = useId()
  const [loading, setLoading] = useState(false)
  const [profileImageUrl, setProfileImageUrl] = useState(currentProfileImage)
  const [bannerImageUrl, setBannerImageUrl] = useState(currentBannerImage)
  const router = useRouter()
  const maxLength = 180
  const {
    value: bioValue,
    characterCount,
    handleChange: handleBioChange,
    maxLength: limit,
  } = useCharacterLimit({
    maxLength,
    initialValue: currentBio,
  })
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: currentUsername,
      bio: currentBio,
    },
  })

  async function onSubmit(data: FormValues) {
    const hasChanges =
      data.username !== currentUsername || data.bio !== currentBio

    if (!hasChanges) {
      toast.info("Aucun changement détecté")
      onClose?.()

      return
    }

    try {
      setLoading(true)

      const formData = new FormData()

      if (data.username) {
        formData.append("name", data.username)
      }

      if (data.bio) {
        formData.append("bio", data.bio)
      }

      const result = await updateProfile(formData)

      if ("error" in result) {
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
      <DialogHeader className="contents space-y-0 text-left">
        <DialogTitle>Modifier le profil</DialogTitle>
      </DialogHeader>
      <DialogDescription className="sr-only">
        Modifiez votre profil ici. Vous pouvez changer votre photo et définir un
        nom d&sop;utilisateur.
      </DialogDescription>
      <div className="overflow-y-auto">
        {/* Profile Banner */}
        <ImageUploader
          imageType="banner"
          currentImageUrl={bannerImageUrl}
          onImageUpdate={(newUrl) => {
            setBannerImageUrl(newUrl)
            router.refresh()
          }}
          size="md"
        />

        {/* Avatar */}
        <div className="-mt-10 px-6">
          <ImageUploader
            imageType="avatar"
            currentImageUrl={profileImageUrl}
            onImageUpdate={(newUrl) => {
              setProfileImageUrl(newUrl)
              router.refresh()
            }}
            size="md"
          />
        </div>

        <div className="px-6 pt-4 pb-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="*:not-first:mt-2">
              <Label htmlFor={`${id}-username`}>Nom d&sop;utilisateur</Label>
              <div className="relative">
                <Input
                  id={`${id}-username`}
                  className="peer pe-9"
                  placeholder="Nom d'utilisateur"
                  {...form.register("username")}
                  disabled={loading}
                  type="text"
                  required
                />
                <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center pe-3 peer-disabled:opacity-50">
                  <CheckIcon
                    size={16}
                    className="text-emerald-500"
                    aria-hidden="true"
                  />
                </div>
              </div>
              {form.formState.errors.username && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.username.message}
                </p>
              )}
            </div>

            <div className="*:not-first:mt-2">
              <Label htmlFor={`${id}-bio`}>Biographie</Label>
              <Textarea
                id={`${id}-bio`}
                placeholder="Écrivez quelques phrases sur vous"
                value={bioValue}
                maxLength={maxLength}
                onChange={(e) => {
                  handleBioChange(e)
                  form.setValue("bio", e.target.value)
                }}
                disabled={loading}
                aria-describedby={`${id}-description`}
              />
              <p
                id={`${id}-description`}
                className="text-muted-foreground mt-2 text-right text-xs"
                role="status"
                aria-live="polite"
              >
                <span className="tabular-nums">{limit - characterCount}</span>{" "}
                caractères restants
              </p>
              {form.formState.errors.bio && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.bio.message}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <DialogFooter className="border-t px-6 py-4">
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Annuler
          </Button>
        </DialogClose>
        <Button
          type="button"
          onClick={form.handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
          Sauvegarder
        </Button>
      </DialogFooter>
    </>
  )
}
