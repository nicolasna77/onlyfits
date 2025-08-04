import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { type Contents } from "@/models/Content"
import { getContent } from "@/services/Content"
import { getPlansByCreator } from "@/services/Plan"
import {
  Calendar,
  Crown,
  UserPlus,
  MapPin,
  Mail,
  Eye,
  Share,
  Copy,
  LayoutGrid,
  Repeat2,
  Contact,
} from "lucide-react"
import { headers } from "next/headers"
import User, { type Users } from "@/models/User"
import Image from "next/image"
import EditProfileDialog from "@/components/EditProfileDialog"
import FilterDropDown from "@/components/FilterDropDown"
import type { NextPage } from "next"
import ContentCard from "@/components/ContentCard"
import SubscriptionPlansManager from "@/components/SubscriptionPlansManager"
import CreatorPlansDisplay from "@/components/CreatorPlansDisplay"
import ProfileStatistique from "@/components/ProfileStatistique"
import CreatePostForm from "@/components/forms/createPostForm"
import { getDictionary } from "@/lib/dictionaries"
import type { Lang } from "@/types/i18n"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import TopCreator from "@/components/TopCreator"

type UserProfilePageProps = {
  params: Promise<{ id: string; lang: Lang }>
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

  const { lang } = await params
  const dict = await getDictionary(lang as Lang)

  if (!id) return null
  if (!user) return <>User not found</>

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-2">
        <div className="relative mb-12">
          <Image
            src={
              user.bannerImage ||
              "https://placehold.co/3840x2160/020617/FFFFFF?text=2025+OnlyFits"
            }
            className="w-full h-48 object-cover lg:h-96 rounded-lg"
            alt="Banner"
            width={1200}
            height={400}
            unoptimized={true}
          />
          <Avatar className="absolute bottom-0 left-4 transform translate-y-1/2 w-24 h-24 lg:w-30 lg:h-30 border-background">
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
            <p className="text-muted-foreground">@{user.email}</p>
          </div>

          <div className="hidden lg:flex items-end gap-2">
            {session?.user?.id === user.id ? (
              <EditProfileDialog currentUsername={user.name || ""} />
            ) : (
              <Button variant="outline">
                <UserPlus className="size-4 mr-2" />
                Follow
              </Button>
            )}

            <Dialog>
              <DialogTrigger asChild>
                <Button size="icon" variant="outline">
                  <Share className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="lg:max-w-md">
                <DialogHeader>
                  <DialogTitle>Partager le profil</DialogTitle>
                  <DialogDescription>
                    Quiconque a ce lien pourra voir ce profil.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-center space-x-2">
                  <div className="grid flex-1 gap-2">
                    <Label htmlFor="link" className="sr-only">
                      Lien
                    </Label>
                    <Input
                      id="link"
                      defaultValue={`${process.env.NEXT_PUBLIC_APP_URL}/user/${user.id}`}
                      readOnly
                    />
                  </div>
                  <Button type="submit" size="icon">
                    <span className="sr-only">Copier</span>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <DialogFooter className="sm:justify-start">
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">
                      Fermer
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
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

        <div className="mt-4 flex lg:hidden gap-2">
          {session?.user?.id === user.id ? (
            <EditProfileDialog currentUsername={user.name || ""} />
          ) : (
            <Button className="w-full">
              <UserPlus className="w-4 h-4 mr-2" />
              Follow
            </Button>
          )}

          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full" variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                Voir détails
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Détails</DialogTitle>
              </DialogHeader>
              <ul className="space-y-2">
                {user.location && (
                  <li className="flex items-center">
                    <div className="flex-shrink-0">
                      <MapPin className="w-4 h-4 mr-2" />
                    </div>
                    <span className="break-all flex-1">{user.location}</span>
                  </li>
                )}
                {user.email && (
                  <li className="flex items-center">
                    <div className="flex-shrink-0">
                      <Mail className="w-4 h-4 mr-2" />
                    </div>
                    <span className="break-all flex-1">{user.email}</span>
                  </li>
                )}
                {user.createdAt && (
                  <li className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>
                      Membre depuis {new Date(user.createdAt).getFullYear()}
                    </span>
                  </li>
                )}
              </ul>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Fermer
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" className="w-1/4 min-w-9" variant="outline">
                <Share className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="lg:max-w-md">
              <DialogHeader>
                <DialogTitle>Partager le profil</DialogTitle>
                <DialogDescription>
                  Quiconque a ce lien pourra voir ce profil.
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center space-x-2">
                <div className="grid flex-1 gap-2">
                  <Label htmlFor="link" className="sr-only">
                    Lien
                  </Label>
                  <Input
                    id="link"
                    defaultValue={`https://onlyfits.com/user/${user.id}`}
                    readOnly
                  />
                </div>
                <Button type="submit" size="icon">
                  <span className="sr-only">Copier</span>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <DialogFooter className="sm:justify-start">
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Fermer
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="container mx-auto  px-4 flex gap-8">
        <aside className="hidden lg:block space-y-4 w-1/4 sticky top-20 mb-4 self-start">
          <Card>
            <CardHeader>
              <CardTitle>Détails</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {user.location && (
                  <li className="flex items-center">
                    <div className="flex-shrink-0">
                      <MapPin className="w-4 h-4 mr-2" />
                    </div>
                    <span className="break-all flex-1">{user.location}</span>
                  </li>
                )}
                {user.email && (
                  <li className="flex items-center">
                    <div className="flex-shrink-0">
                      <Mail className="w-4 h-4 mr-2" />
                    </div>
                    <span className="break-all flex-1">{user.email}</span>
                  </li>
                )}
                {user.createdAt && (
                  <li className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>
                      Membre depuis {new Date(user.createdAt).getFullYear()}
                    </span>
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
          {session?.user?.id === user.id ? (
            <SubscriptionPlansManager userId={user.id} isOwnProfile={true} />
          ) : (
            <CreatorPlansDisplay initialPlans={creatorPlans} />
          )}
        </aside>

        <main className="w-full lg:w-1/2 pb-16 lg:pb-0">
          {session?.user?.id === user.id && (
            <div className="mb-6">
              <CreatePostForm />
            </div>
          )}

          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="posts" className="gap-2">
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden md:block">Posts</span>
              </TabsTrigger>
              <TabsTrigger value="reposts" className="gap-2">
                <Repeat2 className="w-4 h-4" />
                <span className="hidden md:block">Reposts</span>
              </TabsTrigger>
              <TabsTrigger value="tags" className="gap-2">
                <Contact className="w-4 h-4" />
                <span className="hidden md:block">Tags</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="posts">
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
                      dict={dict.posts}
                    />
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
            </TabsContent>

            <TabsContent value="reposts">
              <div className="space-y-6">
                <Card className="border-dashed">
                  <CardContent className="p-12 text-center">
                    <div className="space-y-2">
                      <div className="text-4xl">🔄</div>
                      <h3 className="text-lg font-medium">Aucun repost</h3>
                      <p className="text-muted-foreground">
                        Cet utilisateur n&apos;a pas encore reposté de contenu.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="tags">
              <div className="space-y-6">
                <Card className="border-dashed">
                  <CardContent className="p-12 text-center">
                    <div className="space-y-2">
                      <div className="text-4xl">🏷️</div>
                      <h3 className="text-lg font-medium">Aucun tag</h3>
                      <p className="text-muted-foreground">
                        Cet utilisateur n&apos;a pas encore été tagué dans du
                        contenu.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>

        <aside className="hidden lg:block w-1/4 sticky top-20 self-start">
          <div className="space-y-6">
            <ProfileStatistique posts={posts} />
            <TopCreator />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default UserProfilePage
