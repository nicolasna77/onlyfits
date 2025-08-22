"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import { UserPlus } from "lucide-react"
import SubscriptionForm, {
  type SubscriptionFormRef,
} from "@/components/forms/SubscriptionForm"
import { useRef, type ReactNode } from "react"

interface CreatorPlan {
  id: string
  plan: string
  name?: string
  status: string
  seats: number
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

interface Creator {
  id: string
  name: string
  profileImage?: string
  bio?: string
  profession?: string
  subscribersCount?: number
}

interface SubscriptionProps {
  creator: Creator
  plan: CreatorPlan
  children?: ReactNode
  onSuccess?: () => void
}

export default function Subscription({
  creator,
  plan,
  children,
  onSuccess,
}: SubscriptionProps) {
  const formRef = useRef<SubscriptionFormRef>(null)
  const getSubmitText = () => {
    if (formRef.current?.loading) {
      return "Traitement..."
    }

    if (plan.metadata?.hasTrial === "true") {
      return "Commencer l'essai gratuit"
    }

    const price = plan.metadata?.price || plan.price

    return `S'abonner pour ${price}€/mois`
  }

  return (
    <DialogForm
      trigger={
        children || (
          <Button className="gap-2">
            <UserPlus className="size-4" />
            S'abonner
          </Button>
        )
      }
      title={`S'abonner à ${creator.name}`}
      description="Soutenez ce créateur et accédez à son contenu exclusif"
      maxWidth="lg"
      onSubmit={() => formRef.current?.handleSubmit()}
      loading={formRef.current?.loading || false}
      submitText={getSubmitText()}
    >
      {({ onClose }) => (
        <SubscriptionForm
          creator={creator}
          plan={plan}
          onSuccess={onSuccess}
          onClose={onClose}
          ref={formRef}
        />
      )}
    </DialogForm>
  )
}
