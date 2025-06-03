import ContentCard from "@/components/ContentCard"
import dbConnect from "@/lib/dbConnect"
import { Content } from "@/models/Content"
import User from "@/models/User"

export default async function Home() {
  await dbConnect()
  const posts = await Content.find({}).populate({
    path: "creator",
    model: User,
  })

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {posts.map((post) => (
          <article key={post._id} className="mb-3 p-3">
            <ContentCard content={post} />
          </article>
        ))}
      </div>
    </main>
  )
}
