import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import { searchParamsCache } from "@/lib/searchParamsCache"
import { getContent } from "@/services/Content"
import { NextPage } from "next"

type Props = {
  searchParams: Promise<{
    filter: string
  }>
}

const Home: NextPage<Props> = async ({ searchParams }) => {
  const { filter } = await searchParamsCache.parse(searchParams)

  console.log(filter)
  const posts = await getContent(filter)

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-4xl flex flex-col gap-8 mx-auto py-8 px-4">
        <FilterDropDown />
        <div className="flex flex-col gap-8">
          {posts.map((post) => (
            <article key={post._id}>
              <ContentCard content={post} />
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}

export default Home
