"use client"
import ContentCard from "@/components/ContentCard"
import { decodeFilter } from "@/lib/encodeFilter"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import * as ContentController from "@/server/controller/content.controller"
import { Loader2 } from "lucide-react"
import { useSearchParams } from "next/navigation"
import React, { useEffect, useState } from "react"
import { useInView } from "react-intersection-observer"

type Props = {
  offset?: number
}

const InfiniteScroll: React.FC<Props> = ({ offset = 0 }) => {
  const [limit, setLimit] = useState(5)
  const [posts, setPosts] =
    useState<
      (Contents & { creator: Users; userLiked?: boolean; _id: string })[]
    >()
  const { ref, inView } = useInView({
    threshold: 0,
  })
  const [isFinite, setIsFinite] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const searchParams = useSearchParams()
  const filter = searchParams.get("filter") || "recent"

  useEffect(() => {
    const fetchScroll = async () => {
      setIsPending(true)
      const decodedFilter = decodeFilter(filter)
      const { posts: content, isFinite } = await ContentController.getContent({
        filter: decodedFilter,
        limit: 5,
      })
      setIsFinite(isFinite)
      const parsedPosts = JSON.parse(content)
      setLimit(limit + 5)
      setPosts(parsedPosts)
      setIsPending(false)
    }
    const shouldFetchScroll = inView && !isFinite && !isPending

    if (shouldFetchScroll) {
      fetchScroll()
    }
  }, [inView, isFinite, isPending, limit, offset, filter])

  return (
    <>
      {posts?.map((post) => (
        <article key={post._id}>
          <ContentCard content={post} />
        </article>
      ))}
      <div ref={ref} className="w-full justify-center flex mb-4">
        {isPending && !isFinite ? (
          <Loader2 size={16} className="animate-spin" />
        ) : isFinite ? (
          <p className="text-gray-500 text-sm">No more content to load.</p>
        ) : null}
      </div>
    </>
  )
}

export default InfiniteScroll
