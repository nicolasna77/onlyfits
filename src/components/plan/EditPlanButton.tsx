"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import EditPlanForm, {
  type EditPlanFormRef,
} from "@/components/forms/EditPlanForm"
import { Edit } from "lucide-react"
import { useRef } from "react"

interface SubscriptionPlan {
  id: string
  plan: string
  name?: string
  status: string
  seats?: number
  price?: string
  description?: string
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
  createdAt?: string
}

interface EditPlanProps {
  plan: SubscriptionPlan
  onSuccess?: () => void
}

export default function EditPlanButton({ plan, onSuccess }: EditPlanProps) {
  const formRef = useRef<EditPlanFormRef>(null)

  return (
    <DialogForm
      trigger={
        <Button variant="outline" size="sm" className="w-full sm:w-auto">
          <Edit className="size-4" />
          <span className="ml-2 sm:hidden">Modifier</span>
        </Button>
      }
      title="Modifier le plan"
      description="Modifiez les détails de votre plan d'abonnement"
      maxWidth="lg"
      onSubmit={() => formRef.current?.handleSubmit()}
      loading={formRef.current?.loading || false}
      submitText="Sauvegarder"
      cancelText="Annuler"
    >
      {({ onClose }) => (
        <EditPlanForm
          plan={plan}
          onSuccess={onSuccess}
          onClose={onClose}
          ref={formRef}
        />
      )}
    </DialogForm>
  )
}
