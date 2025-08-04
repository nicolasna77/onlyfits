import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import { searchParamsCache } from "@/lib/searchParamsCache"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import { getContent } from "@/services/Content"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import type { NextPage } from "next"
import CreatePostForm from "@/components/forms/createPostForm"
import InfiniteScroll from "@/components/InfiniteScroll"
import type { Lang } from "@/types/i18n"
import { getDictionary } from "@/lib/dictionaries"
import TopCreator from "@/components/TopCreator"

type Props = {
  searchParams: Promise<{
    filter: string
    lang: Lang
  }>
  params: Promise<{ lang: Lang }>
}
const parseFilterValue = (filterValue: string): string[] | "all" => {
  if (filterValue === "all") {
    return "all"
  }
  const decodedFilterValue = decodeURIComponent(filterValue)
  const filterItems = decodedFilterValue
    .split(",")
    .filter((item) => item.length > 0)
  return filterItems
}

const Home: NextPage<Props> = async ({ searchParams, params }) => {
  const { filter } = await searchParamsCache.parse(searchParams)

  const { lang } = await params

  const dict = await getDictionary(lang)

  const _filter = parseFilterValue(filter)

  const { posts } = await getContent(_filter, 5)
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  const parsedPosts: Contents[] = JSON.parse(posts)

  return (
    <div className="min-h-screen flex ">
      <aside className="hidden lg:block w-1/4 sticky top-20 self-start"></aside>

      <main className="w-full lg:w-1/2 pb-16 lg:pb-0">
        <div className="max-w-4xl flex-1 flex flex-col gap-8 mx-auto py-8 px-4">
          {session && <CreatePostForm />}
          <FilterDropDown />
          <div className="flex flex-col gap-8">
            {parsedPosts.map((post) => (
              <article key={post._id?.toString()}>
                <ContentCard
                  content={
                    post as unknown as Contents & {
                      creator: Users
                      userLiked?: boolean

                      _id: string
                    }
                  }
                  userSession={session}
                  dict={dict.posts}
                />
              </article>
            ))}
            <InfiniteScroll offset={parsedPosts.length} />
          </div>
        </div>
      </main>
      <aside className="hidden lg:block w-1/4 sticky top-20 self-start">
        <div className="space-y-6 p-4">
          <TopCreator />
        </div>
      </aside>
    </div>
  )
}

export default Home
