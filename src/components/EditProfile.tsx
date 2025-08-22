"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import { Pencil } from "lucide-react"
import EditProfileForm, {
  type EditProfileFormRef,
} from "@/components/forms/EditProfileForm"

type EditProfileDialogProps = {
  currentUsername: string
  currentBio?: string
  currentProfileImage?: string
  currentBannerImage?: string
}

import { useRef } from "react"

export default function EditProfile({
  currentUsername,
  currentBio,
  currentProfileImage,
  currentBannerImage,
}: EditProfileDialogProps) {
  const formRef = useRef<EditProfileFormRef>(null)

  return (
    <DialogForm
      trigger={
        <Button variant="outline">
          <Pencil className="size-4" />
          <span>Modifier</span>
        </Button>
      }
      title="Modifier le profil"
      description="Modifiez votre profil ici. Vous pouvez changer votre photo et définir un nom d'utilisateur."
      maxWidth="md"
      onSubmit={() => formRef.current?.handleSubmit()}
      loading={formRef.current?.loading || false}
    >
      {({ onClose }) => (
        <EditProfileForm
          currentUsername={currentUsername}
          currentBio={currentBio}
          currentProfileImage={currentProfileImage}
          currentBannerImage={currentBannerImage}
          onClose={onClose}
          ref={formRef}
        />
      )}
    </DialogForm>
  )
}
