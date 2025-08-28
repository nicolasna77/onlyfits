"use client"

import AvatarUser from "@/components/AvatarUser"
import EditProfile from "@/components/EditProfile"
import ShareProfilePopup from "@/components/ShareProfilePopup"
import UserActions from "@/components/UserActions"
import UserInfoStats from "@/components/UserInfoStats"
import { getFollowersCount, getFollowingCount } from "@/services/Follow"
import Image from "next/image"
import { useEffect, useState } from "react"

interface User {
  id: string
  name: string
  _id: string
  image?: string
  profileImage?: string
  bio?: string
  profession?: string
  subscribersCount?: number
  bannerImage?: string
}

interface UserInfoProps {
  user: User
  sessionUserId?: string
  postsCount: number
  initialIsFollowing?: boolean
}

export default function UserInfo({
  user,
  sessionUserId,
  postsCount,
  initialIsFollowing = false,
}: UserInfoProps) {
  const [followersCount, setFollowersCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [subscriptionStatus, setSubscriptionStatus] = useState({ isSubscribed: false })
  const [creatorPlan, setCreatorPlan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [followersResult, followingResult] = await Promise.all([
          getFollowersCount(user.id),
          getFollowingCount(user.id),
        ])
        const followers =
          "success" in followersResult && followersResult.success
            ? followersResult.count
            : 0
        const following =
          "success" in followingResult && followingResult.success
            ? followingResult.count
            : 0

        setFollowersCount(followers)
        setFollowingCount(following)

        // Récupérer les données d'abonnement si on regarde le profil de quelqu'un d'autre
        if (sessionUserId && sessionUserId !== user.id) {
          try {
            const { isUserSubscribedToCreator } = await import("@/services/Subscription")
            const subResult = await isUserSubscribedToCreator(user.id)
            
            if (subResult.success) {
              setSubscriptionStatus({
                isSubscribed: subResult.isSubscribed,
                subscription: subResult.subscription
              })
            }

            const { getPlansByCreator } = await import("@/services/Plan")
            const planResult = await getPlansByCreator(user.id)
            
            if (planResult.success && planResult.plans?.length > 0) {
              setCreatorPlan(planResult.plans[0])
            }
          } catch (error) {
            console.error("Erreur lors de la récupération des données d'abonnement:", error)
          }
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des données:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user.id, sessionUserId])

  return (
    <div className="container mx-auto px-4 py-2">
      <div className="relative mb-12">
        <Image
          src={
            user.bannerImage ||
            "https://placehold.co/3840x2160/020617/FFFFFF?text=OnlyFits"
          }
          className="w-full h-48 object-cover lg:h-96 rounded-lg"
          alt="Banner"
          width={1200}
          height={400}
          unoptimized={true}
          priority
        />
        <AvatarUser
          className="absolute bottom-0 left-4 transform translate-y-1/2 w-16 h-16 lg:w-24 lg:h-24 border-background"
          user={user}
        />
      </div>
      <div className="flex justify-between items-start mb-4">
        <div className="ml-2">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold">{user.name}</h1>
          </div>
          {user.profession && (
            <p className="text-muted-foreground text-sm mt-1">
              {user.profession}
            </p>
          )}
        </div>
        <div className="flex items-end gap-2">
          {sessionUserId === user.id ? (
            <EditProfile
              currentUsername={user.name || ""}
              currentBio={user.bio || ""}
              currentProfileImage={user.image || ""}
              currentBannerImage={user.bannerImage || ""}
            />
          ) : (
            <UserActions
              user={{
                id: user.id,
                name: user.name,
                _id: user._id,
                profileImage: user.profileImage,
                bio: user.bio,
                profession: user.profession,
                subscribersCount: user.subscribersCount,
              }}
              sessionUserId={sessionUserId}
              initialIsFollowing={initialIsFollowing}
              subscriptionStatus={subscriptionStatus}
              creatorPlan={creatorPlan}
              loading={loading}
              onRefresh={() => {
                // Recharger les données d'abonnement
                const fetchSubscriptionData = async () => {
                  if (sessionUserId && sessionUserId !== user.id) {
                    try {
                      const { isUserSubscribedToCreator } = await import("@/services/Subscription")
                      const subResult = await isUserSubscribedToCreator(user.id)
                      
                      if (subResult.success) {
                        setSubscriptionStatus({
                          isSubscribed: subResult.isSubscribed,
                          subscription: subResult.subscription
                        })
                      }
                    } catch (error) {
                      console.error("Erreur lors du rechargement des données d'abonnement:", error)
                    }
                  }
                }
                fetchSubscriptionData()
              }}
            />
          )}
          <ShareProfilePopup userId={user.id} />
        </div>
      </div>

      <p className="ml-2 mb-2">{user.bio}</p>

      <UserInfoStats
        followersCount={followersCount}
        followingCount={followingCount}
        postsCount={postsCount}
        loading={loading}
      />
    </div>
  )
}
