"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import CreatePlanForm, {
  type CreatePlanFormRef,
} from "@/components/forms/CreatePlanForm"
import { useRef } from "react"
import { Plus } from "lucide-react"

type CreateSubscriptionProps = {
  userId?: string
  onSuccess?: () => void
}

export default function CreateSubscription({
  userId,
  onSuccess,
}: CreateSubscriptionProps) {
  const formRef = useRef<CreatePlanFormRef>(null)

  return (
    <DialogForm
      trigger={
        <Button className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
          <Plus className="size-4" />
          Ajouter un plan
        </Button>
      }
      title="Créer votre plan d'abonnement"
      description="Définissez votre plan d'abonnement pour monétiser votre contenu"
      maxWidth="lg"
      onSubmit={() => formRef.current?.handleSubmit()}
      loading={formRef.current?.loading || false}
      submitText="Cr�er le plan"
    >
      {({ onClose }) => (
        <CreatePlanForm
          userId={userId}
          onSuccess={onSuccess}
          onClose={onClose}
          ref={formRef}
        />
      )}
    </DialogForm>
  )
}
