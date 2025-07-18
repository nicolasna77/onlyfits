import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { NextPage } from "next"
import { notFound } from "next/navigation"

type PostPageProps = {
  params: { id: string }
}

const PostPage: NextPage<PostPageProps> = async ({ params }) => {
  const { id } = await params

  // Fetch the post by id
  const post = await Content.findById(id).populate({
    path: "commentsOverflow",
    model: Comment,
  })
  // addComment("test", post._id, post.number_of_comments)

  if (!post) {
    notFound()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl max-w-lg w-full mx-4 p-8 relative animate-in fade-in-0 slide-in-from-bottom-8">
        {/* 
          The close button with client-side navigation is removed because this is a server component.
          The modal close/back navigation should be handled by a client component (e.g., Modal wrapper).
        */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
          <p className="text-zinc-600 dark:text-zinc-300">{post.description}</p>
        </div>
        {post.commentsOverflow && post.commentsOverflow.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Plus de commentaires</h2>
            <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {post.commentsOverflow.map((comment: any) => (
                <li
                  key={
                    comment._id?.toString?.() ||
                    comment.toString?.() ||
                    Math.random()
                  }
                  className="bg-zinc-100 dark:bg-zinc-800 rounded p-3"
                >
                  {typeof comment === "object" && comment.text ? (
                    <>
                      <strong className="text-zinc-800 dark:text-zinc-100">
                        {comment.author?.toString?.() || "Unknown"}:
                      </strong>{" "}
                      <span className="text-zinc-700 dark:text-zinc-300">
                        {comment.text}
                      </span>
                    </>
                  ) : (
                    <span className="text-zinc-500">
                      Comment ID: {comment.toString?.() || String(comment)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default PostPage
