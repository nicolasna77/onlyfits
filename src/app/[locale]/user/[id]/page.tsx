import AsideWrapper from "@/components/AsideWrapper"
import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import CreatePostForm from "@/components/forms/CreatePostForm"
import PlansManager from "@/components/plan/PlansManager"
import SuggestionCreator from "@/components/SuggestionCreator"
import { Separator } from "@/components/ui/separator"
import UserInfo from "@/components/UserInfo"
import { auth } from "@/lib/auth"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { type Contents } from "@/models/Content"
import User, { type Users } from "@/models/User"
import * as ContentController from "@/server/controller/content.controller"
import type { Lang } from "@/types/i18n"
import type { NextPage } from "next"
import { headers } from "next/headers"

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
  const decodedFilter = decodeFilter(filter)
  const user = await User.findById(id)
  const { posts: postsData } = await ContentController.getContent({
    filter: decodedFilter,
    limit: 20,
    offset: 0,
    creator: id,
  })
  const posts = JSON.parse(postsData)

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

  if (!id) {
    return null
  }

  if (!user) {
    return <>User not found</>
  }

  return (
    <div className="min-h-screen bg-background">
      <UserInfo
        user={{
          id: user.id,
          name: user.name,
          _id: String(user._id),
          image: user.image,
          profileImage: user.profileImage,
          bio: user.bio,
          profession: user.profession,
          subscribersCount: user.subscribersCount,
          bannerImage: user.bannerImage,
        }}
        sessionUserId={session?.user?.id}
        postsCount={posts.length}
        initialIsFollowing={initialIsFollowing}
      />
      <div className="container mx-auto  px-4 flex gap-8">
        <AsideWrapper>
          <PlansManager 
            userId={user.id} 
            isOwnProfile={session?.user?.id === user.id} 
          />
        </AsideWrapper>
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
                  userSession={session?.user}
                />
              ),
            )}
          </div>
        </main>
        <AsideWrapper>
          <SuggestionCreator />
        </AsideWrapper>
      </div>
    </div>
  )
}

export default UserProfilePage
