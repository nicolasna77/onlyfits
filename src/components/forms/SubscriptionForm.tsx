"use client"

import { Crown } from "lucide-react"
import { forwardRef, useImperativeHandle } from "react"
import { useSubscription } from "@/hooks/useSubscription"
import AvatarUser from "../AvatarUserClient"
import CreatorPlanItem from "../plan/CreatorPlanItem"

interface CreatorPlan {
  id: string
  plan: string
  status: string
  seats: number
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

interface SubscriptionFormProps {
  creator: Creator
  plan: CreatorPlan
  onSuccess?: () => void
  onClose?: () => void
}

export interface SubscriptionFormRef {
  handleSubmit: () => Promise<void>
  loading: boolean
}

const SubscriptionForm = forwardRef<SubscriptionFormRef, SubscriptionFormProps>(
  ({ creator, plan, onSuccess, onClose }, ref) => {
    const { loading, handleSubscribe } = useSubscription({
      creatorId: creator.id,
      planName: plan.plan,
      onSuccess,
      onClose,
    })

    useImperativeHandle(ref, () => ({
      handleSubmit: handleSubscribe,
      loading,
    }))

    return (
      <div className="space-y-6 px-6 pt-4 pb-6">
        <div className="flex items-center gap-4">
          <AvatarUser user={creator} />
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{creator.name}</h3>
            {creator.profession && (
              <p className="text-sm text-muted-foreground font-medium">
                {creator.profession}
              </p>
            )}
            {creator.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {creator.bio}
              </p>
            )}
          </div>
        </div>
        <CreatorPlanItem plan={plan} isOwnProfile={false} />
        <div className="space-y-2">
          <h5 className="font-medium text-sm">Ce que vous obtenez :</h5>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Crown className="size-3 text-primary" />
              Accès aux contenus exclusifs
            </li>
            <li className="flex items-center gap-2">
              <Crown className="size-3 text-primary" />
              Support prioritaire du créateur
            </li>
          </ul>
        </div>
      </div>
    )
  },
)

SubscriptionForm.displayName = "SubscriptionForm"

export default SubscriptionForm
