"use client"

import EditImageProfileForm from "./EditImageProfilForm"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { updateProfile } from "@/services/Users"
import { zodResolver } from "@hookform/resolvers/zod"
import { forwardRef, useImperativeHandle, useState } from "react"
import { useForm, type UseFormReturn } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const formSchema = z.object({
  username: z
    .string()
    .min(2, "Minimum 2 caractères")
    .max(50, "Maximum 50 caractères"),
  bio: z.string().max(180, "Maximum 180 caractères").optional(),
})

type FormValues = z.infer<typeof formSchema>

type EditProfileFormProps = {
  currentUsername: string
  currentBio?: string
  currentProfileImage?: string
  currentBannerImage?: string
  onClose?: () => void
}

export type EditProfileFormRef = {
  handleSubmit: () => Promise<void>
  loading: boolean
}

const useEditProfileForm = (props: EditProfileFormProps) => {
  const [loading, setLoading] = useState(false)
  const [profileImageUrl, setProfileImageUrl] = useState(
    props.currentProfileImage,
  )
  const [bannerImageUrl, setBannerImageUrl] = useState(props.currentBannerImage)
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
const EditProfileForm = forwardRef<EditProfileFormRef, EditProfileFormProps>(
  (props, ref) => {
    const {
      loading,
      form,
      onSubmit,
      profileImageUrl,
      bannerImageUrl,
      setProfileImageUrl,
      setBannerImageUrl,
    } = useEditProfileForm(props)

    useImperativeHandle(ref, () => ({
      handleSubmit: () => form.handleSubmit(onSubmit)(),
      loading,
    }))

    return (
      <>
        <EditImageProfileForm
          currentProfileImage={profileImageUrl}
          currentBannerImage={bannerImageUrl}
          onProfileImageUpdate={setProfileImageUrl}
          onBannerImageUpdate={setBannerImageUrl}
        />
        <ProfileFormFields form={form} loading={loading} />
      </>
    )
  },
)
const ProfileFormFields = ({
  form,
  loading,
}: {
  form: UseFormReturn<FormValues>
  loading: boolean
}) => (
  <Form {...form}>
    <form className="space-y-4">
      <FormField
        control={form.control}
        name="username"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nom d&apos;utilisateur</FormLabel>
            <FormControl>
              <Input
                placeholder="Nom d'utilisateur"
                disabled={loading}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="bio"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Biographie</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Écrivez quelques phrases sur vous"
                maxLength={180}
                disabled={loading}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </form>
  </Form>
)

EditProfileForm.displayName = "EditProfileForm"

export default EditProfileForm
