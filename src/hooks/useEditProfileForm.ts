import { useState } from "react"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { z } from "zod"
import { updateProfile } from "@/services/Users"

const formSchema = z.object({
  username: z
    .string()
    .min(2, "Minimum 2 caractères")
    .max(50, "Maximum 50 caractères"),
  bio: z.string().max(180, "Maximum 180 caractères").optional(),
})

type FormValues = z.infer<typeof formSchema>

type UseEditProfileFormProps = {
  currentUsername: string
  currentBio?: string
  currentProfileImage?: string
  currentBannerImage?: string
  onClose?: () => void
}

export const useEditProfileForm = (props: UseEditProfileFormProps) => {
  const [loading, setLoading] = useState(false)
  const [profileImageUrl, setProfileImageUrl] = useState(
    props.currentProfileImage,
  )
  const [bannerImageUrl, setBannerImageUrl] = useState(props.currentBannerImage)
  const router = useRouter()
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: props.currentUsername,
      bio: props.currentBio,
    },
  })
  const onSubmit = async (data: FormValues) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("name", data.username)

      if (data.bio) {
        formData.append("bio", data.bio)
      }

      const result = await updateProfile(formData)

      if ("error" in result) {
        toast.error(result.error.message || "Erreur lors de la mise à jour")

        return
      }

      toast.success("Profil mis à jour !")
      router.refresh()
      props.onClose?.()
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    form,
    onSubmit,
    profileImageUrl,
    bannerImageUrl,
    setProfileImageUrl,
    setBannerImageUrl,
  }
}

export type { FormValues }
