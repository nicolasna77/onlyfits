import { getTopUsers } from "@/services/Users"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, FileText, Star } from "lucide-react"
import Link from "next/link"

const TopCreator = async () => {
  const topUsers = await getTopUsers()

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
            {topUsers.map((user, index) => (
              <li key={user._id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage
                        src={user.profileImage || undefined}
                        alt={user.name}
                        className="object-cover object-center"
                      />
                      <AvatarFallback className="bg-primary/10">
                        {user.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {index < 3 && (
                      <div className="absolute -top-1 -right-1 bg-yellow-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                        {index + 1}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center">
                      <p className="font-medium text-sm">{user.name}</p>
                      <Badge variant="secondary" className="text-xs ml-2">
                        #{index + 1}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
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
                        <Users className="h-3 w-3" />
                        <span>{user.subscribersCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="h-3 w-3" />
                        <span>{user.creatorScore || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <Link href={`/user/${user._id}`}>
                  <Button variant="outline" size="sm">
                    Voir
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default TopCreator
