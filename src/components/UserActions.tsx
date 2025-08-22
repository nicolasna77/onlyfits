"use client"

import FollowButton from "@/components/FollowButton"
import Subscription from "@/components/subscription/Subscription"
import Unsubscription from "@/components/subscription/Unsubscription"
import { Button } from "@/components/ui/button"
import { useUserSubscription } from "@/hooks/useUserSubscription"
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

interface UserActionsProps {
  user: Creator & { _id: string }
  sessionUserId?: string
  initialIsFollowing?: boolean
}

export default function UserActions({
  user,
  sessionUserId,
  initialIsFollowing = false,
}: UserActionsProps) {
  const { subscriptionStatus, creatorPlan, loading, refresh } =
    useUserSubscription(user.id, sessionUserId, false)

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant={"outline"}>
        <Link href={`/chat/${user._id}`}>
          <MessageSquareTextIcon />
          <span>Contacter</span>
        </Link>
      </Button>
      {sessionUserId && (
        <>
          {!loading &&
            subscriptionStatus.isSubscribed &&
            subscriptionStatus.subscription && (
              <Unsubscription
                subscriptionId={subscriptionStatus.subscription._id}
                creatorName={user.name}
                onSuccess={refresh}
              />
            )}
          {!loading && !subscriptionStatus.isSubscribed && creatorPlan && (
            <Subscription
              creator={{
                id: user.id,
                name: user.name,
                profileImage: user.profileImage,
                bio: user.bio,
                profession: user.profession,
                subscribersCount: user.subscribersCount,
              }}
              plan={creatorPlan}
              onSuccess={refresh}
            />
          )}
        </>
      )}
      <FollowButton userId={user.id} initialIsFollowing={initialIsFollowing} />
    </div>
  )
}
