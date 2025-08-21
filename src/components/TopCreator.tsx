import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import * as UserController from "@/controller/user.controller"
import { auth } from "@/lib/auth"
import { getFollowersCount, isFollowing } from "@/services/Follow"
import { FileText, Heart } from "lucide-react"
import { headers } from "next/headers"
import Link from "next/link"
import AvatarUser from "./AvatarUser"
import FollowButton from "./FollowButton"

const TopCreator = async () => {
  const topUsers = await UserController.getTopUsers()
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const topUsersWithFollowers = await Promise.all(
    topUsers.map(async (user) => {
      const followersResult = await getFollowersCount(user._id.toString())
      const followersCount =
        "success" in followersResult && followersResult.success
          ? followersResult.count
          : 0

      let initialIsFollowing = false

      if (session?.user?.id && session.user.id !== user._id.toString()) {
        const followResult = await isFollowing(user._id.toString())
        initialIsFollowing =
          "success" in followResult && followResult.success
            ? followResult.isFollowing
            : false
      }

      return {
        ...user,
        followersCount,
        initialIsFollowing,
        isOwnProfile: session?.user?.id === user._id.toString(),
      }
    }),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Créateurs</CardTitle>
      </CardHeader>
      <CardContent>
        {topUsers.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Aucun créateur trouvé pour le moment.
          </p>
        ) : (
          <ul className="space-y-4">
            {topUsersWithFollowers.map((user) => (
              <li
                key={user._id.toString()}
                className="flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <AvatarUser user={user} />
                  </div>
                  <div>
                    <div className="flex items-center">
                      <Link
                        href={`/user/${user._id}`}
                        className="hover:underline"
                      >
                        <p className="font-medium text-sm cursor-pointer">
                          {user.name}
                        </p>
                      </Link>
                    </div>
                    {user.bio && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                        {user.bio}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <FileText className="h-3 w-3" />
                        <span>{user.totalPostsCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Heart className="h-3 w-3" />
                        <span>{user.followersCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {!user.isOwnProfile && (
                  <FollowButton
                    userId={user._id.toString()}
                    initialIsFollowing={user.initialIsFollowing}
                    size="sm"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default TopCreator
