import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { Contents } from "@/models/Content"
import { Users } from "@/models/User"
import { getContent } from "@/services/Content"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { NextPage } from "next"
import CreatePostForm from "@/components/forms/createPostForm"
import InfiniteScroll from "@/components/InfiniteScroll"
import { Lang } from "@/types/i18n"
import { getDictionary } from "@/lib/dictionaries"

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

  console.log(dict)

  const _filter = parseFilterValue(filter)
  console.log("_filter", _filter)

  const { posts } = await getContent(_filter, 5)
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  const parsedPosts: Contents[] = JSON.parse(posts)
  console.log("parsedPosts", parsedPosts)

  return (
    <main className="min-h-screen ">
      <div className="max-w-4xl flex flex-col gap-8 mx-auto py-8 px-4">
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
  )
}

export default Home
