import { getTopUsers } from "@/services/Users"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Heart } from "lucide-react"
import Link from "next/link"
import AvatarUser from "./AvatarUser"
import FollowButton from "./FollowButton"
import { getFollowersCount, isFollowing } from "@/services/Follow"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

const TopCreator = async () => {
  const topUsers = await getTopUsers()
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  // Récupérer le nombre de followers pour chaque utilisateur
  const topUsersWithFollowers = await Promise.all(
    topUsers.map(async (user) => {
      const followersResult = await getFollowersCount(user._id.toString())
      const followersCount = followersResult.success ? followersResult.count : 0

      // Vérifier si l'utilisateur connecté suit cette personne
      let initialIsFollowing = false
      if (session?.user?.id && session.user.id !== user._id.toString()) {
        const followResult = await isFollowing(user._id.toString())
        initialIsFollowing = followResult.success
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
            {topUsersWithFollowers.map((user, index) => (
              <li key={user._id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <AvatarUser user={user} />

                    {index < 3 && (
                      <div className="absolute -top-1 -right-1 bg-yellow-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                        {index + 1}
                      </div>
                    )}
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
                      <Badge variant="secondary" className="text-xs ml-2">
                        #{index + 1}
                      </Badge>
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
