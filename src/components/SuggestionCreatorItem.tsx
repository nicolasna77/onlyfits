import type { Users } from "@/models/User"
import type { Key } from "react"
import AvatarUser from "./AvatarUser"
import FollowButton from "./FollowButton"
import { FileText, Heart } from "lucide-react"
import Link from "next/link"

const SuggestionCreatorItem = ({
  user,
  key,
}: {
  user: Users & {
    totalPostsCount: number
    followersCount: number
    isOwnProfile: boolean
    initialIsFollowing: boolean
  }
  key: Key
}) => (
  <li key={key} className="flex items-center justify-between">
    <div className="flex items-center space-x-3">
      <div className="relative">
        <AvatarUser user={user} />
      </div>
      <div>
        <div className="flex items-center">
          <Link href={`/user/${user._id}`} className="hover:underline">
            <p className="font-medium text-sm cursor-pointer">{user.name}</p>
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
)

export default SuggestionCreatorItem
