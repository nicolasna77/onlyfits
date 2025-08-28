"use client"

import FollowButton from "@/components/FollowButton"
import RestoreSubscriptionButton from "@/components/RestoreSubscriptionButton"
import Subscription from "@/components/subscription/Subscription"
import Unsubscription from "@/components/subscription/Unsubscription"
import { Button } from "@/components/ui/button"
import type { Plans } from "@/models/Plan"
import { MessageSquareTextIcon } from "lucide-react"
import Link from "next/link"

interface Creator {
  id: string
  name: string
  profileImage?: string
  bio?: string
  profession?: string
  subscribersCount?: number
}

interface SubscriptionStatus {
  isSubscribed: boolean
  subscription?: {
    _id: string
    plan: Plans
    status: string
    cancelAtPeriodEnd?: boolean
  }
}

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
}

interface UserActionsProps {
  user: Creator & { _id: string }
  sessionUserId?: string
  initialIsFollowing?: boolean
  subscriptionStatus?: SubscriptionStatus
  creatorPlan?: CreatorPlan | null
  loading?: boolean
  onRefresh?: () => void
}

export default function UserActions({
  user,
  sessionUserId,
  initialIsFollowing = false,
  subscriptionStatus = { isSubscribed: false },
  creatorPlan = null,
  loading = false,
  onRefresh,
}: UserActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <Button asChild variant={"outline"}>
        <Link href={`/chat/${user._id}`}>
          <MessageSquareTextIcon />
          <span>Contacter</span>
        </Link>
      </Button>
      {sessionUserId && !loading && (
        <>
          {subscriptionStatus.isSubscribed &&
            subscriptionStatus.subscription &&
            !subscriptionStatus.subscription.cancelAtPeriodEnd && (
              <Unsubscription
                subscriptionId={subscriptionStatus.subscription._id || subscriptionStatus.subscription.id}
                creatorName={user.name}
                onSuccess={onRefresh}
              />
            )}
          {subscriptionStatus.isSubscribed &&
            subscriptionStatus.subscription?.cancelAtPeriodEnd && (
              <RestoreSubscriptionButton
                subscriptionId={subscriptionStatus.subscription._id || subscriptionStatus.subscription.id}
                onRefresh={onRefresh}
              />
            )}
          {!subscriptionStatus.isSubscribed && creatorPlan && (
            <Subscription
              creator={user}
              plan={creatorPlan}
              onSuccess={onRefresh}
            />
          )}
        </>
      )}
      <FollowButton userId={user.id} initialIsFollowing={initialIsFollowing} />
    </div>
  )
}
