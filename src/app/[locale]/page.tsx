import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import CreatePostForm from "@/components/forms/CreatePostForm"
import InfiniteScroll from "@/components/InfiniteScroll"
import SuggestionCreator from "@/components/SuggestionCreator"
import * as ContentController from "@/controller/content.controller"
import { auth } from "@/lib/auth"
import { decodeFilter } from "@/lib/encodeFilter"
import { searchParamsCache } from "@/lib/searchParamsCache"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import { Bug } from "lucide-react"
import type { NextPage } from "next"
import { headers } from "next/headers"

type Props = {
  searchParams: Promise<{
    filter: string
  }>
}

const Home: NextPage<Props> = async ({ searchParams }) => {
  const { filter } = await searchParamsCache.parse(searchParams)
  const decodedFilter = decodeFilter(filter)
  const { posts } = await ContentController.getContent({
    filter: decodedFilter,
    limit: 5,
  })
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const parsedPosts: Contents[] = JSON.parse(posts)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 flex gap-8">
        <aside className="hidden lg:block w-1/4 sticky top-20 self-start">
          {/* Sidebar content can be added here */}
        </aside>

        <main className="w-full lg:w-2/3 pb-16 space-y-6 lg:pb-0">
          {session && <CreatePostForm session={session} />}

          <FilterDropDown />

          <div className="space-y-6">
            {parsedPosts.length === 0 ? (
              <div className="mt-12">
                <div className="m-auto flex h-full w-full flex-col items-center justify-center gap-2">
                  <Bug className="w-24 h-24" />
                  <br />
                  <h1 className="text-4xl font-bold leading-tight">
                    Rien à voir 👀
                  </h1>
                  <p className="text-center text-muted-foreground mb-6">
                    Les publications apparaîtront ici <br /> quand vous suivrez
                    un utilisateur actif ou que quelqu&apos;un publiera.
                  </p>
                </div>
              </div>
            ) : (
              parsedPosts.map((post) => (
                <article key={post._id?.toString()}>
                  <ContentCard
                    content={
                      post as unknown as Contents & {
                        creator: Users
                        userLiked?: boolean
                        _id: string
                      }
                    }
                    userSession={session?.user}
                  />
                </article>
              ))
            )}
            <InfiniteScroll offset={parsedPosts.length} />
          </div>
        </main>

        <aside className="hidden lg:block w-1/4 sticky top-20 self-start">
          <div className="space-y-6">
            <SuggestionCreator />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Home
