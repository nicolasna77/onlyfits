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
import { forwardRef, useImperativeHandle } from "react"
import { type UseFormReturn } from "react-hook-form"
import { useEditProfileForm, type FormValues } from "@/hooks/useEditProfileForm"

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
                onChange={(e) => {
                  // Limiter à 180 caractères même lors du collage
                  const value = e.target.value.slice(0, 180)
                  field.onChange(value)
                }}
              />
            </FormControl>
            <div className="flex justify-between">
              <FormMessage />
              <span className="text-xs text-muted-foreground">
                {field.value?.length || 0}/180
              </span>
            </div>
          </FormItem>
        )}
      />
    </form>
  </Form>
)

EditProfileForm.displayName = "EditProfileForm"

export default EditProfileForm
