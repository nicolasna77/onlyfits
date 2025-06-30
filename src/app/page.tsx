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

const Home: NextPage<Props> = async ({ searchParams }) => {
  const { filter } = await searchParamsCache.parse(searchParams)

  const _filter = parseFilterValue(filter)
  console.log("_filter", _filter)

  const posts = await getContent(_filter)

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
