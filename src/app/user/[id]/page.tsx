// import ContentCard from "@/components/ContentCard"
// import FilterDropDown from "@/components/FilterDropDown"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
// import { Contents } from "@/models/Content"
import { Contents } from "@/models/Content"
import User, { Users } from "@/models/User"
// import { Users } from "@/models/User"
import { getContent } from "@/services/Content"
import { getPlansByCreator } from "@/services/Plan"
import { Calendar, Crown, Users2 } from "lucide-react"
import { NextPage } from "next"
import { headers } from "next/headers"
import Image from "next/image"
import EditProfileDialog from "@/components/EditProfileDialog"
import FilterDropDown from "@/components/FilterDropDown"
import ContentCard from "@/components/ContentCard"
import SubscriptionPlansManager from "@/components/SubscriptionPlansManager"
import CreatorPlansDisplay from "@/components/CreatorPlansDisplay"
import ProfileStatistique from "@/components/ProfileStatistique"
import CreatePostForm from "@/components/forms/createPostForm"

type UserProfilePageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{
    filter: string
  }>
}

const UserProfilePage: NextPage<UserProfilePageProps> = async ({
  params,
  searchParams,
}) => {
  const { id } = await params
  const { filter } = await searchParamsCache.parse(searchParams)
  await dbConnect()

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const _filter = decodeFilter(filter)
  const user = await User.findById(id)

  const { posts: postsData } = await getContent(_filter, 20, 0, id)
  const posts = JSON.parse(postsData)

  // Récupérer les plans du créateur
  let creatorPlans = []
  if (session?.user?.id !== user.id) {
    const plansResult = await getPlansByCreator(user.id)
    if (plansResult.success) {
      creatorPlans = (plansResult.plans || [])
        .filter(
          (plan: Record<string, unknown>) =>
            (plan.isActive as boolean) === true,
        )
        .map((plan: Record<string, unknown>) => ({
          id: String(plan._id),
          plan: String(
            (plan.metadata as Record<string, unknown>)?.planType || plan.name,
          ),
          status: "active",
          seats: Number((plan.limits as Record<string, unknown>)?.seats) || 1,
          metadata: {
            price: (plan.metadata as Record<string, unknown>)?.price as string,
            description: (plan.metadata as Record<string, unknown>)
              ?.description as string,
            hasTrial: (
              plan.freeTrial as Record<string, unknown>
            )?.enabled?.toString(),
            trialDays: (
              plan.freeTrial as Record<string, unknown>
            )?.days?.toString(),
            features: (plan.metadata as Record<string, unknown>)
              ?.features as string,
          },
        }))
    }
  }

  if (!id) return null
  if (!user) return <>User not found</>

  return (
    <div className="min-h-screen bg-background">
      {/* Banner */}
      <div className="relative h-64 bg-gradient-to-r from-primary/20 to-secondary/20">
        {user.bannerImage && (
          <Image
            src={user.bannerImage}
            alt="Banner"
            fill
            className="object-cover"
            unoptimized={true}
          />
        )}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Main content */}
      <div className="container mx-auto px-4 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile header */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <Avatar className="size-24 ring-4 ring-background shadow-lg">
                    <AvatarImage
                      src={user.profileImage || "/default-avatar.png"}
                    />
                    <AvatarFallback className="text-2xl font-semibold bg-primary/10 text-primary">
                      {user.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <h1 className="text-3xl font-bold text-foreground">
                        {user.name}
                      </h1>
                      {user.subscriptionPrice && (
                        <Badge variant="secondary" className="gap-1">
                          <Crown className="size-3" />
                          Premium
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="size-4" />
                        <span>
                          Membre depuis {new Date(user.createdAt).getFullYear()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users2 className="size-4" />
                        <span>{posts.length} publications</span>
                      </div>
                    </div>

                    {user.bio && (
                      <p className="text-muted-foreground leading-relaxed max-w-2xl">
                        {user.bio}
                      </p>
                    )}
                  </div>
                  {session?.user?.id === user.id && (
                    <div className="flex items-center gap-2">
                      <EditProfileDialog currentUsername={user.name || ""} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            {session?.user?.id === user.id && <CreatePostForm />}
            {/* Filter and content */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Publications</h2>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Filtrer par :
                  </span>
                  <FilterDropDown />
                </div>
              </div>

              <Separator />

              <div className="space-y-6">
                {posts.map(
                  (
                    post: Contents & {
                      creator: Users
                      userLiked?: boolean
                      _id: string
                    },
                  ) => (
                    <ContentCard key={post._id} content={post} />
                  ),
                )}

                {posts.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="p-12 text-center">
                      <div className="space-y-2">
                        <div className="text-4xl">📝</div>
                        <h3 className="text-lg font-medium">
                          Aucune publication
                        </h3>
                        <p className="text-muted-foreground">
                          Cet utilisateur n&apos;a pas encore publié de contenu.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {session?.user?.id === user.id ? (
              <SubscriptionPlansManager userId={user.id} isOwnProfile={true} />
            ) : (
              <CreatorPlansDisplay initialPlans={creatorPlans} />
            )}

            {/* Stats card */}

            <ProfileStatistique posts={posts} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfilePage
