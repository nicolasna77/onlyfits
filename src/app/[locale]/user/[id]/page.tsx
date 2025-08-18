import ClientSubscriptionStatus from "@/components/ClientSubscriptionStatus"
import ContentCard from "@/components/ContentCard"
import CreatorPlanCard from "@/components/CreatorPlanCard"
import EditProfileDialog from "@/components/EditProfileDialog"
import FilterDropDown from "@/components/FilterDropDown"
import CreatePostForm from "@/components/forms/CreatePostForm"
import ShareProfilePopup from "@/components/ShareProfilePopup"
import SubscriptionPlansManager from "@/components/SubscriptionPlansManager"
import TopCreator from "@/components/TopCreator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { type Contents } from "@/models/Content"
import User, { type Users } from "@/models/User"
import { getContent } from "@/services/Content"
import { getPlansByCreator } from "@/services/Plan"
import { isUserSubscribedToCreator } from "@/services/Subscription"
import type { Lang } from "@/types/i18n"
import { Crown, MessageCircleMore, UserPlus } from "lucide-react"
import type { NextPage } from "next"
import { headers } from "next/headers"
import Image from "next/image"
import Link from "next/link"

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
  await dbConnect()

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const _filter = decodeFilter(filter)
  const user = await User.findById(id)

  const { posts: postsData } = await getContent(_filter, 20, 0, id)
  const posts = JSON.parse(postsData)

  // Récupérer le plan du créateur et le statut d'abonnement
  let creatorPlan = null
  let userSubscriptionStatus:
    | { isSubscribed: boolean; subscription?: any }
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
        console.log("🔎 Appel isUserSubscribedToCreator pour:", {
          userId: session.user.id,
          creatorId: user.id,
          creatorPlanName: creatorPlan?.name || "Aucun plan",
        })

        const subscriptionResult = await isUserSubscribedToCreator(user.id)
        console.log(
          "📊 Résultat isUserSubscribedToCreator:",
          subscriptionResult,
        )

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
          console.log(
            "✅ userSubscriptionStatus final:",
            userSubscriptionStatus,
          )
          console.log("🎯 Données envoyées au ClientSubscriptionStatus:", {
            isSubscribed: userSubscriptionStatus?.isSubscribed,
            userSubscriptionStatus: userSubscriptionStatus,
            session: { userId: session?.user?.id },
            targetCreator: user.id,
          })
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
          <Avatar className="absolute bottom-0 left-4 transform translate-y-1/2 w-16 h-16 lg:w-30 lg:h-30 border-background">
            <AvatarImage
              src={user.profileImage || "/default-avatar.png"}
              alt={user.name}
            />
            <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>

        <div className="flex justify-between items-start mb-4">
          <div className="ml-2">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              {user.subscriptionPrice && (
                <Badge variant="secondary" className="gap-1 ml-2">
                  <Crown className="size-3" />
                  Premium
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-end gap-2">
            {session?.user?.id === user.id ? (
              <EditProfileDialog currentUsername={user.name || ""} />
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button asChild>
                    <Link href={`/chat/${user._id}`}>
                      <MessageCircleMore />
                      <span>Chat</span>
                    </Link>
                  </Button>
                  {session?.user?.id && (
                    <ClientSubscriptionStatus
                      isSubscribed={userSubscriptionStatus?.isSubscribed}
                    />
                  )}
                </div>
                <Button variant="outline">
                  <UserPlus className="size-4 mr-2" />
                  Follow
                </Button>
              </>
            )}

            <ShareProfilePopup userId={user.id} />
          </div>
        </div>
        <p className="ml-2 mb-2">{user.bio}</p>

        <div className="md:w-1/3 flex items-start mb-2">
          <div className="flex gap-4 ml-2">
            <div className="cursor-pointer hover:opacity-80">
              <span className="font-bold">{user.subscribersCount || 0}</span>{" "}
              <span className="text-muted-foreground">Abonnés</span>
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
          {session?.user?.id === user.id ? (
            <SubscriptionPlansManager userId={user.id} isOwnProfile={true} />
          ) : (
            creatorPlan && (
              <CreatorPlanCard
                plan={creatorPlan}
                subscriptionStatus={userSubscriptionStatus}
              />
            )
          )}
        </aside>

        <main className="w-full lg:w-2/3 pb-16 lg:pb-0">
          {session?.user?.id === user.id && (
            <div className="mb-6">
              <CreatePostForm />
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
                <ContentCard key={post._id} content={post} />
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
