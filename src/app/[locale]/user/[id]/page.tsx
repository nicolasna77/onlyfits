import ClientSubscriptionStatus from "@/components/ClientSubscriptionStatus"
import ContentCard from "@/components/ContentCard"
import SubscriptionModal from "@/components/SubscriptionModal"
import EditProfileDialog from "@/components/EditProfileDialog"
import FilterDropDown from "@/components/FilterDropDown"
import CreatePostForm from "@/components/forms/CreatePostForm"
import ShareProfilePopup from "@/components/ShareProfilePopup"
import SubscriptionPlansManager from "@/components/SubscriptionPlansManager"
import TopCreator from "@/components/TopCreator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { type Contents } from "@/models/Content"
import User, { type Users } from "@/models/User"
import { getContent } from "@/services/Content"
import { getPlansByCreator } from "@/services/Plan"
import { isUserSubscribedToCreator } from "@/services/Subscription"
import type { Lang } from "@/types/i18n"
import { Star, MessageSquareTextIcon } from "lucide-react"
import type { NextPage } from "next"
import { headers } from "next/headers"
import Image from "next/image"
import Link from "next/link"
import AvatarUser from "@/components/AvatarUser"
import FollowButton from "@/components/FollowButton"
import { getFollowersCount, getFollowingCount } from "@/services/Follow"

type UserProfilePageProps = {
  params: Promise<{ id: string; locale: Lang }>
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

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const _filter = decodeFilter(filter)
  const user = await User.findById(id)

  const { posts: postsData } = await getContent(_filter, 20, 0, id)
  const posts = JSON.parse(postsData)

  // Récupérer le nombre de followers et following
  const followersResult = await getFollowersCount(user.id)
  const followingResult = await getFollowingCount(user.id)
  const followersCount =
    "success" in followersResult && followersResult.success
      ? followersResult.count
      : 0
  const followingCount =
    "success" in followingResult && followingResult.success
      ? followingResult.count
      : 0

  // Vérifier si l'utilisateur connecté suit cette personne
  let initialIsFollowing = false
  if (session?.user?.id && session.user.id !== user.id) {
    const followCheckResult = await import("@/services/Follow").then(
      async (mod) => await mod.isFollowing(user.id),
    )
    initialIsFollowing =
      "success" in followCheckResult && followCheckResult.success
        ? followCheckResult.isFollowing
        : false
  }

  // Récupérer le plan du créateur et le statut d'abonnement
  let creatorPlan: {
    id: string
    name: string
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  } | null = null
  let userSubscriptionStatus:
    | {
        isSubscribed: boolean
        subscription?: {
          _id: string
          plan: string
          status: string
        }
      }
    | undefined = undefined

  if (session?.user?.id !== user.id) {
    const plansResult = await getPlansByCreator(user.id)
    if (
      plansResult &&
      "success" in plansResult &&
      plansResult.success &&
      plansResult.plans &&
      plansResult.plans.length > 0
    ) {
      const plan = plansResult.plans[0] // Un seul plan par créateur
      if ((plan.isActive as boolean) === true) {
        creatorPlan = {
          id: String(plan._id),
          name: String(plan.name),
          price: (plan.metadata as Record<string, unknown>)?.price as string,
          description: (plan.metadata as Record<string, unknown>)
            ?.description as string,
          hasTrial: (
            plan.freeTrial as Record<string, unknown>
          )?.enabled?.toString(),
          trialDays: (
            plan.freeTrial as Record<string, unknown>
          )?.days?.toString(),
        }
      }
    }

    // Vérifier si l'utilisateur est abonné à ce créateur
    if (session?.user?.id) {
      try {
        const subscriptionResult = await isUserSubscribedToCreator(user.id)

        if (
          subscriptionResult &&
          "success" in subscriptionResult &&
          subscriptionResult.success
        ) {
          userSubscriptionStatus = {
            isSubscribed: subscriptionResult.isSubscribed,
            subscription: subscriptionResult.subscription
              ? {
                  _id: String(subscriptionResult.subscription._id),
                  plan: subscriptionResult.subscription.plan,
                  status: subscriptionResult.subscription.status,
                }
              : undefined,
          }
        } else {
          // Valeur par défaut si la vérification échoue
          userSubscriptionStatus = {
            isSubscribed: false,
            subscription: undefined,
          }
        }
      } catch (error) {
        console.error("Erreur lors de la vérification de l'abonnement:", error)
        // Valeur par défaut en cas d'erreur
        userSubscriptionStatus = {
          isSubscribed: false,
          subscription: undefined,
        }
      }
    }
  }

  if (!id) return null
  if (!user) return <>User not found</>

  return (
    <div className="min-h-screen bg-background">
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
            {session?.user?.id === user.id ? (
              <EditProfileDialog
                currentUsername={user.name || ""}
                currentBio={user.bio || ""}
                currentProfileImage={user.image || ""}
                currentBannerImage={user.bannerImage || ""}
              />
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button asChild variant={"outline"}>
                    <Link href={`/chat/${user._id}`}>
                      <MessageSquareTextIcon />
                      <span>Contacter</span>
                    </Link>
                  </Button>
                  {session?.user?.id && (
                    <>
                      {userSubscriptionStatus?.isSubscribed ? (
                        <ClientSubscriptionStatus
                          isSubscribed={userSubscriptionStatus?.isSubscribed}
                        />
                      ) : (
                        creatorPlan && (
                          <SubscriptionModal
                            creator={{
                              id: user.id,
                              name: user.name,
                              profileImage: user.profileImage,
                              bio: user.bio,
                              profession: user.profession,
                              subscribersCount: user.subscribersCount,
                            }}
                            plan={creatorPlan}
                          >
                            <Button className="gap-2">
                              <Star className="size-4" />
                              S&apos;abonner
                            </Button>
                          </SubscriptionModal>
                        )
                      )}
                    </>
                  )}
                </div>
                <FollowButton
                  userId={user.id}
                  initialIsFollowing={initialIsFollowing}
                />
              </>
            )}

            <ShareProfilePopup userId={user.id} />
          </div>
        </div>
        <p className="ml-2 mb-2">{user.bio}</p>

        <div className="md:w-1/3 flex items-start mb-2">
          <div className="flex gap-4 ml-2">
            <div className="cursor-pointer hover:opacity-80">
              <span className="font-bold">{followersCount}</span>{" "}
              <span className="text-muted-foreground">Followers</span>
            </div>
            <div className="cursor-pointer hover:opacity-80">
              <span className="font-bold">{followingCount}</span>{" "}
              <span className="text-muted-foreground">Following</span>
            </div>
            <div className="cursor-pointer hover:opacity-80">
              <span className="font-bold">{posts.length}</span>{" "}
              <span className="text-muted-foreground">Publications</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto  px-4 flex gap-8">
        <aside className="hidden lg:block space-y-4 w-1/4 sticky top-20 mb-4 self-start">
          {session?.user?.id === user.id && (
            <SubscriptionPlansManager userId={user.id} isOwnProfile={true} />
          )}
        </aside>

        <main className="w-full lg:w-2/3 pb-16 lg:pb-0">
          {session?.user?.id === user.id && (
            <div className="mb-6">
              <CreatePostForm session={session} />
            </div>
          )}

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Publications</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Filtrer par :
              </span>
              <FilterDropDown />
            </div>
          </div>

          <Separator className="mb-6" />

          <div className="space-y-6">
            {posts.map(
              (
                post: Contents & {
                  creator: Users
                  userLiked?: boolean
                  _id: string
                },
              ) => (
                <ContentCard
                  key={post._id}
                  content={post}
                  userSession={session}
                />
              ),
            )}

            {posts.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="space-y-2">
                    <div className="text-4xl">📝</div>
                    <h3 className="text-lg font-medium">Aucune publication</h3>
                    <p className="text-muted-foreground">
                      Cet utilisateur n&apos;a pas encore publié de contenu.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>

        <aside className="hidden lg:block w-1/4 sticky top-20 self-start">
          <div className="space-y-6">
            <TopCreator />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default UserProfilePage
