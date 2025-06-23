import ContentCard from "@/components/ContentCard"
import FilterDropDown from "@/components/FilterDropDown"
import { Button } from "@/components/ui/button"
import dbConnect from "@/lib/dbConnect"
import { searchParamsCache } from "@/lib/searchParamsCache"
import User from "@/models/User"
import { getContent } from "@/services/Content"
import { NextPage } from "next"
import Image from "next/image"

type UserProfilePageProps = {
  params: Promise<{ id: string }>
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
  const user = await User.findById(id)

  const posts = await getContent(filter, id)

  if (!id) return null
  if (!user) return <>User not found</>

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50">
      {/* Banner */}
      <div className="w-full flex justify-center">
        <div className="w-[70%] h-48 relative rounded-b-xl overflow-hidden bg-gray-200">
          {user.bannerImage && (
            <Image
              src={user.bannerImage}
              alt="Banner"
              fill
              className="object-cover"
              unoptimized={true}
            />
          )}
        </div>
      </div>
      {/* Main section */}
      <div className="flex flex-row w-[70%] mt-[-3rem] gap-8">
        {/* Left: Profile info */}
        <div className="flex-1 flex flex-col items-start">
          <div className="flex items-center gap-6 mb-4">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-gray-300 overflow-hidden relative">
              <Image
                src={user.profileImage || "/default-avatar.png"}
                alt={user.name}
                fill
                className="object-cover"
                unoptimized={true}
              />
            </div>
            <h1 className="text-3xl font-bold relative z-10">
              <span className="bg-white/80 px-4 py-2 rounded-lg shadow-lg drop-shadow-xl backdrop-blur-sm text-gray-900">
                {user.name}
              </span>
            </h1>
          </div>
          <div className="text-gray-800 text-lg mb-6">{user.bio}</div>
        </div>
        {/* Right: Sidebar */}
        <div className="w-80 flex-shrink-0 mt-12">
          <div className="bg-white rounded-xl shadow-md p-6 flex flex-col items-center gap-4 border">
            <div className="text-2xl font-semibold mb-2">Subscribe</div>
            <div className="text-lg text-gray-700 mb-4">
              {user.subscriptionPrice
                ? `$${user.subscriptionPrice}/month`
                : "Free"}
            </div>
            <Button className="w-full">Subscribe</Button>
            <div className="h-12 w-full bg-gray-100 rounded mt-4 flex items-center justify-center text-gray-500">
              Pricing details or extra info
            </div>
          </div>
        </div>
      </div>
      {/* Separator bar with select */}
      <div className="w-[70%] flex items-center mt-12 mb-6 border-b border-gray-300 pb-2 justify-between">
        <div></div>
        <div className="flex items-center gap-2">
          <span className="text-gray-600">ALL</span>
          <FilterDropDown />
        </div>
      </div>
      <main className="w-[70%]">
        {posts.map((post) => (
          <article key={post._id} className="mb-3 p-3">
            <ContentCard content={post} />
          </article>
        ))}
      </main>
    </div>
  )
}

export default UserProfilePage
