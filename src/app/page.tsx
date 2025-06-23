import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import { auth } from "@/lib/auth"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { getContent } from "@/services/Content"
import { NextPage } from "next"
import { headers } from "next/headers"

type Props = {
  searchParams: Promise<{
    filter: string
  }>
}

const Home: NextPage<Props> = async ({ searchParams }) => {
  const session = await auth.api.getSession({
    headers: await headers(), // you need to pass the headers object.
  })

  const { filter } = await searchParamsCache.parse(searchParams)

  console.log(filter)
  const posts = await getContent(filter)

  if (!session) {
    return <div>Not authenticated</div>
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <FilterDropDown />
        {posts.map((post) => (
          <article key={post._id} className="mb-3 p-3">
            <ContentCard content={post} />
          </article>
        ))}
      </div>
    </main>
  )
}

export default Home
