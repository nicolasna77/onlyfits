import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import type { Users } from "@/models/User"
import * as UserController from "@/server/controller/user.controller"
import { getFollowersCount, isFollowing } from "@/services/Follow"

import { headers } from "next/headers"
import SuggestionCreatorItem from "./SuggestionCreatorItem"

type UserWithStats = Users & {
  totalPostsCount: number
  followersCount: number
  isOwnProfile: boolean
  initialIsFollowing: boolean
}

const enrichUserWithStats = async (
  user: Users,
  sessionUserId?: string,
): Promise<UserWithStats> => {
  const followersResult = await getFollowersCount(user._id.toString())
  const followersCount =
    "success" in followersResult && followersResult.success
      ? followersResult.count
      : 0

  let initialIsFollowing = false

  if (sessionUserId && sessionUserId !== user._id.toString()) {
    const followResult = await isFollowing(user._id.toString())
    initialIsFollowing =
      "success" in followResult && followResult.success
        ? followResult.isFollowing
        : false
  }

  return {
    ...(typeof user.toObject === "function" ? user.toObject() : user),
    totalPostsCount: 0,
    followersCount,
    isOwnProfile: sessionUserId === user._id.toString(),
    initialIsFollowing,
  }
}
const SuggestionCreator = async () => {
  const topUsers = await UserController.getTopUsers()
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const topUsersWithFollowers: UserWithStats[] = await Promise.all(
    topUsers.map((user) => enrichUserWithStats(user, session?.user?.id)),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Suggestions</CardTitle>
      </CardHeader>
      <CardContent>
        {topUsers.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Aucun créateur trouvé pour le moment.
          </p>
        ) : (
          <ul className="space-y-4">
            {topUsersWithFollowers.map((user, index) => (
              <SuggestionCreatorItem key={index} user={user} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default SuggestionCreator
