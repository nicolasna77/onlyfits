"use client"

import AvatarUser from "@/components/AvatarUser"
import EditProfile from "@/components/EditProfile"
import ShareProfilePopup from "@/components/ShareProfilePopup"
import UserActions from "@/components/UserActions"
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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFollowCounts = async () => {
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
      } catch (error) {
        console.error("Erreur lors de la récupération des compteurs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchFollowCounts()
  }, [user.id])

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
            />
          )}
          <ShareProfilePopup userId={user.id} />
        </div>
      </div>

      <p className="ml-2 mb-2">{user.bio}</p>

      <div className="md:w-1/3 flex items-start mb-2">
        <div className="flex gap-4 ml-2">
          {loading ? (
            <>
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-20"></div>
              </div>
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-20"></div>
              </div>
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-20"></div>
              </div>
            </>
          ) : (
            <>
              <div className="cursor-pointer hover:opacity-80">
                <span className="font-bold">{followersCount}</span>{" "}
                <span className="text-muted-foreground">Followers</span>
              </div>
              <div className="cursor-pointer hover:opacity-80">
                <span className="font-bold">{followingCount}</span>{" "}
                <span className="text-muted-foreground">Following</span>
              </div>
              <div className="cursor-pointer hover:opacity-80">
                <span className="font-bold">{postsCount}</span>{" "}
                <span className="text-muted-foreground">Publications</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
